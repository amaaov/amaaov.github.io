const limits = (6,7,7,7,7,13,27,35)
function layer(states, blank)
    next = empty(states)
    for a in states, i in (blank ? (0:0) : (1:8))
        b = ntuple(j -> j == i ? 0 : a[j]+1,8)
        all(b .< limits) || continue
        if 2 <= i <= 5
            b = ntuple(j -> 2 <= j <= i ? (j == 2 ? 0 : b[j-1]) : b[j],8)
        end
        push!(next,b)
    end
    next
end

# Keep all feasible ages (modulo equal-deadline permutations), including
# dominated states. Force the extra task once at the centre.
function idle_day(h)
    s = Set([ntuple(_->0,8)])
    for i in -h:h
        s = layer(s, i == 0)
    end
    @assert isempty(s) == (h == 24)
    println("idle ", h, " ", Int(!isempty(s)))
end

function waits(p, u, cap)
    counts = Dict{Tuple{Int,Int},Int}()
    for w in Iterators.product(ntuple(_ -> u:cap, p)...)
        length(Set(mod(i+w[i],p) for i in 1:p)) == p || continue
        @assert sum(w) % p == 0
        m = sum(w) ÷ p
        key = (m, p*sum(x -> (x-m)^2, w))
        counts[key] = get(counts,key,0)+1
    end
    for ((m,v),n) in sort(collect(counts),by=first)
        println(join(("wait",p,u,cap,m,v,n)," "))
    end
end

# Try every rotation pair and count observed sign differences directly.
function spins(labels, heights)
    n = length(labels)
    rules = (labels, repeat(heights,n÷length(heights)))
    owner = Dict{String,String}()
    for rule in rules
        names = unique(collect(rule))
        for bits in Iterators.product(ntuple(_ -> "01",length(names))...)
            lookup = Dict(zip(names,bits))
            w = [lookup[c] for c in rule]
            orbit = [join(circshift(w,i)) for i in 1:n]
            for z in orbit
                owner[z] = minimum(orbit)
            end
        end
    end
    need = zeros(Int,3)
    for (a,x) in owner, (b,y) in owner
        x < y || continue
        d = 0
        for i in 1:3n
            j = mod1(i,n)
            a[j] == b[j] && continue
            d += 1
            need[d] = max(need[d],i)
            d == 3 && break
        end
        @assert d == 3
    end
    for d in 1:3
        println(join(("spin",heights,length(Set(values(owner))),d,need[d])," "))
    end
end

foreach(idle_day,1:24)
for p in 1:6, u in 0:1, cap in 1:8
    waits(p,u,cap)
end
spins("BADCABCD","53")
spins("CBDABCDBACBDABCDBA","534")
