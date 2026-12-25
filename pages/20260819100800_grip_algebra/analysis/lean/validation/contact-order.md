# When does a change of timing preserve contact order?

A contact state records one bit per prop, held or free. Compare complete labelled cycles over a common number of beats, collapse adjacent equal states including the seam, and allow a cyclic shift and one fixed permutation of props. Keep the direction of time. Simultaneous changes form a single step. This definition retains the order of revisits. A graph of visited states and edges alone can lose that information.

## A sufficient condition proved in Lean

Fix the labelled release beats, heights, lanes, hold flags and period. Releases occur on integer beats. Every non-hold flight of height h occupies a half-open interval of length h minus D beats. All throws share the same dwell D. For physical use require each realization to satisfy [Fits](../Juggling/Realization.lean).

Write D = k + d/b with b positive ticks per beat and 0 <= d < b. [Realization.phaseReduction](../Juggling/ContactOrder.lean) gives the state at offset r of beat q, for 0 <= r < b.

- If r + d < b, use the state at q for integer dwell k.
- Otherwise use the state at q for integer dwell k + 1.

Thus every beat has at most two phases. For d = 0 only the first occurs. For d > 0 both occur and their durations can vary. The two integer states are algebraic evaluations of the contact rule. The proof uses balanced routes and does not require the auxiliary evaluations to be playable.

[Realization.sameContactOrder](../Juggling/ContactOrder.lean) proves equality of the ordered phase lists for two clocks with the same k when both remainders are positive or both zero. This equality holds before collapsing duplicates and with the labels already aligned. It is sufficient for the cyclic comparison above. The theorem covers rational dwell values on integer clocks. It does not derive routes or hold flags from a siteswap string.

## Why the integer boundary matters

For the cascade `3`, dwell 0.5 alternates between zero and one prop held. At 1, each catch coincides with another release. The count stays at one while the held label changes. At 1.5 the count alternates between one and two. A same-word control is `42` with held twos. The throwing hand has no release scheduled one beat before its next throw. The other hand keeps its prop. Moving the catch through the adjacent beat boundary preserves the cyclic sequence.

For a transition from held set A to B, assume each changed prop changes exactly once. Releasing first passes through the intersection, catching first through the union. The Lean results `splitReleaseFirst` and `splitCaptureFirst` prove that the intermediate set differs from both endpoints exactly when both a release and a catch occur.

## A testable boundary rule

For a valid vanilla word of length p with heights in {0,2,3,4,5}, count twos as holds and omit zeros. Look for an i with height h > 2 such that the height at (i+h-1) mod p is also greater than 2. At D = 1 the catch from i and a release at the second slot coincide. Predict that precisely these words change cyclic contact order between D = 0.5, 1 and 1.5.

The [short run](external/order-short.json) found 74 changes in 108 words of lengths 1 through 4. The rule was then checked on [418 further words](external/order-long.json) of lengths 5 and 6. It predicted all 304 changes and 114 unchanged words there. Predictions matched all three pairwise comparisons. Rotations and repetitions count separately. All-zero words were excluded. The short run also found no changes between 0.25 and 0.75 or between 1.25 and 1.5.

The general proposition `Questions.contactBoundary` concerns transition counts over a fixed labelled period. It asks whether the counts on the two sides agree and the count at 1 drops exactly when there is a simultaneous catch and release of distinct props. The [arc argument](../../studies/README.md#how-many-changes-disappear-at-a-beat) gives the exact difference in writing. [Packets.loss](../../studies/checks/Reductions.lean) proves the flag count. Deriving it from the fitted labelled periods remains open. Equality of counts by itself would not imply equality of contact order.

## Reproduce the comparison

Follow the [external setup](external/README.md#reproduce) through compilation. From the Lean directory run

```sh
node check_contact_order.mjs "$work"
node check_contact_order.mjs "$work" --longer
```

[The runner](../check_contact_order.mjs) compares the local solo court with Juggling Lab v1.6.6-java. Each engine supplies labelled rows and quarter-beat midpoint observations. Lean checks the rows, word and contact bits on an eight-tick clock. The comparison then sorts whole prop histories under each cyclic shift, so relabelling cannot vary from one instant to the next.

A separate local control moved both hands and changed gravity. At least one prop coordinate changed at every sampled instant. All contact flags stayed fixed. Contact in this model comes from scheduling. A collision-based detector could change contact times as the paths move. The results leave geometry-dependent detection, unequal dwell by prop, missed sub-tick events, height one timing corrections and other simulator versions untested.
