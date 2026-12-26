# Where can you clap?

A ball leaves the left hand. Is the right hand empty? In one four-throw cascade, all we know about each ball is that it returns four events after release. Both hands will be empty twice in the cycle. Pick any release in advance and there is a compatible performance in which the other hand is still occupied.

The distinction matters for [The Clap Between Catches](../../../20261224191139_the_clap_between_catches.html). A performer who can choose the order can reserve an opening. An observer trying to cue a partner from the flight record alone may have to wait for another observation.

## Q72. Which flights determine the signed event score?

Use the [grip criterion](criteria.md) and two alternating hands with room for one object each. Mark release zero. Each turn has one actual release, including a thrown two. Every hold and flight lasts a positive time. All events are separate. Exclude transfers, permanently retained objects and skipped turns. A chronological order has no metric clock. The notation counts events, so the observer must still register every event boundary.

Write −f when a release is followed f events later by the catch of that object. Write +d when a catch is followed d events later by its next release. Both arrows point forward. On a periodic score the targets must permute the positions modulo its length and switch sign. On the infinite repetition each event then has one predecessor and one successor. Their increasing chains describe the switching objects up to naming. Following two arrows from a release gives the next release of the same object. Count release turns along that path to obtain its height.

For instance, −3 +3 and −5 +1 both project to the cascade 3. Their counts after successive events are 1,2 and 0,1. The [forward calculation](checks/signed_events.py) counts holds crossing the initial cut, including wraps, and follows unit changes. The extra hand conditions enter when generating a schedule.

**Observation.** Fix a positive release word s of period p. Require i + sᵢ to permute the turn indices modulo p. Retain the flight distances f in release order. Erase the positive tokens and the locations of the catches. We seek every compatible signed score with this marked release word. We allow a hand exchange across the seam for odd p. Prop names may take several periods to close.

### A clock recovered from one bit per release

Write hᵢ for the number held just after release i. It is zero or one. Let Cₖ be the catch feeding release k. The receiving hand last emptied at release k − 2. Cₖ is early if it precedes release k − 1 and late otherwise. Thus hₖ₋₁ is one exactly when Cₖ is early. An incoming height one forces a late catch.

Between releases i and i + 1 there are 1 − hᵢ + hᵢ₊₁ catches. The release positions on the event clock are therefore Rᵢ = 2i + hᵢ up to a common translation. The only possible double catch is a late Cₖ followed in release order by an early Cₖ₊₁. Either can arrive first.

When each double catch follows the order of its upcoming releases, catch Cₖ occupies slot 2k − 1 − hₖ₋₁. Reversing a double catch moves the late catch one slot later and the early catch one earlier. Put eₖ₋₁ equal to −1 for the catch moved later, +1 for the catch moved earlier and zero otherwise. Then

$$C_k=2k-1-h_{k-1}-e_{k-1}.$$

The nonzero shifts occur in disjoint consecutive pairs (−1,+1), including across the seam. This describes every legal order. All unforced early or late choices put each catch after its source and after the receiving hand emptied. Each double catch uses distinct hands. A reversal changes neither catch window.

### The inverse

Follow the permutation π(i) = i + sᵢ − 1 modulo p. Subtract the flight $f_i=C_{i+s_i}-R_i$ from the nominal distance 2sᵢ − 1. The observable residual is

$$d_i=2s_i-1-f_i=h_i+h_{\pi(i)}+e_{\pi(i)}.$$

A late catch can only move later, an early catch only earlier. This leaves three cases.

| Residual | Next bit h at π(i) |
|---|---|
| d ≤ 0 | 0 |
| d = 1 | 1 − hᵢ |
| d ≥ 2 | 1 |

Try both starting bits on each cycle. Require the final bit to equal the starting bit. Reject impossible shifts, unmatched reversals and early catches from height one. For example, 333333 with six flight distances of four fails closure. Simply satisfying the local inequality at each position is insufficient.

**Recovery theorem.** For a feasible observation, let r count the even cycles on which every residual equals one. There are exactly 2ʳ signed scores. One post-release occupancy anywhere on each of those cycles determines the whole score. Fewer such observations cannot guarantee recovery.

A residual different from one sends both tentative paths to the same bit. At most one starting bit can then close. With all residuals one, every step complements the bit. An odd cycle fails and an even cycle admits both starts. Both starts have zero shifts throughout that cycle. A height one belongs to a fixed point of π, so the additional restriction on its catch cannot distinguish the two starts of an even cycle. This proves independence even when a reversal elsewhere crosses between cycles. Each completed bit vector determines the release slots and the flight endpoints, hence every positive token. Different vectors give different counts after some release.

There is also a sharp bound **before** seeing f. Take one observation on each even cycle of π. To see why every one can be needed, alternate the bits on all even cycles, set them to zero on all odd cycles and use the ordinary catch order. This meets every height-one constraint and leaves every even cycle ambiguous at once. A fixed release word determines all its scores from flights alone exactly when π has only odd cycles.

### The period matters

For a cascade π advances two places. At even period p it has two cycles of length p/2. At periods congruent to 2 modulo 4, every feasible flight record determines a unique marked score. At multiples of four some records leave four possibilities. This assumes the stated period for the entire order. Allowing a longer hidden period changes the candidate set.

| Release word | Signed scores | Distinct flight records | Largest number of scores for one record |
|---|---:|---:|---:|
| 3333 | 34 | 27 | 4 |
| 333333 | 198 | 198 | 1 |
| 33333333 | 1,154 | 1,123 | 4 |
| 441441 | 49 | 37 | 4 |
| 531531 | 49 | 38 | 4 |
| 444444 | 198 | 134 | 8 |

The last three rows show why the total number of chronological orders alone is a poor guide to recovery. For the six-turn cascade the 198 orders have only 64 occupancy histories. Once the counts are known, each double catch still admits two orders. The flight distances resolve those choices. With a single empty cut after release zero, for example, the catch going to the right hand may precede or follow the one going to the left.

## Q73. An opening with no fixed place

Let Z count the release cuts at which both hands are empty. Sum the residuals. The permutation counts each h twice and the reversed pairs cancel. Since the sum of h is p − Z,

$$2Z=3p+\sum_i f_i-2\sum_i s_i.$$

For 3333 and flights 4,4,4,4 the possible occupancy rows are 0011, 0110, 1001 and 1100. Each has two empty cuts. Every cut can be empty, yet none is guaranteed. Observing zero at release 0 forces one at release 2. Requesting empty hands at both releases is impossible even though each request alone has a solution. Release 1 still carries an independent choice.

The [inverse](checks/flight_inverse.py) reports guaranteed and possible locations, a minimum set of remaining probes and the exact number of scores. It takes linear work in the period for the summary, counting integer operations. Listing all completions costs additional time proportional to the output. The tests include a 200-turn example with 2¹⁰⁰ alternatives. An empty cut supplies no minimum time for a clap or the next catch.

## Q74. What can one camera frame recover?

Change the observation model. In [Gravilator](../../../../demo/gravilator/index.html) compare the 448 supplied examples at 239,063 simulated ticks. Give the observer the period, prop count, a marked start and a consistent index for each prop in declaration order. This partitions the examples into 189 groups before sampling. The task is to preserve every distinction available from the full record of the chosen kind within each group. A single fixed set of ticks must work for every candidate in the group. The holder test uses the identifiers as written, so a change of spelling alone can distinguish two records. The chosen set may differ between groups.

| Reading at each tick | Classes across groups | Examples alone in their class | Largest minimum sample count |
|---|---:|---:|---:|
| Occupancy sign | 320 | 286 | 5 |
| Number held | 328 | 300 | 3 |
| Held bit for each prop | 330 | 304 | 2 |
| Holder identifier or free for each prop | 335 | 313 | 2 |

Consider the 19 examples with six props and a 600-tick period. The sign gives 18 classes, even after watching the whole loop. Ticks 20, 45, 60, 125 and 292 preserve all 18. The count at ticks 60, 142 and 174 distinguishes all 19. Two labelled snapshots at 63 and 198 suffice. A single holder reading at tick 143 distinguishes all 19 when the simulator's holder names are available. Each tick lasts 0.01 seconds. These sample counts are minimal in this group.

The [search](checks/retention_probes.mjs) merges identical complete records, then marks each pair of remaining records that a tick separates. Every solution must separate a chosen unresolved pair. Branch over ticks that do so, discarding a choice if another tick covers a superset of the same remaining pairs. Recur on the uncovered pairs and take the smallest result. Each branch removes at least one pair. Repeated subproblems share their result. A group with a single complete record needs no sample.

Even the holder record can leave the motion unresolved. Cascade and Fixed hands agree at every tick on which hand holds each prop. At 0.70 seconds their nearest centres are 0.26 m apart in one scene and effectively coincident in the other. The [geometric argument](sampling.md) explains the missing information. This experiment measures separation within a finite library. A new performance, an unknown starting phase, an unregistered catch between ticks or a change in holder names can invalidate the proposed samples.

[One missing flight](one-missing-flight.md) extends the inverse to an erased distance and the camera test to an unknown starting phase.

## Evidence and limits

[FlightInverse.lean](../lean/Juggling/FlightInverse.lean) checks the local rule, cycle closure, invariance of the shifts across closed choices, the count of independent seeds, recovery from one probe and the empty-cut identity under its permutation and balance hypotheses. The chronological derivation, reconstruction of the paired shifts and sharp worst-case construction are written arguments. The Lean results concern the equations. The code and the finite simulator search have separate executable checks.

The [flight census](flight_census.json) covers all 868 valid positive words of lengths 2, 4 and 6 with entries 1 through 6. The [comparison](checks/flight_census.py) groups 89,019 forward orders by the pair (release word, flight record) and reconstructs every group. Of 82,839 groups, 77,253 have one solution, 5,319 have two, 252 have four and 15 have eight. The [camera census](retention_probes.json) records witnesses and histograms for each observation type.

Run from the analysis directory with the project Lean toolchain, Python 3.12 and Node. The final command regenerates both censuses and compares them with the stored files.

```sh
(cd lean && lake build)
python3.12 -B studies/checks/flight_inverse.py 3,3,3,3 4,4,4,4 --held '0???' --list
python3.12 -B studies/checks/verify.py
```
