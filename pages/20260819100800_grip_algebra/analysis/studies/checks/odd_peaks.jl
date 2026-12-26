# Five hits. A different peak in five ticks requires a pair at distance ≤ 2.
# Rotate that pair to the front. Repeated representatives are harmless.
function features(h, n)
    distances = Int[]
    peak = 0
    histogram = zeros(UInt8,16)
    for i in 1:5
        for j in i+1:5
            d = h[j]-h[i]
            push!(distances, min(d,n-d))
        end
        peak = max(peak, count(x -> mod(x-h[i],n)<5, h))
        # Count each nonempty four-block at its first hit.
        for offset in 0:3
            mask = 0
            for x in h
                d = mod(x-h[i]+offset,n)
                d < 4 && (mask |= 1 << d)
            end
            trailing_zeros(mask) == offset && (histogram[mask+1] += 1)
        end
    end
    (Tuple(sort!(distances)), Tuple(histogram)), peak
end

function witness(n)
    groups = Dict{Tuple{NTuple{10,Int},NTuple{16,UInt8}},Tuple{Int,NTuple{5,Int}}}()
    for b in 1:2, c in b+1:n-3, d in c+1:n-2, e in d+1:n-1
        h = (0,b,c,d,e)
        key, peak = features(h,n)
        other, first = get!(groups,key,(peak,h))
        peak == other || return (first,h)
    end
    nothing
end

@assert witness(16) !== nothing
for n in 17:2:81
    pair = witness(n)
    println(n, " ", pair)
    pair === nothing || break
end
