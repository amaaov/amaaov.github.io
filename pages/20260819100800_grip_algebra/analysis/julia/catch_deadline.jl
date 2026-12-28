# A box encloses every possible meeting in [l,r] seconds since release.
# All arithmetic affecting an exclusion is rational, including subdivision.
function meeting_box(goal, a, departure, ceiling, l, r)
    t = r + 16//5 - departure
    t > 0 || return false
    tmin = max(zero(t), l + 16//5 - departure)
    x(s) = 1//10 - (165//1000)*s
    y(s) = 59//50 + (3781//1000)*s - (981//200)*s^2
    z(s) = -9//20 + (7//100)*s
    w(s) = 3781//1000 - (981//100)*s
    # x decreases, z increases, and y decreases from the apex.
    distance2(lo, hi, center) = max(lo-center, center-hi, zero(t))^2
    function reachable(xlo, ylo, yhi, zhi)
        return (xlo+189//1000)^2 + distance2(ylo, yhi, 293//200) + zhi^2 <= 49//100
    end
    reachable(x(r), y(r), y(l), z(r)) || return false
    if isnothing(ceiling)
        x(r) + 21//50 <= a*t^2/2 || return false
        -w(l) <= a*t || goal == :meet || return false
    end
    goal == :meet && return true

    # Integrate the forward velocity bound up to f*T, the backward one
    # thereafter. For fixed f this upper bound is convex in T. Its larger
    # endpoint covers the entire box, even for an unknown initial speed <= u.
    u = something(ceiling, 0)
    f = clamp((a*t+w(l)-u)/(2*a*t), zero(t), one(t))
    area(d) = (u*f + w(l)*(1-f))*d + a*(f^2+(1-f)^2)*d^2/2
    y(r) - 51//50 <= max(area(tmin), area(t)) || return false
    goal == :match && return true

    height(s) = y(s) - w(s)^2/(2*a)
    if goal == :settle
        return max(293//200-height(l), zero(t))^2 + (6//25)^2 <= 49//100
    end
    # The prescribed straight stop continues in each component for -w/(2a)
    # equivalent seconds. Even the latest possible x stays right of the shoulder.
    extra = -w(r)/(2*a)
    return reachable(x(r) - (165//1000)*extra, height(r), height(l), z(r) + (7//100)*extra)
end

# True only witnesses the relaxation. False excludes the entire real interval.
function meeting_candidate(goal, a, departure, ceiling=nothing)
    goal in (:straight, :settle, :match, :meet) || throw(ArgumentError("unknown goal"))
    all(x -> x isa Union{Integer,Rational}, (a, departure, something(ceiling, 0))) ||
        throw(ArgumentError("expected exact catch inputs"))
    a >= 12 || throw(ArgumentError("coordinate bounds require a >= 12"))
    function search(l, r, depth)
        meeting_box(goal, a, departure, ceiling, l, r) || return false
        m = (l+r)/2
        meeting_box(goal, a, departure, ceiling, m, m) && return true
        depth > 0 || error("unresolved meeting interval")
        return search(l, m, depth-1) || search(m, r, depth-1)
    end
    return search(big(3781)//9810, big(1)//1, 80)
end

function first_passing(predicate, lo, hi)
    while lo < hi
        m = (lo+hi) ÷ 2
        if predicate(m)
            hi = m
        else
            lo = m+1
        end
    end
    return lo
end

function formal_catch_rows()
    cases = [(:straight,16), (:settle,16), (:match,16), (:meet,16),
             (:settle,14), (:settle,18), (:settle,20), (:settle,24)]
    measure(id, metric, value) = formal_measurement(
        "catch_deadline", id, metric, value,
        "C on descent; fixed shoulder; per-axis acceleration bound; depth and reach limits",
        "model consequence",
    )
    rows = map(cases) do (goal, a)
        allowed(i) = meeting_candidate(goal, a, i//100_000)
        # Find the last grid time still admitted by the necessary conditions.
        start = first_passing(i -> !allowed(i), 320_000, 420_000) - 1
        allowed(start) && !allowed(start+1) || error("unbracketed departure")
        measure("$goal;a=$a", "departure_s", start//100_000)
    end
    possible(i) = meeting_candidate(:settle, 16, 334//100, i//200_000)
    threshold = first_passing(possible, 0, 20_000)
    possible(threshold) && !possible(threshold-1) || error("unbracketed direction")
    push!(rows, measure("settle;a=16;t=3.34", "upward_m_s", threshold//200_000))
    return rows
end
