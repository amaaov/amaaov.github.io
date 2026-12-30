using Printf
include("forecast.jl")

function readclips(path)
    reader = joinpath(@__DIR__, "forecast_input.py")
    open(`python3.12 -B $reader $path`, "r") do io
        clips = NamedTuple[]
        while !eof(io)
            n = parse(Int, readline(io))
            points = zeros(3,5,n)
            shapes = zeros(Int,n)
            for i in 1:n
                id, xyz... = split(readline(io))
                shapes[i] = parse(Int, id)
                points[:,:,i] .= reshape(parse.(Float64, xyz), 3, 5)
            end
            push!(clips, (; n, points, shapes))
        end
        clips
    end
end

function design(x)
    localcue = [x.ball; x.hand; x.motion .* x.distance; x.motion .* x.distance^2]
    scene = [localcue; x.motion .* x.other[1]; x.motion .* x.other[2]]
    # Compare one cue on the target with a simultaneous condition on the whole scene.
    function flags(radius)
        near, clear = gate(x, radius)
        [near .* x.motion; clear .* x.motion]
    end
    (; ball=x.ball, hand=localcue, scene,
       target=[scene; flags(0.14)[1:7]], both=[scene; flags(0.14)],
       small=[scene; flags(0.11)], large=[scene; flags(0.17)])
end

function blocked(clips, horizon, group)
    # Reserve the entire long set together. Remove complete training windows,
    # including their targets, that share even one shape with the reserved clips.
    reserved(n) = group > 140 ? n > 140 : n == group
    seen = Set(id for c in clips if reserved(c.n) for id in c.shapes)
    [any(in(seen), @view c.shapes[t-4:t+horizon])
        for c in clips for t in 5:c.n-horizon for _ in 1:3]
end

function intact(clips, horizon)
    [all(i -> !all(iszero, @view c.points[:,:,i]), t-4:t+horizon)
        for c in clips for t in 5:c.n-horizon for _ in 1:3]
end

function errors(clips, horizon, purge, clean; penalty=1e-4)
    keep = intact(clips, horizon)
    if !clean
        keep .= true
    end
    cases = reduce(vcat, [examples(c.points,horizon) for c in clips])[keep]
    sizes = [c.n for c in clips for _ in 1:3*(c.n-4-horizon)][keep]
    matrix(rows) = permutedims(stack(rows))
    y = matrix([c.target for c in cases])
    distances(a) = sqrt.(vec(sum(abs2, a, dims=2)))
    features = [design(c.input) for c in cases]
    models = keys(first(features))
    inputs = Dict(k => matrix([row[k] for row in features]) for k in models)
    loss = Dict(k => zeros(length(sizes)) for k in models)
    loss[:linear] = distances(matrix([c.linear for c in cases]) - y)
    loss[:quadratic] = distances(matrix([c.quadratic for c in cases]) - y)
    groups = sort(unique(sizes))
    for group in groups
        train, test = splitrows(sizes, group)
        if purge
            mask = blocked(clips, horizon, group)[keep]
            filter!(i -> !mask[i], train)
            @assert !isempty(train)
        end
        for k in models
            x = inputs[k]
            forecast = predict(x[train,:], y[train,:], x[test,:], penalty)
            loss[k][test] = distances(forecast - y[test,:])
        end
    end
    sizes, loss
end

function report(clips, horizon, purge; clean=false, penalty=1e-4)
    sizes, loss = errors(clips, horizon, purge, clean; penalty)
    println("horizon=$horizon purge=$purge clean=$clean penalty=$penalty")
    for long in (false,true)
        rows = (sizes .> 140) .== long
        groups = sort(unique(sizes[rows]))
        means(k) = [mean(loss[k][sizes .== n]) for n in groups]
        println(long ? "long" : "short", " rows=", count(rows), " groups=", length(groups))
        println("model balanced pooled p90 wins_vs_scene")
        for k in (:linear,:quadratic,:ball,:hand,:scene,:target,:both,:small,:large)
            e = loss[k][rows]
            @printf("%-10s %.8f %.8f %.8f %d\n", k, mean(means(k)), mean(e),
                    quantile(e,0.9), count(means(k) .< means(:scene)))
        end
        if horizon == 5 && purge && penalty == 1e-4
            println("frames ball hand scene target both")
            for (i,n) in enumerate(groups)
                print(n)
                for k in (:ball,:hand,:scene,:target,:both)
                    @printf(" %.8f", means(k)[i])
                end
                println()
            end
        end
    end
end

function overlap(clips)
    histories(c) = [Tuple(c.shapes[t-4:t]) for t in 5:c.n-5]
    for long in (false,true)
        subset = filter(c -> (c.n > 140) == long, clips)
        copies = training = windows = 0
        for c in subset
            same = Set(s for d in clips if d !== c && d.n == c.n for s in histories(d))
            train = Set(s for d in clips if d.n <= 140 && d.n != c.n for s in histories(d))
            windows += length(histories(c))
            copies += count(in(same), histories(c))
            training += count(in(train), histories(c))
        end
        println(long ? "long" : "short", " clips=", length(subset),
                " frames=", sum(c.n for c in subset), " windows=", windows,
                " same_length=", copies, " in_train=", training)
    end
    train, _ = splitrows([c.n for c in clips for _ in 1:3*(c.n-9)], 141)
    mask = blocked(clips, 5, 141)
    println("long training rows before=", length(train), " after=", count(!, mask[train]))
end

if abspath(PROGRAM_FILE) == @__FILE__
    BLAS.set_num_threads(1)
    clips = readclips(only(ARGS))
    overlap(clips)
    report(clips, 5, false)
    for clean in (false,true)
        for h in (5, 1, 10)
            report(clips, h, true; clean)
        end
        for penalty in (1e-6, 1e-2)
            report(clips, 5, true; clean, penalty)
        end
    end
end
