# A fixed representation must answer queries across budgets. Compare its
# partitions to the independently generated Ruby and TLA+ trace summary.
include(joinpath(@__DIR__, "..", "..", "julia", "catch_deadline.jl"))

const speeds = [-100000, 0, 87400, 87402, 100000]
const cue = 334//100
const stop_possible = [meeting_candidate(:settle, 16, cue, v//1000000) for v in speeds]
@assert all(meeting_candidate(:match, 16, cue, v//1000000) for v in speeds)

# Solve the mirrored two-acceleration return directly. For integer v != 0
# sqrt(2*v^2) is irrational, so floor followed by one gives the first legal tick.
ticks(v) = v == 0 ? 0 : (abs(v) + isqrt(2*v^2)) ÷ 16 + 1
const rest_at = ticks.(speeds)
answers(i,d) = (stop_possible[i], d >= rest_at[i])
function report()
    ranges = sort(unique(rest_at))
    profiles = [[answers(i,d) for i in eachindex(speeds)] for d in ranges]
    @assert length(unique(collect(zip(profiles...)))) == length(speeds)
    @assert [length(unique(p)) for p in profiles] == [3,4,2]
    first_shared = minimum(rest_at[stop_possible])
    @assert first_shared == 13188

    lines = readlines(joinpath(@__DIR__, "..", "choice.txt"))[2:end]
    rows = String[]
    for d in (13187, 13188, 15088, 15089)
        labels = [answers(i,d) for i in eachindex(speeds)]
        common = speeds[findall(x -> all(x), labels)]
        count = length(unique(labels))
        push!(rows, "delay_us=$d states=37 edges=51 classes=$count common=[$(join(common, ", "))]")
        for (v, (stop, rest)) in zip(speeds, labels)
            push!(rows, "  $v match" * (stop ? " stop" : "") * (rest ? " rest" : ""))
        end
    end
    @assert rows == lines
    println("rest thresholds (us) = ", rest_at)
    println("fixed-budget classes = ", length.(unique.(profiles)))
    println("joint classes = ", length(unique(collect(zip(profiles...)))))
end
report()
