# When does the hold end?

Open your hand under a ball just as a jet takes over. The ball has left your hand. The nozzle may still be busy. A grip record tells you when the fingers let go. To time the release from the jet, keep a separate record of what it does.

[Holding Topology](../../../20260819100800_grip_algebra.md) starts with grip. The algebra takes a binary rule applied to each labelled object at each time. Write its held set as H(p,t). An object is free relative to p exactly when it lies outside H(p,t) in the chosen domain. Keep the rule fixed during a comparison. The rule may read history, for example to distinguish entry into a trap from a transient crossing. A missing reading leaves several states possible.

## From an apparatus to a bit

Choose the actor or system, the task and the acceptance test before interpreting the record. For a magnetic trap one might require confinement inside a specified region under a stated load. For viscous coupling one might require the object to follow a moving fluid within a prescribed slip tolerance. For a gas jet or radiation pressure one might ask whether the apparatus maintains a specified position within tolerance. Each test needs its own calibration and time scale. Mere exposure to a field could satisfy a different rule.

Keep the mechanism labels. Two simultaneous holds of A contribute one object to occupancy. If either mechanism suffices then H(p or q,t) is the union. If two individually insufficient forces together meet a threshold, test their combined effect on the same trajectory. Taking the union of two failed tests would miss the hold.

The [physical limits study](limits/README.md) fixes direct retention and guidance separately. Its intervention flag is one such union. In a model with grip on [0,r) and jet retention on [j,T), the combined hold covers [0,T) exactly when j ≤ r. At equality the two mechanisms exchange responsibility without a free instant. For j > r the gap lasts j − r. A booking for a future return needs its own evidence.

## What survives a change of rule?

Suppose p implies q on every admissible record. At a given instant the held sets nest. Their sizes can only increase as the rule broadens. Mixed time can move either way. Adding a hold to an empty pair creates a mixed pair. Adding the missing hold to a mixed pair removes it.

Every rule between p and q gives a mixed state throughout an interval **if and only if** at every instant some object satisfies p and some object fails q. Those two witnesses work for every intermediate rule. Necessity follows by testing p and q themselves. The witnesses can change with time. This also covers a single rule selected once for the whole interval.

[Criteria.lean](../lean/Juggling/Criteria.lean) proves this equivalence for any time type and any finite number of objects. It also proves that the narrow bits alone cannot recover the broad sign in general. Equal labelled bits throughout a record preserve every calculation that uses only those bits and the same clock. A hand occupancy constraint still needs the hands, and a flight model needs the appropriate dynamics.

## Two rhythms exchange places

Give two objects the same cyclic score. Each letter lasts a beat. G qualifies under both rules, J under the broader rule alone, F under neither. These are all the possibilities for nested rules. Read the second line one or two beats ahead of the first.

```text
first object      G G F J F
one beat ahead    G F J F G
two beats ahead   F J F G G
```

With grip alone, compare the positions of G. The one-beat advance gives two mixed beats and the two-beat advance gives four. Count the jet too and compare the positions of F. Now the one-beat advance gives four and the two-beat advance gives two. Each object has kept its own rhythm and its total time in each mode.

Suppose the jet meets the test for the same portion of its beat on both lines. Let x between zero and one be the duration of that portion. At each fractional offset the comparison uses either the narrow or the broad row, so the two mixed durations are

$$M_1(x)=2+2x,\qquad M_2(x)=4-2x.$$

They tie at half a beat. This is a duration of qualifying evidence. It need not be proportional to jet strength.

Five beats is the shortest possible period for a strict reversal **under whole-beat advances of a common equal-slot word**. For lengths one through four Lean excludes every ternary word. If fractional advances are allowed, four beats suffice. Take G J G F. At an advance of three quarters of a beat the mixed durations are 3 and 1.5 beats under the narrow and broad rules. At two beats they are 0 and 2. A fractional advance s + u spends fraction 1 − u in alignment s and fraction u in alignment s + 1. Below four beats one rule has zero disagreement at every shift or the two disagreement profiles coincide. [Handoff.lean](checks/Handoff.lean) checks both minimality and the crossover using these duration formulas.

These are scores of retention states. A realizable throw sequence, a restriction to two hands, a minimum free interval or a different relation between the two tracks changes the search space.

## Continuous comparison of 55500 and 50505

The [observability calculation](../../../20261223095701_the_observability_of_juggling.md) fixes a rule and varies the clock. Assume each ball qualifies for exactly D beats before each release, including capture and excluding release. Use the same D in [0,2] on both scores. Releases on a five-beat circle are at 0,1,2 and 0,2,4. A change of physical mechanism that preserves these intervals preserves the calculation.

Write D = k + f with k equal to zero or one and 0 ≤ f ≤ 1. Look x beats before each integer, with 0 < x ≤ 1. Each ball occupies k slots on that slice, plus one if x ≤ f. For a relative shift s + u, s is a whole beat modulo five and 0 ≤ u ≤ 1. The second offset wraps when x exceeds 1 − u. Split the unit interval there.

In the first part the long prefixes have lengths min(f,1 − u) and max(f − u,0). In the second they have lengths f − min(f,1 − u) and min(f,u). For prefix lengths a,b in a part of width w, the four durations are min(a,b), a − min(a,b), b − min(a,b) and w − max(a,b). Weight each pair of rows by its duration. This finite sum of real lengths gives the exact disagreement for the piecewise constant score.

The useful bound depends only on the first row. For zero, one and two occupied slots per ball the mixed-sign disagreement is at least 0, 2 and 1 respectively. The corresponding bounds for separate channels are 0, 2 and 2. Lean checks the compatible row pairs at each rotation and all six fixed channel assignments. Weighting the bounds by 1 − f and f gives the minima

$$S(D)=\min(2D,3-D),\qquad P(D)=2\min(D,1).$$

Zero shift attains S in beats. Adding one beat to the second score’s release times and pairing 0,1,2 with the shifted 4,0,2 attains P in ball-beats. [Continuous.lean](checks/Continuous.lean) checks the offset tests and proves the real-valued bounds and attainment for this partition sum. The interpretation of the sum as an integral over physical time is the partition argument above. Arbitrary measured signals, independent changes of dwell and time-varying renaming are outside the theorem.

## Reproduction

From the analysis directory, build the core before the Mathlib studies. Use the Mathlib checkout for the Lean version in the project toolchain.

```sh
(cd lean && lake build)
ruby studies/check_proofs.rb "$M"
ruby studies/checks/criteria.rb
python3.12 -B -m unittest discover -s studies/checks -p test_criteria.py
```

The [Ruby enumeration](checks/criteria.rb) counts words with a marked starting beat at whole and quarter shifts. The [Python sweep](checks/criteria.py) splits exact rational intervals at their endpoints, including those crossing the seam. The [tests](checks/test_criteria.py) compare both profiles and independently check the two five-beat minima at selected rational inputs. The [observer protocol](harmonization-experiments.md#which-hold-does-an-observer-follow) describes what a judgment could add.
