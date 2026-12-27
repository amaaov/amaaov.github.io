# Build complete binary traces. Erase a contact and measure the longest
# cyclic run of unoccupied ticks directly on the edited trace.
function longest(bits)
    best = current = 0
    for i in 1:32
        current = bits[mod1(i,16)] ? 0 : current+1
        best = max(best,current)
    end
    best
end

function omitted(bits)
    worst = 0
    for i in findall(bits)
        altered = copy(bits)
        altered[i] = false
        worst = max(worst,1+longest(altered))
    end
    worst
end

profiles = []
for code in 1:2:65535
    count_ones(code) == 4 || continue
    bits = [isodd(code >> t) for t in 0:15]
    any(bits .& circshift(bits,1)) && continue
    # A seven-tick terminal space. The three earlier spaces are one or three.
    pattern = occursin(r"^1(0|000)1(0|000)1(0|000)10000000$",join(Int.(bits)))
    push!(profiles,(bits,omitted(bits),pattern))
end
@assert length(profiles) == 165
for phase in 0:15, threshold in 1:7
    allcosts = Int[]
    coded = Int[]
    for (left,cost,pattern) in profiles
        right = circshift(left,phase)
        any(left .& right) && continue
        longest(left .| right) >= threshold || continue
        push!(allcosts,cost)
        pattern && push!(coded,cost)
    end
    summarize(a) = (length(a), isempty(a) ? 0 : minimum(a))
    println(join((phase,threshold,summarize(allcosts)...,summarize(coded)...)," "))
end
