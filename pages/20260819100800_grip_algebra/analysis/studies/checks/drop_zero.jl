# Follow actual prop states. One eligible label per move counts event words.
@enum Relation Held Leased Out

function visit!(props, trace, exits, steps, drops, endings)
    if all(==(Out), props)
        push!(endings[steps+1], (trace, exits, drops))
        return
    end
    steps == length(endings)-1 && return
    for (from, to) in ((Held, Leased), (Held, Out), (Leased, Held), (Leased, Out))
        i = findfirst(==(from), props)
        isnothing(i) && continue
        props[i] = to
        flags = Int(Leased in props)*2 + Int(Held in props)
        # Given n, the exit mask determines the whole active count sequence.
        visit!(props, 4*trace+flags, 2*exits+(to == Out), steps+1,
               drops+(from == Leased && to == Out), endings)
        props[i] = from
    end
end

for n in 0:6
    endings = [NTuple{3,Int}[] for _ in 0:n+6]
    visit!(fill(Held, n), 0, 0, 0, 0, endings)
    for steps in n:n+6
        words = endings[steps+1]
        signs = Dict{Int, Vector{Int}}()
        sizes = Dict{Tuple{Int,Int}, Vector{Int}}()
        for (trace, exits, drops) in words
            push!(get!(signs, trace, Int[]), drops)
            push!(get!(sizes, (trace, exits), Int[]), drops)
        end
        bad = filter(s -> minimum(s) != maximum(s), collect(values(signs)))
        refined = filter(s -> minimum(s) != maximum(s), collect(values(sizes)))
        width(groups) = maximum((maximum(s)-minimum(s) for s in groups); init=0)
        affected(groups) = sum(length, groups; init=0)
        errors = sum((length(s) - maximum(d -> count(==(d), s), unique(s)) for s in bad); init=0)
        println(join((n, steps, length(words), length(signs), length(bad), width(bad),
                      affected(bad), errors, affected(refined), width(refined)), " "))
    end
end
