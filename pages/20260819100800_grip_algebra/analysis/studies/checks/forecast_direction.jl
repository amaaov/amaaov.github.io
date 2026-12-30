# Exploratory comparison. Use the same long-clip centres for both directions and
# every horizon. Fit on short clips, using all eligible windows in that direction.
include("forecast_score.jl")

function centres(c, radius)
    [t for t in radius+1:c.n-radius
       if all(i -> !all(iszero, @view c.points[:,:,i]), t-radius:t+radius)]
end

function expanded(x)
    # Give the ball-only control all pairwise products of its own inputs.
    b = x.ball
    products = [b[i]*b[j] for i in eachindex(b) for j in 1:i]
    (; x..., square=[b; products], full=[x.scene; products], flagged=[x.both; products])
end

function direction_windows(clips, step)
    radius = 20
    seen = Set(id for c in clips if c.n > 140 for id in c.shapes)
    train, test = Tuple{Int,Vector{Int}}[], Tuple{Int,Vector{Int}}[]
    for (index,c) in enumerate(clips)
        if c.n > 140
            push!(test, (index, centres(c,radius)))
            continue
        end
        times = [t for t in 1:c.n if 1 <= t-4step <= c.n && 1 <= t+radius*step <= c.n &&
                 all(i -> c.shapes[i] ∉ seen && !all(iszero, @view c.points[:,:,i]),
                     t-4step:step:t+radius*step)]
        push!(train, (index,times))
    end
    train, test
end

function directions(clips, step)
    function samples(c, times)
        [(; group=c.n, x=expanded(design(features(c.points[:,:,t-4step:step:t], b))),
            y=reduce(vcat, [c.points[:,b,t+h*step] - c.points[:,b,t] for h in horizons]))
         for t in times for b in 1:3]
    end
    horizons = (1,5,10,15,20)
    train, test = direction_windows(clips, step)
    collectrows(windows) = reduce(vcat, [samples(clips[i], times) for (i,times) in windows])
    fit, check = collectrows(train), collectrows(test)
    groups = sort(unique(row.group for row in check))
    matrix(rows) = permutedims(stack(rows))
    println("step=$step training=$(length(fit)) test=$(length(check)) groups=$(length(groups))")
    println("horizon model balanced wins_vs_ball wins_vs_square")
    baseline = Dict{Int,Vector{Float64}}()
    square = Dict{Int,Vector{Float64}}()
    for model in (:ball,:hand,:scene,:target,:both,:square,:full,:flagged)
        input(rows) = matrix([r.x[model] for r in rows])
        residuals = predict(input(fit), matrix([r.y for r in fit]), input(check), 1e-4) -
                    matrix([r.y for r in check])
        for (i,h) in enumerate(horizons)
            loss = [norm(residuals[j,3i-2:3i]) for j in eachindex(check)]
            scores = [mean(loss[j] for j in eachindex(check) if check[j].group==g) for g in groups]
            model == :ball && (baseline[h] = scores)
            model == :square && (square[h] = scores)
            wins = haskey(square,h) ? string(count(scores .< square[h])) : "-"
            @printf("%2d %-8s %.8f %d %s\n", h, model, mean(scores), count(scores .< baseline[h]), wins)
        end
    end
end

if abspath(PROGRAM_FILE) == @__FILE__
    BLAS.set_num_threads(1)
    data = readclips(only(ARGS))
    for step in (1,-1)
        directions(data, step)
    end
end
