include("phase.jl")

function profile(scores, rows)
    high = scores.test .> scores.threshold
    @printf("reference %.9f %.9f %.9f log_cut %.8f raw_cut %.9f\n",
            scores.ref..., scores.threshold, 10.0^scores.threshold)
    for (name,values) in (("train",scores.train), ("test",scores.test))
        println(name, " rows=",length(values)," high=",count(>(scores.threshold),values))
        for start in (-4.2,-4.1)
            edges = start:0.2:start+2.6
            counts = zeros(Int,length(edges)+1)
            for x in values
                counts[searchsortedlast(edges,x)+1] += 1
            end
            println("log_bins ",start," ",join(counts," "))
        end
    end
    lengths = runs(rows,high)
    for label in (false,true)
        values = [n for (flag,n) in lengths if flag==label]
        @printf("high=%s runs=%d singles=%d median=%.1f max=%d\n",
                label,length(values),count(==(1),values),median(values),maximum(values))
    end
    high
end

function phase_input(row, value, model, threshold, scene)
    x = scene ? row.x.full : row.x.square
    model == :base && return x
    # Match the number of added terms across the two recodings.
    interaction = [1; row.track[:,5]-row.track[:,1]]
    delta = value - threshold
    cue = if model == :binary
        Float64(delta>0)
    elseif model == :smooth
        1/(1+exp(-delta/0.1))
    else
        delta
    end
    [x; cue .* interaction]
end

function compare_encodings(fit, check, scores)
    matrix(rows) = permutedims(stack(rows))
    groups = sort(unique(row.group for row in check))
    y(rows) = matrix([r.y for r in rows])
    reference = Dict{Int,Vector{Float64}}()
    println("source encoding ahead balanced wins_vs_base")
    for scene in (false,true), model in (:base,:binary,:continuous,:smooth)
        input(rows,values) = matrix([phase_input(r,v,model,scores.threshold,scene)
                                     for (r,v) in zip(rows,values)])
        delta = predict(input(fit,scores.train), y(fit), input(check,scores.test), 1e-4) - y(check)
        for (i,h) in enumerate((5,20))
            loss = [norm(delta[j,3i-2:3i]) for j in eachindex(check)]
            means = [mean(loss[j] for j in eachindex(check) if check[j].group==g) for g in groups]
            model == :base && (reference[h] = means)
            @printf("%s %s %d %.8f %d\n",scene ? "scene" : "ball",model,h,mean(means),
                    count(means .< reference[h]))
        end
    end
end

function study(clips, step)
    train, test = direction_windows(clips, step)
    fit, check = phase_rows(clips,train,step), phase_rows(clips,test,step)
    primary = phase_scores(fit,check,2)
    for stride in (2,1)
        println("step=",step," stride=",stride)
        scores = stride == 2 ? primary : phase_scores(fit,check,stride)
        if step == 1
            high = profile(scores,check)
            hand_report(clips,check,high)
            if stride == 1
                println("same_class=",count(high .== (primary.test .> primary.threshold)))
            end
        end
        compare_encodings(fit,check,scores)
    end
end

if abspath(PROGRAM_FILE) == @__FILE__
    BLAS.set_num_threads(1)
    data = readclips(only(ARGS))
    for step in (1,-1)
        study(data, step)
    end
end
