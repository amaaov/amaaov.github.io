# Compare each pair on the calendar. Store absolute next-ready times
# and look for the first common recovery state or a repeated pair.
function meeting(p, s, word, a, b)
    t = first = second = 0
    visited = Set{NTuple{3,Int}}()
    while true
        x, y = max(a-t,0), max(b-t,0)
        x == y && return t
        state = (t%p, x, y)
        state in visited && return nothing
        push!(visited, state)
        if (word >> (t%p)) & 1 == 1
            if t >= a
                first += 1
                a = t+s
            end
            if t >= b
                second += 1
                b = t+s
            end
        end
        @assert 0 <= first-second <= 1
        t += 1
    end
end

function classify(p, s, word)
    last = pairs = 0
    representatives = trues(s)
    for a in 0:s-1, b in a+1:s-1
        t = meeting(p, s, word, a, b)
        isnothing(t) && continue
        representatives[b+1] = false
        last = max(last,t)
        pairs += 1
    end
    println(join((p,s,word,count(representatives),last,pairs)," "))
end

for p in 1:8, s in 1:2*p, word in 0:(1<<p)-1
    classify(p,s,word)
end
