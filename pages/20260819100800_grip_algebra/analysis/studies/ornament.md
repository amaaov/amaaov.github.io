# Which loop returns in Toss Ornament?

Open [Gravilator](../../../../demo/gravilator/index.html), choose Patch bay and load Patched 441. The three numbers above the beat buttons answer different questions. The same landing slots fill after three beats. The labelled balls return to their slots after nine. Only after eighteen does the same hand take the next turn. Switch the Juggler output from Sign to Ball A and step through the loop. A sign can recur while the next ball changes.

The first Toss Ornament sequencer routes between eight cells. The second version sends virtual control voltages to a juggler that adjusts requested heights to fit pending landings. Its loop detector compares binary queues. The analysis below fixes the inventory, resets the input generators at a chosen window and separates bookings, labelled contacts and elapsed time. Pulling or stashing a ball changes the inventory and falls outside the argument.

## From destination cycles to labelled return

Use the modular destination permutation and the binary landing schedule of [Fan Chung and Ron Graham, Primitive Juggling Sequences, pp. 1–2](https://fanchung.ucsd.edu/wp/pjs.pdf). For the underlying queue theorem see [ClosedQueue](../lean/Juggling/ClosedQueue.lean). A booking at height two can represent a continuous hold. The next booking is then a bookkeeping event with no physical release.

Take a repeated block of q heights with one destination per residue, including a zero as a fixed empty slot. In the [generator](../../../../demo/gravilator/patch/engine.mjs) q measures the first queue return at an input-window boundary after discarding the transient. An arbitrary shorter rotation of the output need not reset all controls.

Follow a positive cycle C of the permutation taking i to i + hᵢ modulo q. The total advance around C is a positive multiple w(C) of q, so w(C) = Σᵢ∈C hᵢ / q. At one chosen residue, number its successive occurrences by integers. Following a ball once around C moves from occurrence k to occurrence k + w(C). These chains partition the occurrences into w(C) classes. The distinct chains carry distinct balls because each booking has a unique successor and predecessor. Shifting by one block permutes these classes cyclically.

Consequently the least number of whole blocks restoring every label is the least common multiple of the positive windings. Their sum gives the inventory by the average-height identity. If the labelled period is L beats, the full alternating loop has lcm(L, 2) beats. This also restores the phase of a two-step swing. A period of one selected gate, or of the three-valued sign, may divide this length.

For 531 the windings are 2 and 1. Six beats restore the labels and hands. For 55500 all three windings are 1, so only the hand phase extends the five-beat word. For 3 the single winding is 3. The [independent check](checks/ornament.mjs) computes the windings from the output alone and compares them with the simulated labelled queue.

## Two thresholds under swing

Measure time in mean beats. Let the gaps alternate between 1 + s and 1 − s, with 0 ≤ s ≤ 1/2. Keep the tempo fixed. Let d be the intended final hold in beats. A dwell setting of 30 percent of a two-beat hand cycle gives d = 0.6.

In the archived second engine, jugBeat updates the duration estimate by p′ = 0.6p + 0.4g for the previous gap g. Assume the estimate stays inside the clamp and use an ordinary thrown height h with 0 ≤ d ≤ 0.9h. The estimate before a long gap tends to 1 − s/4 and before a short gap to 1 + s/4. Substitution shows that two updates multiply the error by 0.36.

For odd h just before a short gap the actual horizon is h − s. At the limiting estimate the scheduled flight in throwBall runs late exactly when

$$ (h-d)(1+s/4) > h-s \quad\Longleftrightarrow\quad (h+4-d)s>4d. $$

At h = 3 and d = 0.6 the threshold is s > 3/8. This condition concerns the forecast. At equality the ordering of simultaneous events still matters. Gravilator sums the actual scheduled gaps through the landing, including across the seam, then subtracts the intended dwell capped at 90 percent of the horizon. A change to a later gap thus changes earlier flights. This construction needs the full repeating input in advance.

A different threshold governs the grip sign. Take a three-ball cascade, one release each beat, with every hold occupying the last d beats before its release, 0 ≤ d ≤ 1. The free length per pair of beats is

$$ F = \max(0,1+s-d)+\max(0,1-s-d)=2-2d+\max(0,d+s-1). $$

In each gap the next release has the earliest upcoming hold start. The uncovered prefix gives the corresponding maximum. No three holds overlap because consecutive pairs of gaps sum to two. Use half-open holds, including the catch and excluding the release. The free share is F/2 and the mixed share is 1 − F/2. The mean number held remains d. The overlap begins only when s > 1 − d, or 40 percent at this dwell. Thus for 37.5 to 40 percent swing, excluding the lower endpoint, the forecast is late while the intended free share is unchanged.

Choose Swing lab and compare Mean held with the time at each count below the timeline. At 150 beats per minute and 30 percent dwell, moving from straight timing to 50 percent swing changes the free share from 40 to 45 percent. In both cases the mean is 0.6 balls held. The extra five percent free matches five percent of time with two held. In general, if at most two are held, write pⱼ for the share at count j. Then p₂ = mean + p₀ − 1. The Sign and Held outputs together recover this overlap from their time distributions. Recovering *which* balls overlap requires further observations such as the individual gates. Allowing three held adds a term 2p₃ to the quantity recovered, so the two-count inference alone no longer applies.

## When later releases catch first

Switch to Early catch. Keep the cascade heights at three, 150 beats per minute and straight timing. The Steps signal 09 goes to dwell with gain two and a base setting of 5 percent. The two dwell settings are 5 and 90 percent after clipping, so holds last 4 and 72 ticks. Between releases at ticks 0 and 40, the ball due at 40 is caught at 36. The ball due at 80 is already caught at 8. This gap contributes eight free ticks. In the next gap the ball caught at 8 is still held throughout. Each eighty-tick pair therefore has ten percent free time. Looking only at the next release gives 36/80 or 45 percent.

For a cyclic sequence of distinct release times $r_i$, let $a_i$ start the hold ending at $r_i$, with $a_i\le r_i$. Assume there are no permanent holds and every hold has this form. Extend both lists periodically in time. In the gap $[r_i,r_{i+1})$ all holds ending by $r_i$ are over. Every later hold that has started is still active. Hence the free length there is

$$ \max(0,\min_{i<j\le i+n} a_j-r_i), $$

where n is the releases per loop. One future period suffices because every later copy of a start is larger. The minimum cannot exceed the next release. [The freePrefix theorem](checks/Gravilator.lean) checks the pointwise equivalence for any pending family with an earliest start. The periodic reduction and summation above are separate arguments.

## Evidence and limits

[Gravilator.lean](checks/Gravilator.lean) checks the two-update error, late inequality, cascade threshold, maximum identity and double-share identity over the reals. The chain argument, derivation of the interval model and browser implementation are separate. See [Lean setup and commands](sampling.md#reproduction-and-limits).

The [saved finite results](ornament.json) cover every input of length one through four over heights zero through four, each with inventories one through four, a ceiling of four and nearest legal landing, choosing the lower height on a tie. Of 3,120 cases, 807 discard a transient, 1,003 extend the block to recover labels and 223 extend the labelled period for alternating hands. Categories can overlap. These are counts of inputs, including repetitions.

The second check uses every integer swing percentage from 0 to 50 and dwell percentage from 5 to 50 at 150 beats per minute. It rounds gap offsets and holds to 0.01 s and checks all 240 ticks in each of 2,346 loops against the formula. Neither check measures human feasibility, contact forces or collision avoidance.

Run from the repository root with Node 22 or later.

```sh
S=pages/20260819100800_grip_algebra/analysis/studies
node "$S/checks/ornament.mjs" | cmp - "$S/ornament.json"
```

For variable dwell the check takes every length one through six over Steps values 0, 4 and 9 with the Early catch gain, at 0, 25 and 50 percent swing. The minimum over pending starts matches the tick count in all 3,276 cases. Using only the next release overestimates free time in 2,530. The counts concern this finite input grid. A further question is how much information about pending starts survives when a camera groups nearby catches into one uncertain time interval.
