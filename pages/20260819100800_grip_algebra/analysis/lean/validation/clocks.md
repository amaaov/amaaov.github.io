# When do two short-throw conventions agree?

Take the valid repeating vanilla pattern 13. At a long dwell of 1.6 beats, the long throw supplying beat 2 arrives at 0.4. The fixed one arrives at 0.5. If the one leaves early to allow 0.3 beats of flight it arrives at -0.6. A different catch now follows its release. On 0413 the short catch has no such competitor, but the early release itself can meet the preceding release.

The [previous comparison](short-flights.md) found 246 disagreements at 1.6 in 312 patterns. The calculation below explains those counts and predicts what should happen with different durations. It compares ideal schedules. The existing external animator measurements cover only the earlier settings.

## Two thresholds

Use a periodic bijective landing map, integer beats, alternating hands, empty zeros and held twos. All balls follow the same labelled routes in both runs. A long throw has height above two, leaves on its beat and lands D beats before its destination. A one at j has two possible readings.

| Convention | Release | Catch |
|---|---|---|
| Fixed flight of length v | j | j+v |
| Minimum flight of length u | j-max(0,D+u-1) | j+1-D |

Assume 0 < u,v < 1 and 0 < D ≤ 2-u. Use complete exact event histories. Simultaneous events form one step. Compare the cyclic list of held sets up to a shift and one fixed permutation of ball names. Assume no additional changes from geometry or sampling.

Let B count ones at j with a long throw due at j+2. Let P count ones immediately preceded by a long throw. The [landing lemma](../Juggling/Neighbours.lean) reduces B to a one followed by a digit other than one, with a nonzero digit two places ahead. Include the join.

**The contact orders differ if and only if at least one of these conditions holds.**

- B is positive and D+v ≥ 2.
- P is positive and D+u = 2.

Thus if v is smaller than u the first threshold cannot be reached in this domain. If they are equal the two thresholds coincide. When v exceeds u there is a whole interval where the change counts agree and the orders differ whenever B is positive.

## Proof by comparing actual event times

Subtract j from all times. The early release lies in [-1,0] and precedes its own catch. Consecutive short flights stay separated under either rule. Other written releases are at least one beat away. The only possible change against a long release is a tie at -1, precisely at the P threshold.

A long catch cannot supply slot 1 because the one already occupies it. A long throw due at or before 0 arrives at or before -D, strictly before either short release. One due at 3 or later arrives strictly after 1. A long throw due at 2 arrives at 2-D, after both release times and after the early catch. Its order relative to the fixed catch changes exactly at D+v = 2. This exhausts comparisons involving a short flight. All other event pairs remain unchanged. If neither condition holds, the ordered event groups and hence the held sets agree.

To prove necessity even after permuting labels, count steps that gain two balls or lose two. The fixed model alone can gain two at once at the B threshold. The early model alone can lose two at once at the P threshold. Even equal numbers of both kinds cannot hide their opposite signs. For example, at u = v = 0.3 and D = 1.7 the two readings of 13 have the same number of changes but opposite double events.

It remains to consider strict catch inversions without ties. Each swaps two adjacent catches. The one rules out a short throw on the next beat in this case, since that throw would occupy the long destination. In the fixed order the release of the one immediately precedes the competing long catch. In the early order its own catch follows immediately. The long release is at or before -1, so it cannot gain or lose an immediate return. Other adjacent release-catch pairs are unchanged. The swaps involve disjoint pairs, giving one additional immediate return per B occurrence. For a full labelled cycle multiply by its number of written copies. This statistic is invariant under relabelling and shifting. This proves necessity.

[Lean](../Juggling/ShortFlight.lean) checks the local inequalities for arbitrary integer tick scales. The slot reduction, event-pair argument and passage to the cyclic invariant have different scopes. The last two are mathematical arguments here, not a Lean theorem about whole histories.

## Why the same counts recur

For the reference clocks v = 0.5 and u = 0.3, the [event sweep](clocks.json) gives the following partition. All rows count shortest cyclic decimal spellings containing a one.

| Length and height bounds | B only | P only | Both | Neither | Total |
|---|---:|---:|---:|---:|---:|
| 7 and 5 | 33 | 33 | 213 | 33 | 312 |
| 10 and 9 | 25,498 | 25,498 | 262,338 | 4,843 | 318,177 |

Time reversal exchanges B and P. Reversing twice restores the word. Reversal maps rotations to rotations, preserves the multiset and preserves minimal period, since a shorter repeat would reverse to a shorter repeat of the original. Thus the two single-condition columns must agree in any reversal-closed population, even within a fixed multiset. The third 33 is not forced by this symmetry. It disappears in the larger census.

At D = 1.6, adding the first and third columns gives 246 and 287,836. All these differences evade a change-count comparison. The extra immediate returns total 302 and 381,712 respectively, counting one written copy per class. At D = 1.7 the second column joins the first two affected groups, giving 279 and 313,334 differences. The earlier external counts can be recovered independently from the [short](short-timing.json) and [length-seven](short-timing-long.json) runs. At 1.6 they give 97+149 and at 1.7 they give 112+167.

## Give the hands different clocks

Allow a different long dwell D(k) at each destination k, with 1 < D(k) ≤ 2-u. Assume periodicity including hand phase. Each early short flight at j now fits in [j-1,j), and each long catch supplying j+2 falls in (j,j+1). The same proof works locally. Test the B inequality with D(j+2) and the P equality with D(j+1). Below the release boundary and away from catch ties, the immediate gain counts only those B occurrences that actually cross the threshold.

In the [alternating-hand experiment](hands.json), the two dwell values independently range from 1.1 to 1.7 in tenths. Each of the 15,288 comparisons on 312 classes was checked twice, by sorting the events and by marking every airborne tenth for every ball over a full return period. The second method compares the [cyclic signatures](signature.mjs) after removing repeated states. Here the tenth grid is exact because every event is on it.

With 1.6 on even beats and 1.4 on odd beats, 220 classes change order. Swap the clocks and 205 do. Of these classes, 179 change in both assignments, 41 only in the first, 26 only in the second and 66 in neither. Thus 67 depend on the assignment. The names of the two assignments depend on which rotation is chosen as beat zero. The count 67 is unchanged by that choice. For 13, only the dwell at the destination of the three decides the inversion. These data describe the two model clocks. They do not measure handedness in people.

## Reproduce

From the Lean directory run the following commands. Ticks are tenths in the JSON files.

```sh
lake build
node --test validation/clocks.test.mjs
node check_clocks.mjs | diff -u validation/clocks.json -
node check_hands.mjs | diff -u validation/hands.json -
```

[The uniform sweep](../check_clocks.mjs) tests all 1,215 admissible tenth-grid settings on the 312 classes and seven selected settings on the larger population. Words without ones are counted in the census and skipped in timing comparisons. [The alternating sweep](../check_hands.mjs) includes both hand phases for odd periods. The next physical test needs time intervals for catches and releases, including ambiguous ties. The exact-clock proof does not justify ordering two events whose measurement intervals overlap.
