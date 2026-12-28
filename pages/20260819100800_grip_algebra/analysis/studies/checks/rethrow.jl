# Replay the rational knots independently, using component bounds on cubic
# coefficients and recursive interval subdivision for the shoulder sphere.
const Q = Rational{BigInt}
function fraction(s)
    n, tail... = split(s, '/')
    parse(BigInt, n) // (isempty(tail) ? 1 : parse(BigInt, only(tail)))
end
const shoulder = Q[-189//1000, 293//200, 0]
const H = Q[-42//100, 102//100, -24//100]
const release = Q[-15//100, 118//100, -45//100]
const launch = Q[49//80, 981//250, 0]

function within(p,v,a,j,t,depth=0)
    terms = (v*t, a*t^2/2, j*t^3/6)
    lo = p + sum(min.(0, c) for c in terms)
    hi = p + sum(max.(0, c) for c in terms)
    if hi[3] <= H[3] && sum(max.((lo-shoulder).^2,(hi-shoulder).^2)) <= 49//100
        return
    end
    depth < 24 || error("workspace unresolved")
    d = t/2
    within(p,v,a,j,d,depth+1)
    within(p+v*d+a*d^2/2+j*d^3/6, v+a*d+j*d^2/2, a+j*d,j,d,depth+1)
end

function check(rows, limit)
    for (l,r) in zip(rows, Iterators.drop(rows,1))
        t = r[1]-l[1]
        @assert t > 0
        p,v,a = l[2:4],l[5:7],l[8:10]
        j = (r[8:10]-a)/t
        @assert maximum(abs,j) <= limit
        @assert maximum(abs,a) <= 36 && maximum(abs,r[8:10]) <= 36
        @assert p+v*t+a*t^2/2+j*t^3/6 == r[2:4]
        @assert v+a*t+j*t^2/2 == r[5:7]
        within(p,v,a,j,t)
        if r[1] <= 394//100
            # Prove positive depth difference by factoring the final contact
            # or bounding the speed relative to C in the three quadratic controls.
            gap = p[3]+9//20-7//100*(l[1]-16//5)
            @assert gap > 0
            @assert max(v[3],v[3]+a[3]*t/2,r[7]) <= 7//100
            @assert r[4]+9//20-7//100*(r[1]-16//5) >= 0
        end
    end
end

function replay(path)
    lines = split.(readlines(path)[2:end], ',')
    @assert length(lines) == 69
    for limit in (1200,1440,1800)
        rows(phase) = [fraction.(f[3:end]) for f in lines if f[1]==string(limit) && f[2]==phase]
        shared, stop, toss, follow = rows.(("shared","stop","throw","follow"))
        @assert length.((shared,stop,toss,follow)) == (11,4,4,4)
        foreach(r -> check(r,limit), (shared,stop,toss,follow))
        @assert first(shared) == [334//100; H; zeros(Int,6)]
        s = 74//100
        @assert shared[6] == [394//100, 1//10-165//1000*s, 118//100+3781//1000*s-981//200*s^2,
            -45//100+7//100*s,-165//1000,3781//1000-981//100*s,7//100,0,0,0]
        @assert last(shared) == first(stop) == first(toss)
        @assert last(stop)[1] == 434//100 && all(iszero,last(stop)[5:10])
        @assert last(toss) == first(follow) == [434//100; release; launch; 0;0;0]
        @assert last(follow)[1] == 449//100 && all(iszero,last(follow)[5:10])
        # Solve the integrated acceleration-difference bound for remaining time.
        minimum_time = launch[2]/72 + 36//limit
        @assert last(toss)[1]-last(shared)[1] == minimum_time
        println("J=",limit," latest cue (s)=",Float64(last(shared)[1]),
            " remaining (ms)=",Float64(minimum_time*1000))
    end
end
replay(isempty(ARGS) ? joinpath(@__DIR__, "..", "rethrow.csv") : only(ARGS))
