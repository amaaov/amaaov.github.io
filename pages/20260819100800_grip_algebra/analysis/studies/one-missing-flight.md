# One missing flight

The ball leaves your left hand. A partner is watching for a chance to clap. They missed the count from that release to the next catch of the same ball. Can you agree beforehand on two moments to check the hands, no matter which flight they lose?

For six turns of a three-ball cascade, check immediately after releases zero and one. For six actual throws of height two, you need all six checks. The difference comes from which catch ends each flight.

## Q75. Recovering a missing distance

Use the [signed event model](signed-events.md). Mark release zero, alternate hands of capacity one and keep every event separate. Each height is a positive release distance, with an actual throw on a two. All holds and flights have positive duration. Keep the entire release word s, a known period p and all flight distances f except one at a known index i. Count releases from zero. A missing number leaves the event clock intact. Losing an event itself would change the numbering of other flights.

Here is a six-turn observation. Each flight distance counts events through the catch, excluding the release itself.

```text
release number        0 1 2 3 4 5
release distance      3 3 3 3 3 3
flight distance       ? 5 4 5 4 5

missing value 3
held after release    1 0 1 0 0 0

missing value 5
held after release    0 0 0 0 1 0
```

The two hands are certainly empty after releases 1, 3 and 5. One completion leaves both hands empty after release 4, the other after release 0. No completion permits both openings. Looking at release 2 alone resolves this record. The two checks in the opening paragraph protect against every possible loss before we know the record.

### Why there are at most two values

Write hᵢ for the number held just after release i. It is zero or one. The permutation π(i) = i + sᵢ − 1 modulo p points to the gap before the rethrow. For j = π(i) the [flight equation](signed-events.md#the-inverse) reads

$$d_i=2s_i-1-f_i=h_i+h_j+e_j.$$

In an ordinary catch order e is zero. Reversing a double catch moves a late catch one event later and an early catch one earlier. This puts a pair −1,+1 at successive release indices. Such pairs are disjoint. A height one forces a late catch and gives a fixed point of π.

For a known residual d the next bit is zero if d ≤ 0, the complement of the current bit if d = 1, and one if d ≥ 2. Call the first and last cases resets. Erase the arrow value at i and start at its target j. Try hⱼ = 0 and hⱼ = 1. Each choice propagates along the surviving arrows to i. Intact cycles keep their previous constraints. Any intact cycle with two solutions has the same number of ones and the same displacements in both solutions.

The two trials differ on an initial arc starting at j. Its length L counts the seed and one more bit for every successive residual equal to one, stopping before the first reset's destination. With no reset the arc covers the whole cycle. On that arc the two trials alternate in opposite phases. Their numbers of ones differ by one for odd L and agree for even L.

Sum the flight equation around all cycles. The displacements cancel, leaving twice the sum of h. Thus for feasible trials the missing flight for seed zero exceeds that for seed one by **two events if L is odd, zero if L is even**. The longer flight gives exactly one more empty cut when the distances differ. The trial still has to satisfy the height-one rule and the paired displacements.

For instance, on 3333 with flights ?,4,4,4 the missing number must be 4. Four complete scores remain. Recovering the number and recovering the order are different questions.

[FlightLoss.lean](../lean/Juggling/FlightLoss.lean) proves the alternating difference, the sum identity on the cut cycle, the two-distance formula and the necessary even-cycle condition when both seeds give the same missing number. [FlightInverse.lean](../lean/Juggling/FlightInverse.lean) supplies the intact-cycle argument. An observation can also have no solution.

### Where to look before anything goes missing

There are two orders in this problem. Successive release numbers are neighbours on the performance clock. Following π visits them in a potentially different order. For each possible missing flight take its target j and walk along π. Stop **before** the first physical neighbour of j reached in an odd number of steps. If none occurs before returning to j, take the entire cycle. Skip a fixed point forced by a height one.

A fixed set of post-release counts recovers every score after any single loss **exactly when it meets each of these arcs**. For a known loss site keep just its arc and one check on each other even cycle. After the remaining flight values arrive, a single feasible seed needs no check. Each surviving two-way choice needs one.

**Sufficiency.** On an intact cycle ambiguity can only persist throughout the whole cycle. On the cut cycle consider two distinct seeds. If a reset ends their disagreement, its destination t is the only observed position whose displacement changes. The incoming bit changed, the residual stayed fixed and the outgoing bit is the same. Therefore the displacement at t changes by one. The paired reversal can only change at t and the missing position j, so t and j must be physical neighbours. The two missing distances must differ, since equal distances would restore an intact ambiguous cycle without a reset. The difference formula makes the distance to t odd. The prescribed arc is consequently contained in the actual disagreement. If neither trial resets, the whole cycle differs.

**Necessity.** With no earlier stopping point, use opposite alternating bits on the whole cut cycle and ordinary catch order. The free ends meet at the missing edge, which can absorb the mismatch on an odd cycle. For a proper arc alternate opposite bits on the arc and fix all other bits identically. Its last bit agrees with its first because L is odd. If t follows j physically, set hₜ = 1 and reverse the pair j,t only in the trial with hⱼ = 0. If t precedes j, set hₜ = 0 and reverse t,j only in the trial with hⱼ = 1. The change of incoming bit at t is exactly cancelled by its displacement. Set any remaining bits to zero. A height-one constraint cannot occur inside a nontrivial cycle. The two scores differ on exactly the chosen arc in their post-release counts and agree on every surviving flight. Missing that arc defeats the plan.

The [planner](checks/flight_loss.py) solves each cycle separately. Try each point of a shortest arc as a required check. Cut the circle there. Every remaining arc is an interval on a line. Select the earliest right endpoint and remove the intervals it hits, repeating to exhaustion. Any solution must hit the first interval, and moving its check to that right endpoint still hits every remaining interval it previously hit. Taking the smallest result over the initial points gives a minimum plan.

For a constant height H > 1 and p ≥ 2 let g = gcd(p,H − 1). If g > 1, no physical neighbours share a cycle and exactly g checks suffice. If g = 1, let L be the least odd positive step count reaching either neighbour. Every arc has length L, so the minimum is ⌈p/L⌉. One check hits L possible starts and spacing the checks by at most L achieves the bound. At height four and period eight, three steps of size three reach the next physical neighbour. Three checks suffice. With an intact record just one would have sufficed.

The [finite census](loss_census.json) covers all 1,248 valid words with periods 1 through 6 and heights 1 through 6. The [checker](checks/loss_census.py) groups chronological orders by release word, loss index and surviving flight distances. Of 520,400 distinct observations, 46,790 admit two missing values and 440,396 determine the full score. The remaining 33,214 determine the missing value while leaving the score ambiguous. These counts give equal weight to records, with no probability model for performances or loss. The checker excludes smaller probe sets by enumeration. The general arc construction is a written proof.

With [two losses](frontier.md#two-losses-and-a-timing-rule), even recording every post-release count can leave the catch order unresolved.

## Q76. Can both openings last long enough?

Fix integer release times. In a gap of width w ticks, catch ticks are distinct integers strictly between zero and w. If the two successive post-release counts are a and b, the gap contains k = 1 − a + b catches. It fits when k < w. To keep both hands empty for the first r positive ticks we need a = 0 and

$$r + k \le w.$$

A catch at tick r is allowed. Placing the catches at r, r + 1 and so on proves sufficiency. No earlier placement can meet the request. With no requested rest the first permitted catch is at tick one.

Take 3333 with all four flights equal to four events and releases four ticks apart. An opening of three ticks at release 0 forces the next post-release count to be zero. The same request at release 1 would force another zero at release 2. Yet the two counts at 0 and 2 must differ. Either request works alone. Together they fail. Shorten the second request to two ticks and the row 0011 works. In the first gap catch at tick 3, in the second at ticks 2 and 3.

Each intact cycle fixes its bits or relates each bit to a common seed by equality or complementation. Every forbidden adjacent pair contributes a clause excluding one assignment of two bits. The [timing solver](checks/timed_openings.py) uses a two-variable clause satisfiability test for each feasible flight filling. It includes reversed catch pairs in the returned schedule. A request may be feasible in some schedules or guaranteed in every schedule. A clock with no feasible schedule is reported separately. Under this clock alone a guarantee longer than one tick is impossible because the first catch can always move to tick one.

[OpeningClock.lean](../lean/Juggling/OpeningClock.lean) proves the local timing equivalence for arbitrary nonnegative tick counts and the guarantee bound. [Direct enumeration](checks/test_timed_openings.py) compares joint requests with independently placed catches. The constraints describe free hands. Clap duration, travel, flight mechanics and hand-specific recovery would require further constraints.

The [ordered window rule](frontier.md#two-losses-and-a-timing-rule) handles unequal recovery delays within a chosen branch.

## Q77. How long do you watch without a starting cue?

Keep the [Gravilator catalogue](signed-events.md#q74-what-can-one-camera-frame-recover), prop order, holder names and 100 Hz clock. The observer knows the period and prop count. Without a starting cue the same loop may be read from any tick. Records related by a cyclic shift form one class. The task is to identify the class, leaving the starting tick unresolved.

These are the minimum numbers of samples for the 19 examples with six props and a period of 600 ticks. The sign distinguishes 18 classes. Each other reading distinguishes 19. In this group the class counts stay the same when the cue disappears.

| Observation | Chosen ticks with cue | Best consecutive block with cue | Consecutive block without cue |
|---|---:|---:|---:|
| Occupancy sign | 5 | 63 from tick 82 | 291 |
| Number held | 3 | 17 from tick 224 | 89 |
| Held bit for each prop | 2 | 13 from tick 49 | 74 |
| Holder of each prop | 1 | 1 from tick 143 | 61 |

With a cue and a chosen start, each pair needs enough samples to reach its next mismatch. Take the longest wait over pairs, including the mismatching tick, then the best start. Without a cue, sort all distinct rotations lexicographically. The longest shared prefix between different classes determines the answer. One more tick distinguishes them. All strings with a given prefix are consecutive, so some adjacent pair across a class boundary witnesses the longest such prefix. A single class needs zero observations.

Across the 448 examples in 189 groups the [unmarked census](unmarked.json) gives 319 sign classes, 328 count classes, 330 held-bit classes and 335 holder classes. The marked sign total was 320. In the other three readings the missing cue increases some observation lengths without merging any complete classes. These results concern the supplied loops sampled without noise or dropped ticks. A recording in which prop labels change or the sampling rate drifts poses a different problem.

With one common prop renaming allowed throughout the observation, [the six-prop comparison](frontier.md#unknown-phase) still distinguishes all 19 records, but the held-bit window grows to 89 ticks.

## Reproduction

Run from the analysis directory. The study suite checks the stored censuses against their producers. The Lean build checks the registered declarations and their axiom dependencies.

```sh
(cd lean && lake build)
python3.12 -B studies/checks/flight_loss.py 3,3,3,3,3,3 '?,5,4,5,4,5'
python3.12 -B studies/checks/timed_openings.py 3,3,3,3 4,4,4,4 4,4,4,4 3,2,0,0
node studies/checks/unmarked.mjs
python3.12 -B studies/checks/verify.py
```

The [window search](checks/unmarked.mjs) and its [small-word tests](checks/unmarked.test.mjs) use the local simulator. The [loss tests](checks/test_flight_loss.py) include a family of 2¹⁰⁰ scores handled without listing them.
