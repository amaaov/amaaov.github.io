# Simulate every starting phase tick by tick until the state repeats.
function simulate(p, s, phase)
    seen = Dict{Tuple{Int,Int},NTuple{3,Int}}()
    t = wait = blocked = caught = 0
    while true
        state = (phase, wait)
        if haskey(seen, state)
            t0, b0, c0 = seen[state]
            if blocked == b0
                @assert blocked <= 1
                @assert t-t0 == (caught-c0)*s
                return (blocked+1, 1, s)
            end
            @assert blocked == b0+1
            return (3, caught-c0, t-t0)
        end
        seen[state] = (t, blocked, caught)
        if wait > 0
            wait -= 1
        elseif phase == 0
            blocked += 1
        else
            caught += 1
            wait = s-1
        end
        phase = (phase+1)%p
        t += 1
    end
end

for p in [2:16; 30; 31; 37], s in 1:2*p
    results = [simulate(p,s,i) for i in 0:p-1]
    counts = [count(x -> x[1]==k, results) for k in 1:3]
    cycle = only(unique((x[2],x[3]) for x in results))
    println(join((p,s,counts...,cycle...), " "))
end
