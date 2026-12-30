# How much of a tour survives a missing catch?

The [experiment](../../../../20261221163750_the_mathematics_of_juggling/experiments/when_a_catch_goes_missing/en.html) uses the [same records and fixed start](reconstruction.md). One position is a catch, two changes of contact apart. Names can change by a single global permutation. No shifts of the observation clock, time reversal of the observations, or insertions or deletions are allowed. The catalogue itself contains both directions and all starts, with duplicate partitions removed.

## Distinguishing observations

Assign the watched names injectively to blocks of each rival partition. For each such assignment form the set D of slots whose symbols differ from the target. An unwatched catch has the symbol dot. An unknown slot allows every symbol. A record is compatible if some assignment has D contained in the unknown slots. Count each record once. Relabellings of the target represent the same recovered partition, even if the labels of its blocks are uncertain.

A set of visible slots identifies the target exactly when it intersects every D. The shortest prefix ends at the largest first difference, counting from one. An empty D prevents identification. The smallest number of adversarial erasures that can admit a rival is the minimum size of D. [Reconstruction.erase_iff](../Juggling/Reconstruction.lean) proves the budget equivalence for a fixed pair of streams. The choice of competitors, computation of minima and numbers below are separate finite calculations.

If the log contains only trusted positive sightings and no negative information, use D intersected with the target's positive positions. This works even when the competitor catches a marked ball a different number of times. For one ball with equal counts on both sides, the positive distance is exactly half the full distance. Spurious sightings, wrong names and a lost clock require different observation rules.

### Nine balls, the 36 rotationally symmetric records only

| Watched | Exact prefix | Minimum erased slots | Minimum lost positives | Prefix using positives only |
|---|---:|---:|---:|---:|
| 1 | 22 | 16 | 8 | 40 |
| 2 | 19 | 16 | 8 | 19 |
| 3 | 27 | 16 | 8 | 37 |
| 4 | 24 | 16 | 8 | 24 |
| 5 | 42 | 16 | 8 | 42 |
| 6 | 27 | 16 | 8 | 27 |
| 7 | 22 | 16 | 8 | 45 |
| 8 or 9 alone | never | 0 | 0 | never |
| 1 and 2 | 12 | 27 | 16 | 12 |
| 1 and 3 | 19 | 30 | 16 | 30 |
| 8 and 9 | 14 | 24 | 12 | 28 |

For ball 1, all 91 positive pairs fail. Exactly 197 of 364 positive triples identify the partition, including positions 1, 32, 40. An example of a minimum erasure set on the complete clock is 8, 25, 39, 40, 57, 69, 70, 76, 77, 82, 83, 89, 90, 102, 119, 120. It leaves two partitions. This is a worst case over missing positions, with the displayed target fixed.

## Nine balls without symmetry

At deadline nine in a 252-step optimum every four-set and every five-set occurs exactly once as a window of catches. Each label occurs 14 times with cyclic gaps of at least six. A marked pair must occur together in exactly C(7,2) = 21 four-windows and C(7,3) = 35 five-windows. Two occurrences separated by cyclic distance d contribute max(0,4-d) and max(0,5-d). The second contribution exceeds the first by one exactly when d is at most four.

Fix all appearances of 1. Count possible schedules for one more label using the preceding necessary conditions. Choose its first position i on a zero-based clock and require the last position to be at most min(125,i+120). For each remaining candidate slot, skip it or take it if free and advance six slots. Subtract its contributions summed over the fourteen marked positions from the quotas 21 and 35-21. Require exactly fourteen placements and both quotas exhausted. Each schedule has a unique first position and a unique sequence of choices. The result is 71,109,406,270 schedules. A count of completions of all seven remaining labels is still missing. This calculation neither proves nor refutes uniqueness for ball 1.

A different finite calculation takes a prefix of a pair of schedules. Enumerate tails over dot and the two names, imposing the counts, cyclic gaps and pair quotas above. If the only possible projection is the reference pair, the [earlier exhaustive pair exclusion](reconstruction.md) applies. In particular 120 slots suffice for 1 and 2 or 1 and 3. For 3 and 4, 111 suffice. In the last fifteen slots the only remaining catches of 3 are 113, 119, 125 and those of 4 are 117, 123. Starting with one fewer observed slot admits another projection in the relaxed calculation. Extending it to a whole tour is a separate question. These lengths are sufficient, with no global minimality claim. Any single known hole in the full pair is repairable by the counts alone.

If the start can move, [testing all 126 cuts](check_observations.mjs) gives 107 consecutive catches for labels 3 and 4 starting at zero-based position four. This is the least sufficient length for the pair quota test over those cuts. The original origin still needs 111 for that test. The omitted four leading observations contained neither marked name. The counts and separation constraints force their values jointly with the suffix.

## An even number of balls

In the [one-change covering model](coverings.md), choose n = 2r and permit either r-1 and r held balls or r and r+1. Let k be the larger number of missing balls. After a release there are k absences, so the first k catches require 2k-1 steps. At that deadline the missing sets are the successive windows of k and k-1 catches. Every k-window has distinct names. Conversely these windows generate a closed walk by catching the first name and releasing the next incoming name of the sliding window.

Both choices require every missing r-set. Of the M = C(n,r) sets, M/2 contain a specified label. Each catch of that label contributes r such windows counting repetitions. Hence at least ceil(M/n) occurrences of each name, or n times that many catches, are required. The period is twice the catch count. Unequal layer sizes force some repeated sets.

| Balls | Held | Wait | Period | Circular catch word |
|---|---|---:|---:|---|
| 4 | 1 or 2 | 5 | 16 | 12314234 |
| 4 | 2 or 3 | 3 | 16 | 12132434 |
| 6 | 2 or 3 | 7 | 48 | 123412354621543625461356 |
| 6 | 3 or 4 | 5 | 48 | 123124315236145264356456 |
| 8 | 4 or 5 | 7 | 144 | 427365843162758316578632416734157843217482513782647532814652178643526815 |
| 8 | 3 or 4 | 9 | 156 | 517623145678325164327184672851634528617354218365217458371462384725318462573648 |

The first eight-label word attains the lower bound. The second gives an upper bound. [The checker](check_observations.mjs) reconstructs the held sets, including the seam, tests single changes, checks both layers and measures the maximum wait. A local search varying the circular order supplied the words. The positive certificates are independent of its stopping rule. No physical hand capacity or siteswap realization is imposed.

At 72 catches each label occurs nine times, contributing 36 four-windows against 35 required. The two extra four-sets must be complements. The first example repeats 1234 and 5678. At 73 or 74 catches some label would occur at least ten times. This needs five extra four-sets, more than the three or four available. Thus the remaining candidates for the second minimum in changes are 144, 150, 152, 154 and 156.

Every 72-catch solution has trivial symmetry even allowing global renaming. A nontrivial shift subgroup would have a shift of prime order two or three. It induces a permutation whose order divides that prime, since every label occurs. An involution preserves at least six four-sets and an order-three permutation preserves at least four, by counting unions of cycles. Each invariant set must recur under the shift, contradicting the two extras. A reflection induces a permutation squaring to the identity and fixes at most two window starts. At least four other invariant sets would still need repeated visits.

### Complete searches at four and six balls

[The enumerator](../../../../20261221163750_the_mathematics_of_juggling/experiments/when_a_catch_goes_missing/even.mjs) fixes the clock origin, introduces labels in order of first appearance and retains both time directions. Each label occurs exactly as many times as its lower bound because the four examples attain it. Reject a repeat within a k-window. Append the first k-1 letters for closure. Each window size j has exactly m windows in a word of length m. A full cover uses precisely m-C(n,j) repeated visits. Reject a branch as soon as it has spent more than this allowance. These tests are necessary, and completing a word under both allowances forces coverage of both layers.

Each row starts with the word displayed above for that choice of layers. The columns count records with the same full schedules of the indicated names, up to renaming.

| Balls | Held | All records | Watch 1 | Watch 1,2 | Watch 1,2,3 |
|---|---|---:|---:|---:|---:|
| 4 | 1 or 2 | 6 | 2 | 1 | 1 |
| 4 | 2 or 3 | 22 | 3 | 1 | 1 |
| 6 | 2 or 3 | 8,184 | 64 | 7 | 1 |
| 6 | 3 or 4 | 598,680 | 851 | 3 | 1 |

The columns concern the displayed examples. They do not establish that every triple identifies every six-ball tour. Only the four-ball cases run interactively.

## Routes, recordings and drops

Keep each simultaneous group of arrivals as one observation. Retain the multiset of ball and hand pairs, including repeated hand assignments. Include empty beats and separate releases from arrivals. A held action can supply a release without a new airborne arrival. The same disagreement-set proof works for any alphabet, including these groups, on a common discrete clock.

[Grouped checks](check_groups.mjs) use [Juggling Lab notation](https://jugglinglab.org/html/ssnotation.html) with the [existing probe](external/README.md), half-beat dwell, zero squeeze, and four sample midpoints per beat. Lean checks the supplied labelled routes, prop count and sampled held bits. Written height replay is checked for the four decimal inputs only. The other strings are parsed by Juggling Lab. This is a finite comparison, without a theorem about continuous geometry or a Lean parser for mixed notation.

The ten inputs are `3`, `423`, `4`, `531`, `[33]`, `[43]23`, `(4,4)`, `(4x,4x)`, `(4,2)(2x,[44x])` and `41x(4x,3)`. All 312 sampled instants agree. The third ball follows the same route in the first two. Across eight shared beats the two four-ball synchronous inputs have identical labelled arrival groups after removing hands, yet differ with hands retained. In the mixed input beat 2 has two outgoing actions and only one arrival from flight.

Synthetic drop control on `3`, zero-based beats. Remove the release of ball 0 at beat 3 from the repeating route. Lean rejects this broken cycle. Separately compare the normal arrival log with beat 3 masked to a log with that ball absent from beat 3 onward. They agree through beat 5 and differ at beat 6, assuming all other planned arrivals continue unchanged. A genuine drop needs an exit state and a later pickup or a restart. No observed drop is inferred from this control.

## What does the distance test measure?

[Benjamin Outram](https://www.benjaminoutram.com/writing/juggling-motion-tracking-data-free-download/) reports tracking three balls and the hands with OptiTrack at Keio University. His examples show later uses of these data in VR animation and the game Neutrino. He describes the [JuggleMoves archive](https://drive.google.com/open?id=10-5kDrxRym_StZwU9QU7aJCRTq8MdDt4) as segments for assembling animations. He calls cL a left cascade segment spanning one sixth of a cycle. The page does not specify which processing steps produced each clip.

The two 30-frame files `cL.csv` and `cR.csv` illustrate why the clips cannot be treated as independent performances. Match ball numbers, swap the hand labels and compare corresponding rows. All 150 matched points have equal y and z coordinates. The two x coordinates sum to 0.032 within 0.00000001 in file units. This reflection about x = 0.016 does not establish which file came first.

The [measurement script](proximity.py) checks the archive digest, reads hand labels by header, and chooses the nearer hand for each ball, left on ties. A pair is active strictly below the threshold in file units. The first frame initializes the active pairs. Each subsequent frame contributes the unordered group of new pairs if nonempty. Compare ordered lists of groups, ignoring frame indices. Re-entry and hand changes can create multiple events. A larger radius can merge visits or make an entry precede the first frame.

Numbering frames from 1, the initial distance from ball 1 to the left hand in `cL.csv` is about 0.14589. At radius 0.11 the only entry is 1L at frame 28. At 0.14 the entries are 3R at frame 13 and 1L at frame 14. At 0.17 the first frame already includes 1L and only 3R enters, at frame 9. These frame numbers describe threshold crossings in a clip. They cannot establish the timing of physical catches or a drop.

Across 68 CSV files and 7,847 frames, radii 0.11, 0.14 and 0.17 give 387, 547 and 398 individual entries respectively. In 64 files all three lists differ. In the other four exactly two agree. These are raw proximity estimates. The [trajectory audit](../../studies/forecast.md) found 140 frames with all coordinates zero. Counting entries only inside uninterrupted nonzero segments gives 254, 412 and 270 respectively. The raw hand imbalance changes direction when the tie convention changes. Keep the two counts separate. The coordinate files contain no reference contact labels. A useful next test would compare against synchronized manual annotations, reporting timing errors and missed or extra events separately from physical drops.

## Reproduce

From the Lean directory, use the compiled external checkout described in [the probe instructions](external/README.md) and a local copy of the archive.

```sh
lake build
lake env lean Checks.lean
node --test ../../../shared/holding/tests/observations.test.mjs
node validation/check_observations.mjs
node validation/check_even.mjs
node validation/check_groups.mjs "$JUGGLING_LAB_ROOT"
python3 validation/proximity.py "$JUGGLE_MOVES_ZIP"
```
