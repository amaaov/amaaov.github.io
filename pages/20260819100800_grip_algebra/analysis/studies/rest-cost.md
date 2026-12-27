# How much does one uninterrupted opening cost?

[Contact rhythms](contact-rhythm.md) · [Register](questions.csv) · [Checks](#verification) · [Next tests](backlog.md#rhythm-records-and-movement)

Give each hand four contacts per sixteen ticks. Have the right hand start seven ticks after the left. If both hands repeat durations 1,1,2,2, there are four free ticks but no way to put even two together. Reorder the same durations to 1,2,1,2 and a two-tick opening becomes possible.

~~~text
tick          0123456789012345
left          x.xx....x....xx.
right         ....xx.x.xx....x
both free     .+....+....++...
~~~

Both labelled props stay in the task. An opening has sign α throughout. Only the loss or removal of all active props gives [00](drop-zero.md). Neither an opening nor a missing cue alone establishes that event.

## Q98. Fixed phase and unequal holds

Use period n and k ≥ 2 left onsets tᵢ with t₀ = 0 and tᵢ₊ₖ = tᵢ + n. Right onset i is tᵢ + q modulo n for a fixed 0 ≤ q < n. The positive integer durations aᵢ and bᵢ follow those labels, even across the seam. Intervals are half open. Hands cannot hold simultaneously. Each hand must have at least one free time unit between its own holds, so gᵢ = tᵢ₊₁ − tᵢ ≥ max(aᵢ,bᵢ) + 1.

Reserve a joint opening of length at least R ≥ 0 anywhere in the intact cycle. Minimize W, the worst left inter-onset gap after one arbitrary left cue is omitted. Deleting cue i+1 merges its two adjacent gaps. Maximizing over deletions gives W = maxᵢ(tᵢ₊₂ − tᵢ), including W = n for k = 2. This tests the timing of the remaining cues. No trajectory, recovery or rescheduling follows from the deletion.

### An exact bound for each order

Choose a cyclic order of all 2k holds rooted at the first left onset. Merge the left list with each cyclic rotation of the right list. If the first right label is j > 0, subtract n from the offsets of labels j through k−1. For j = 0 none wrap because q < n and t₀ = 0. Choose one event after which to reserve R. These choices cover every feasible schedule because every positive opening lies between consecutive events.

Each event starts at tᵢ + o with offset 0, q or q−n. For successive events (i,o,h) and (j,p,h′) of durations h and h′, require

~~~text
tⱼ ≥ tᵢ + h + o − p + r
~~~

Use r = R after the chosen event and zero elsewhere. Increase p by n for the closing step. Include the same-hand gap bounds above and the backwards inequalities tᵢ ≥ tᵢ₊₂ − W. Expand wrapped subscripts before recording edges. Consecutive separation in this rooted order ensures that all starts lie in the intended period and no holds overlap.

Each inequality is an edge u → v requiring tᵥ ≥ tᵤ + c. Sum around a directed cycle. Its weight must be nonpositive. Conversely, if no cycle is positive, assign each vertex the maximum weight of a walk ending there, starting anywhere, including an empty walk. Deleting cycles never decreases weight, so a simple path attains each maximum. Extending an attaining walk by one edge proves the inequality. Translate all times to set t₀ = 0.

Each simple cycle has weight C − dW where d counts backwards budget edges. A positive C with d = 0 rules out that choice. Otherwise its exact minimum budget is the largest C/d over cycles with d > 0. The budget edges alone contain a cycle by repeated steps of two. Take the smallest such maximum over surviving choices. No surviving choice means infeasibility. This bound includes both the phase and the ordered durations. Enumerating merged orders can still be expensive.

### Can a finer clock change the answer?

For integral n, q, R and durations, d ≤ k gives a rational optimum with reduced denominator at most k. Scaling by lcm(1,…,k) therefore puts an optimum and the attaining path weights on an integer grid. At any integer budget every edge weight is integral. Flooring both endpoints preserves tᵥ ≥ tᵤ + c even for negative c. Round the optimal budget up first, then floor the times. Integer schedules are also real schedules, hence

~~~text
W_integer = ceil(W_real).
~~~

Infeasibility is identical on both clocks for these inputs. At period 17 with five unit contacts per hand, q = 6 and R = 2, the optimum improves from 8 to 29/4. The four-contact example in the introduction remains impossible for 1,1,2,2 even with arbitrary real onset times. At q = 5, R = 2 the order 1,1,2,2 on both hands achieves W = 9. Reversing only the right durations makes the opening impossible.

### Why phase five costs two extra ticks

Take four unit contacts, n = 16 and R = 3. Rotate the opening to [0,3) and call the sorted left starts a,b,c,d. At q = 5, avoiding the opening with both copies restricts every left start to [3,10] or [14,15]. Only one start fits in the second interval, so c ≤ 10.

If W < 10, the span c to a+16 forces c > a+6. Thus a < 4 and c > 9. Then d ≥ c+2 forces d into [14,15]. Its right copy d−11 and a both lie in [3,4]. Unit separation requires a = 3 and d = 15. But c+5 lies in (14,15] and overlaps d. This proves W ≥ 10 even for real starts.

At phase five, starts 3,5,9,15 attain 10. At phase seven, starts 4,6,12,14 attain 8, the mean two-gap span. Both leave [0,3) open.

## Q99. Paired unit contacts

At q = 1 with all durations one, each pair occupies two consecutive units. Write yᵢ = gᵢ − 2 ≥ 0 for the opening after pair i. The total spare time is N = n − 2k. An opening is feasible exactly when 0 ≤ R ≤ N. Place all the spare time after one pair to see sufficiency. Put B = maxᵢ(yᵢ + yᵢ₊₁), so W = 4 + B. The exact continuous optimum is

~~~text
k = 2m      B* = max(R, 2N/k)
k = 2m + 1  B* = max(R, 2N/k, (N+R)/(m+1)).
~~~

Use the ceiling for integral inputs on the integer clock. Every adjacent sum is at most B and their total is 2N. A peak of size at least R also requires B ≥ R. On an odd cycle take the two pairs touching this peak, then partition the k−3 remaining places into m−1 adjacent pairs. They count the peak twice, hence N + R ≤ (m+1)B.

For even k alternate B and zero. This supplies mB ≥ N. For odd k choose t = max(R,B/2) and alternate t and B−t for m pairs, followed by one extra B−t. The two adjacent low entries sum to at most B. The available total is (m+1)B−t ≥ N by the mean and odd bounds. On the integer clock take t = max(R,ceil(B/2)). The mean bound then supplies N ≤ floor(kB/2). In either construction keep R at the first place and trim the remaining surplus anywhere. Trimming cannot increase an adjacent sum. This proves attainment.

The continuous cost first exceeds the mean when R exceeds 2N/k for even k and N/k for odd k. At the same mean gap of three, the distinction is visible with R = 2.

- Three pairs in nine units have N = 3. Gaps 4, 5/2, 5/2 attain W = 13/2. Integer gaps 4,2,3 attain 7. Without the opening requirement both clocks attain 6.
- Four pairs in twelve units have N = 4. Gaps 4,2,4,2 keep W = 6 on both clocks.

The parity result uses contiguous two-unit pairs. At longer shifts, other events can intervene. The phase-five obstruction already shows why the phase-one formula cannot simply be reused.

## Verification

[Ruby](checks/rest_cost.rb) places integer onsets and intersects occupied ticks. [Julia](checks/rest_cost.jl) enumerates merged orders and tests the inequalities by relaxation, searching the budget on each clock. After k−1 passes every simple path has been considered. A further improvement implies a positive cycle. The programs target the [eleven small families](checks/rest_cases.txt) with single-digit durations and bounded machine integers.

The [integer](rest_cost.txt) and [rational](rest_fraction.txt) files give n, a, b, q followed by optima for R from zero through one beyond total spare time. Each digit specifies one hold. A value of −1 means infeasible. Across 154 rows and 1,026 choices of family, phase and R, 640 are infeasible. Of 386 feasible cases, 342 have integral optima. The other 44 have denominators 2, 3, 4 and 5 in 18, 6, 6 and 14 cases respectively. The selection includes deliberately impossible thresholds and gives no frequency estimate for performance.

[JavaScript](checks/rest-cost.test.mjs) compares all 112 earlier rows, replays three schedules, checks monotonicity and rounding, and enumerates every spare-time allocation for 2 ≤ k ≤ 8 and 0 ≤ N ≤ 8 at phase one.

A [separate grid search](checks/rest-grids.test.mjs) places the actual intervals on each grid with d subdivisions per time unit for 1 ≤ d ≤ k. For every finite reported fraction it requires attainment on the stated denominator and excludes improvements on every tested grid. For an impossible case it rejects all grids. This tests the fractional values independently of the order solver. Completeness for real times relies on the denominator proof above.

[Lean](../lean/Juggling/RestCost.lean) checks necessity of the cycle bound, floor rounding for scaled integers, the phase-five inequality under the stated separation constraints and the integer odd-capacity step. The order reduction, sufficiency proof and full parity theorem above are written proofs. The enumeration programs are independently tested implementations.

~~~sh
set -eo pipefail
(cd ../lean && lake build)
ruby checks/rest_cost.rb | cmp - rest_cost.txt
julia --startup-file=no --check-bounds=yes checks/rest_cost.jl | cmp - rest_cost.txt
julia --startup-file=no --check-bounds=yes checks/rest_cost.jl --fractional | cmp - rest_fraction.txt
node --test checks/rest-cost.test.mjs checks/rest-grids.test.mjs checks/contact-rhythm.test.mjs
python3.12 -B checks/verify.py | cmp - results.json
~~~
