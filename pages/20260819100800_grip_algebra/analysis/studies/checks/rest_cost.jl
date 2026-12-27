# Optimize in event order, without enumerating tick positions.
# Each edge (u,v,d) requires x[v] >= x[u] + d.
const Edge = NTuple{3,Int}

function feasible(k, edges)
    x = zeros(Int,k)
    for _ in 1:k
        changed = false
        for (u,v,d) in edges
            if x[v] < x[u]+d
                x[v] = x[u]+d
                changed = true
            end
        end
        !changed && return true
    end
    return false
end

function fixed_edges(n,a,b,unit)
    k = length(a)
    edges = Edge[]
    for i in 1:k
        push!(edges, (i,mod1(i+1,k),max(a[i],b[i])+unit-(i==k ? n : 0)))
    end
    return edges
end

function orders(n,a,b,q,unit)
    k = length(a)
    candidates = Vector{Edge}[]
    # Root at L1. The bit set chooses all right slots. Their first
    # index determines which right events belong to the previous copy.
    for mask in 0:((1<<(2*k-1))-1)
        count_ones(mask)==k || continue
        for first in 1:k
            events = [(1,0,a[1])]
            l = 1
            r = first
            for j in 0:(2*k-2)
                if isodd(mask>>j)
                    offset = q - (first!=1 && r>=first ? n : 0)
                    push!(events, (r,offset,b[r]))
                    r = mod1(r+1,k)
                else
                    l += 1
                    push!(events,(l,0,a[l]))
                end
            end
            edges = fixed_edges(n,a,b,unit)
            push!(events,(1,n,a[1]))
            for j in 1:2*k
                u,du,h = events[j]
                v,dv,_ = events[j+1]
                push!(edges,(u,v,h+du-dv))
            end
            feasible(k,edges) && push!(candidates,edges)
        end
    end
    return candidates
end

function can_fit(k,n,candidates,rest,budget)
    edges = Edge[]
    for base in candidates
        empty!(edges)
        append!(edges,base)
        for i in 1:k
            push!(edges,(mod1(i+2,k),i,(i+2>k ? n : 0)-budget))
        end
        # The opening must follow one of the 2k occupied intervals.
        for j in (k+1):3*k
            u,v,d = base[j]
            edges[j] = (u,v,d+rest)
            feasible(k,edges) && return true
            edges[j] = base[j]
            rest==0 && break
        end
    end
    return false
end

# A simple cycle uses at most k budget edges. This common scale
# therefore includes every possible finite optimum for integer inputs.
function costs(n,a,b,q,fractional)
    k = length(a)
    unit = fractional ? lcm(1:k) : 1
    period = n*unit
    candidates = orders(period,a.*unit,b.*unit,q*unit,unit)
    low = cld(2*period,k)
    result = String[]
    for rest in 0:(n-sum(a)-sum(b)+1)
        high = period+1
        while low < high
            mid = (low+high)÷2
            if can_fit(k,period,candidates,rest*unit,mid)
                high = mid
            else
                low = mid+1
            end
        end
        if low > period
            push!(result,"-1")
        elseif fractional
            ratio = low//unit
            push!(result,"$(numerator(ratio))/$(denominator(ratio))")
        else
            push!(result,string(low))
        end
    end
    return result
end

isempty(ARGS) || ARGS == ["--fractional"] || error("Expected --fractional or no arguments")
for line in eachline(joinpath(@__DIR__,"rest_cases.txt"))
    period, left, right = split(line)
    n = parse(Int,period)
    a,b = ([parse(Int,c) for c in code] for code in (left,right))
    for q in 0:n-1
        println(join((n,left,right,q,costs(n,a,b,q,!isempty(ARGS))...)," "))
    end
end
