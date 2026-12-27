# Enumerate sets actually catchable by assigning one label per slot.
function reachable(n, code, steps)
    limit = 1 << n
    found = falses(limit)
    found[1] = true
    for _ in 1:steps
        allowed = code % limit
        code >>= n
        # A new bit increases the mask. Descending order prevents slot reuse.
        for saved in (limit-1):-1:0
            found[saved+1] || continue
            for x in 0:(n-1)
                bit = 1 << x
                if allowed & bit != 0 && saved & bit == 0
                    found[saved+bit+1] = true
                end
            end
        end
    end
    return findall(found) .- 1
end

for n in 0:4, m in 0:4
    for board in 0:((1 << (n*m))-1)
        whole = reachable(n, board, m)
        later = reachable(n, board >> n, max(0,m-1))
        after = [maximum(count_ones(s) for s in later if (s >> x) & 1 == 0)
                 for x in 0:(n-1)]
        starts = zeros(Int,n)
        for t in 1:m
            suffix = reachable(n, board >> (n*(t-1)), m-t+1)
            starts[1:maximum(count_ones,suffix)] .= t
        end
        println(join((maximum(count_ones,whole), maximum(count_ones,later),
                      after..., starts...), " "))
    end
end
