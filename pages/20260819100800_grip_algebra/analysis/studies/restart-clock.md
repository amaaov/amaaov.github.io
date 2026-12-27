# Does zero reset the clock?

[Zero as an active set](drop-zero.md) · [Periodic recovery](recovery-phase.md) · [Lean](../lean/Juggling/RestartClock.lean) · [Backlog](backlog.md#drops-and-the-empty-episode)

A hand can be empty just after a release or after a long rest. Does it have the same opportunities in both cases? Compare restarts on a common time axis. Distinguish the sign of the active set, the hand's remaining recovery and the phase of the incoming sequence.

## Q91. Three changes at a restart

Time advances in ticks. A hand that catches at tick t can next catch at t+s, with integer s ≥ 1. Just before a tick let r in {0,...,s−1} denote the remaining recovery. Let a be one when an opportunity is available. The rule takes each available catch when ready.

- When r = 0 and a = 1, record a catch and set r to s−1.
- Otherwise record no catch and replace r by max(0,r−1).

The [episode sign](drop-zero.md#q80-two-domains-for-the-same-ball) ∅ means that no active hold or free return remains. In the closed episode no event leaves ∅. Resuming requires an explicit admission. Compare the following interventions separately.

1. Change membership. Compare κ, ∅, α after removal and admission with κ, κ, α after retention and release. Impose the same number d of ticks without catch opportunities. Neither route is assigned an extra recovery cost. At the common restart both have max(0,r−d) recovery left if they started with the same r. The sign histories differ and every subsequent catch agrees on identical inputs. A zero-duration visit leaves r unchanged.
2. Change readiness. Assign a newly ready hand to one run while the other carries the residual r. This is a separate rule. Even without emptying the task, a pause of at least s−1 ticks clears every possible initial residual. This worst-case duration is necessary for clearing all states by elapsed time alone.
3. Change the incoming phase. Restart a pattern at its first tick while the reference keeps running. With spacing one, the repeating words 111000 and 000111 yield three and zero catches in their first three ticks. The counts agree at six. Their future inputs differ, so the common-input bound below does not apply.

These prepare matched initial conditions for the recovery model. The model accepts a stream of interchangeable opportunities. It does not derive that stream from collisions, held props or incoming flights. Emptying the hands might change reach or muscle recovery in a performance. That requires an additional measurement.

### How much can readiness alone change?

Start with recoveries x ≤ y on the same future sequence. For every finite prefix, even if the sequence is irregular, the earlier-ready hand has either the same catch count or exactly one more.

To check this, maintain two alternatives. When counts are equal, the first hand is at least as ready as the second. When it leads by one, the second is at least as ready as the first. Two equal actions preserve the appropriate order. A catch by just one hand toggles the alternatives because the catching hand's new recovery is maximal. This proves the invariant, formalized by [oneCatch](../lean/Juggling/RestartClock.lean).

A single available tick with recoveries 0 and 1 attains the bound. Dividing by elapsed ticks proves equality of long-run rates whenever a rate exists. On a periodic input each rate exists by finite-state repetition. No one-time change to readiness can repair a sustained rate deficit on the same input. A finite pause can still cost catches during the gap. The comparison starts at the same restart tick and counts only later catches.

### Equal rates can hide permanent disagreement

Let every tick be available and take s = 2. Initial recoveries 0 and 1 catch on even and odd ticks respectively. They never catch together. Both achieve rate 1/2. If the first tick is unavailable instead, both are ready on the next tick and stay together. The same ∅ observation before admission is compatible with either initial condition.

## Q92. When do the clocks merge?

A merger means equal recovery at the same absolute tick. It guarantees identical future decisions. If there are infinitely many openings, two runs that eventually agree on all catches must merge, because a common catch sets both recoveries to s−1. If all future ticks are blocked, residuals decay to zero anyway.

Repeat a fixed binary word of length p ≥ 1. Define an eventual calendar as a catch sequence up to a finite prefix, comparing the same absolute ticks. A phase shift can change the calendar. Take all s possible initial recovery states.

**Deadline.** Every pair that ever merges does so within (s−1)p ticks. After this point, distinct states on the same clock never merge.

Let F be the recovery map for one whole period. Start with the full set S of s residuals. The successive images S, F(S), F²(S), ... are nested because F(S) is a subset of S and applying a function preserves inclusion. Every strict shrink removes at least one state. After at most s−1 periods the image is stable. On that finite image F is onto and hence one-to-one. Any merger inside a later period would contradict injectivity at the next boundary. Its stable size counts the eventual calendars.

**Sharp example.** Use s open ticks followed by one blocked tick, so p = s+1. Each open tick subtracts one modulo s. The open part makes a full turn. The blocked tick then decrements with a floor at zero. After k periods an initial r has become max(0,r−k). For s ≥ 2 the states s−2 and s−1 first meet on completion of the last blocked tick of period s−1. Open ticks cannot merge them because each is a permutation. Lean checks the block formula in `slow`. At s = 30 and p = 31 the last possible merger takes **899 ticks**. This concerns equality of hidden recovery states. The last visibly different catch can occur earlier.

A quick exclusion follows. If every start merges and some tick is open, the stable set contains just one state, so the eventual calendar repeats every p ticks and contains a catch. Its repeats require s ≤ p. For s > p only an entirely blocked pattern can merge all starts.

## Counting the remaining calendars with one gap

Block just the last tick of each period p ≥ 2. Set g = gcd(p,s) and use the [first-return calculation](recovery-phase.md#q89-what-feeds-back).

- If g > 1, any initial conflict clears after one wait. The eventual catches lie on a grid with spacing s. Of the s offsets, exactly s/g encounter the blocked residue and cannot persist. Each of the remaining s−s/g grids is attainable by starting ready on its first nonnegative catch.
- If g = 1, waits recur every T = 1+ks ticks, with k the smallest positive integer for which p divides 1+ks. All waits fall at the blocked phase. There are T/p possible wait offsets modulo T. A recurring wait fixes the entire future schedule. Distinct offsets give distinct catch calendars because each recurring wait separates consecutive catches by s+1 instead of s. Every offset is attainable by shifting a periodic run by multiples of p and reading its residual at the common origin.

| p | s | Eventual calendars | Steady catches per tick |
|---|---|---:|---:|
| 31 | 30 | 1 | 1/31 |
| 31 | 31 | 30 | 1/31 |
| 31 | 32 | 31 | 30/961 |
| 37 | 36 | 1 | 1/37 |
| 37 | 37 | 36 | 1/37 |
| 37 | 38 | 37 | 36/1369 |

At the first two spacings the rates agree while the number of persistent timings changes from one to thirty. This suggests comparing actual catch times as well as cumulative counts in restart trials.

## Listening comparison

[Renderer](checks/restart_audio.py) · [Waveform test](checks/test_restart_audio.py)

Each stereo channel represents an alternative start of the same hand. A click is a **catch**, unlike the wait pulses in the earlier experiment. The left starts ready and the right has 15 ticks left. Both face the same blocked phase 30 modulo 31. Five milliseconds represent one model tick. Each panel starts afresh. No delay filter or feedback is applied to playback.

| Seconds | s | Comparison |
|---|---|---|
| 0–5 | 30 | The channels first coincide at tick 465, 2.325 seconds in, then agree. |
| 5–10 | 31 | Catches remain 15 ticks apart on their two grids. |
| 10–15 | 32 | Both runs incur recurrent waits. Their calendars stay distinct. |

For the last panel, the first waits occur at ticks 960 and 495 respectively. The difference is not a multiple of 961, so the recurring waits never align. The CSV gives the audio frame index, local tick, spacing and both catch flags. Divide the frame index by 24000 for seconds. These timings are synthetic and make no claim about human perception.

## Verification

[Ruby](checks/restart_clock.rb) propagates the full image of the recovery map. [Julia](checks/restart_clock.jl) follows each pair of absolute ready times until agreement or a repeated joint state. The [checker](checks/check_restart_clock.rb) compares the number of eventual calendars, latest merger and number of merging pairs for each pattern. It also checks the one-gap formula against the [466 earlier rows](recovery_phase.txt) and every single-gap rotation in the new census. The [JavaScript tests](checks/restart-clock.test.mjs) exercise episode signs, different incoming phases and the longer periods.

The [72 frozen rows](restart_clock.txt) cover all words of lengths 1 through 8 and spacings 1 through 2p. Columns give p, s, words, words with one eventual calendar, words with several, latest merger in ticks, unordered distinct initial pairs across words and pairs that merge. Zero for the latest merger means there was no distinct pair merging. Among 7,172 word and spacing combinations, 2,298 merge all starts. Among 257,570 pairs, 75,967 merge. The sample includes rotations, shorter repeated patterns, all-blocked words and the trivial single start at s = 1. These totals describe the test design.

Lean proves the prefix comparison, elapsed pause rule and example family. The general finite-image argument and the one-gap calendar count are written proofs. Run from this directory with the project's Lean toolchain.

~~~sh
set -eo pipefail
(cd ../lean && lake build)
ruby checks/check_restart_clock.rb
node --test checks/restart-clock.test.mjs
python3.12 -B -m unittest discover -s checks -p test_restart_audio.py
out=../../../../tmp/research-review/restart
mkdir -p "$out"
python3.12 -B checks/restart_audio.py "$out"
python3.12 -B checks/verify.py | cmp - results.json
~~~

For a physical comparison, match the external clock, initial catch, pause duration, planned incoming trajectories, hand and prop type. Contrast retention, deliberate retirement and an accidental loss separately. Record the first available and first successful catch, later catch times and departures from the common input. A count gap above one refutes the joint assumptions of identical input, fixed spacing and immediate action when ready. It cannot by itself attribute the difference to ∅.
