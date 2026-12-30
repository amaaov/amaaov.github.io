include("forecast_direction.jl")

acceleration(p, s) = (p[:,3-s] - 2p[:,3] + p[:,3+s]) / s^2

# The best two contiguous groups on a line minimize within-group squared error.
# Ignore tied boundaries. Use the midpoint between observed values for new rows.
function cut(values)
    sorted = sort(values)
    n = length(sorted)
    total = sum(sorted)
    left = 0.0
    best, boundary = -Inf, 0
    for i in 1:n-1
        left += sorted[i]
        sorted[i] == sorted[i+1] && continue
        reward = left^2/i + (total-left)^2/(n-i)
        if reward > best
            best, boundary = reward, i
        end
    end
    boundary > 0 || throw(ArgumentError("no distinct values"))
    (sorted[boundary]+sorted[boundary+1])/2
end

function phase_scores(fit, check, stride)
    accel(row) = acceleration(row.track,stride)
    a = stack(accel.(fit))
    ref = vec(median(a,dims=2))
    score(row) = log10(max(eps(), norm(accel(row)-ref)))
    train, test = score.(fit), score.(check)
    (; ref, train, test, threshold=cut(train))
end

function phase_rows(clips, windows, step)
    rows = NamedTuple[]
    for (i,times) in windows
        c = clips[i]
        for t in times, b in 1:3
            history = c.points[:,:,t-4step:step:t]
            x = expanded(design(features(history,b)))
            y = vcat([c.points[:,b,t+h*step] - c.points[:,b,t] for h in (5,20)]...)
            push!(rows, (; clip=i, group=c.n, t, b, track=history[:,b,:], x, y))
        end
    end
    rows
end

function runs(rows, high)
    result = Tuple{Bool,Int}[]
    last = Dict{Tuple{Int,Int},Tuple{Int,Int}}()
    for (row,flag) in zip(rows,high)
        key = (row.clip,row.b)
        t, slot = get(last,key,(row.t-2,0))
        if row.t == t+1 && result[slot][1] == flag
            result[slot] = (flag,result[slot][2]+1)
        else
            push!(result,(flag,1))
            slot = length(result)
        end
        last[key] = (row.t,slot)
    end
    result
end

# Match at the midpoint and keep that hand for both displacement endpoints.
function handcheck(p, b, mid)
    distance, side = findmin([norm(p[:,h,mid]-p[:,b,mid]) for h in 4:5])
    offset(t) = p[:,b,t]-p[:,side+3,t]
    distance, norm(offset(mid+2)-offset(mid-2))
end

function hand_report(clips, rows, high)
    groups = sort(unique(r.group for r in rows))
    println("ball lag distance_low high motion_low high groups_smaller_distance motion")
    for shift in 0:2, lag in (-16,-8,0,8,16)
        shift != 0 && lag != 0 && continue
        measurements = [handcheck(clips[r.clip].points,mod1(r.b+shift,3),r.t-2+lag) for r in rows]
        if shift == 0 && lag == 0
            d, motion = first.(measurements), last.(measurements)
            for (lo,hi) in ((0,0.11),(0.11,0.14),(0.14,0.17),(0.17,Inf))
                mask = (lo .<= d) .& (d .< hi)
                low, upper = motion[mask .& .!high], motion[mask .& high]
                @printf("band %.2f %.2f n_low=%d n_high=%d motion_low=%.6f motion_high=%.6f\n",
                        lo,hi,length(low),length(upper),median(low),median(upper))
            end
        end
        print(shift," ",lag)
        wins = Int[]
        for col in 1:2
            v = getindex.(measurements,col)
            @printf(" %.6f %.6f",median(v[.!high]),median(v[high]))
            masks = [[r.group==g for r in rows] for g in groups]
            push!(wins,count(m -> median(v[m .& high]) < median(v[m .& .!high]), masks))
        end
        println(" ",join(wins," "))
    end
end
