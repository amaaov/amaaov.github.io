# A nine-label optimum and a seven-label census

Use the [covering model and catch-word correspondence](coverings.md). Each step toggles one contact. A catch word records identities, with positions read cyclically. The deadline bounds how long a label can be absent, including across the join. This is a combinatorial model with no hand assignment, trajectory or throw height.

## A short certificate for nine

Write the following block seven times. Between successive blocks add one to each label from 1 to 7, wrapping 7 to 1. Leave 8 and 9 unchanged.

```text
125643815942675948
```

All 126 windows of length five have distinct entries and give different sets. Their four-letter suffixes also give 126 different sets. To check this by hand, it suffices to classify the 18 windows of each size starting in the first block up to simultaneous cyclic renaming of 1 through 7. Remember the first four digits of the following block, 2367, at the right edge. Each orbit has seven members. A fixed set would have to contain all seven moving labels or none, impossible at either size with only two fixed labels. Thus 18 different representatives suffice on each layer.

Take the complement of each five-set to get the held labels before the catch. Add the first digit of the window for the held set after the catch. This gives 252 states with one change between neighbors and a maximum wait of nine. [Nine.rapidCover and Nine.optimum](../Juggling/Certificates.lean) check the mask sequence in Lean and prove minimality for every deadline at least nine. The proof counts 252 distinct allowed states and injects their required visits into the length budget of any covering walk. For smaller deadlines use [coverageDeadline](../Juggling/Questions.lean). Neither the particular block construction nor the census below is required for the lower bound.

## How much symmetry is possible?

[Merino, Mička and Mütze](https://arxiv.org/abs/2007.07164) establish cyclic shifts of the transition labels in the middle levels problem. Their statement has no bound on absence. Here a bound of nine forces the order of the next five catches. The two symmetry searches impose that extra constraint.

[The search](symmetry.mjs) tries two rules. Move all nine labels in a single cycle after 14 catches, or move seven in a cycle after 18 catches with two fixed. In the first case every four- and five-set has orbit size nine because a shorter orbit would require a union of triples. In the second case the orbit size is seven as above. Every moving label occurs, so rotate to a moving label and name it 1. Search every continuation avoiding the previous four labels. For each completed window, mark the orbit of its five-set and that of its four-letter suffix. Reject any second mark on the same orbit. Append four shifted initial letters to test the seam. The other seams follow by relabelling. One mark per orbit is necessary and sufficient for exact coverage.

The first rule gives zero blocks. The second gives 56 starting with 1. To compare words, rename in first-occurrence order for each cyclic start and take the lexicographically least form. The 56 give two classes with 28 blocks each, exchanged by reading the word backwards. These counts do not classify arbitrary nine-label optima.

There is a useful restriction on the remaining cases. Consider the group of shifts of the 126 catch positions that can be realized by renaming the labels. It is cyclic and its action on labels is faithful since every four-set occurs once. No nonidentity element can preserve any four-set, even setwise, since that window would recur elsewhere. Its order divides 126.

- An element of order two always preserves some four-set, using two swapped pairs, or four fixed points if fewer than two pairs move.
- Order nine would require a nine-cycle, excluded by the first search. Order seven requires a seven-cycle, covered by the second search. In either case take the positive shift by the block length as generator of that subgroup and name the moving labels in its cyclic order.
- Order 21 would require disjoint cycles of lengths seven and three or a cycle of length 21, too many labels. An element of order three cannot have a fixed point since that point together with a moved triple would give an invariant four-set.

The last possible nontrivial symmetry would therefore be a shift by 42 catches acting by three disjoint triples. The finite check below excludes it. Consequently the two tours above are the only rotationally symmetric optima up to relabelling and choice of start. They are reverses of each other. Whether any other optimum exists remains open here.

## Three rotating triples

Write the permutation as (123)(456)(789) by naming the labels along its cycles. Every four- or five-set has three distinct images, because an invariant set would be a union of triples. Identify the three images to obtain 42 vertices of each size. Two vertices are neighbors if some representatives differ by adding one label. An exact tour under the proposed symmetry must pass once through each of the 84 vertices in this quotient. Every catch contributes one four-set and one five-set.

[The anchored search](nine_orbits.mjs) starts with the four-set 1234, which must occur somewhere. The order of these four letters is free. Rotating the names within 123 and within 789 lets the first appearances from these triples be 1 and 7 respectively. This leaves eight initial orders. We keep both directions. The next letter must be outside the previous four. Mark the orbit of the resulting five-set and that of the new four-letter suffix. No orbit can recur except for the initial four-set at closure.

A partial path must leave at least two distinct neighbors available for each untouched vertex, one predecessor and one successor. Remove only the interior vertices of the path from the available graph. In particular retain the starting vertex as a possible neighbor until the path closes. Count neighbors once even when several edges lead to the same orbit. This is a necessary condition, so this pruning cannot remove a solution.

After 42 positions append the first four letters with the specified permutation applied. This checks every crossing window and returns to the starting orbit. All later seams are images of this one. The search visited 1,366,912,158 recursion nodes, including 30 prefixes of length 42 after pruning. Zero closed. The prefix count depends on normalization and pruning. It does not count tours. As a positive control the same algorithm with the seven-cycle recovers both known classes.

For example, the candidate below has different four-sets and different five-sets within its first row. The next row begins with 2. At one-based position 39 the five letters 63812 give the same set as 32681 at position 30.

```text
124356724158376158943712658973268174956381
```

## How different would an asymmetric solution have to be?

In the seven-row construction, keep the complete catch schedules of any three individual labels. Erase every other entry and fill all 84 blanks with the remaining six names, with no symmetry assumption. There is exactly one completion up to renaming those six. This result is local to the given schedules. It makes no claim about arbitrary triples of schedules.

[The completion search](nine_schedules.mjs) introduces the free names in first-appearance order. Every label must occur exactly 14 times since it belongs to 70 five-sets and each occurrence contributes to five windows. A branch ends if a frequency exceeds 14, a window repeats a label, or either set size repeats a set. Append the first four letters to test closure. Since there are 126 windows of each size, distinctness gives complete coverage. Any valid completion can be renamed to one of the tested words.

Advancing one row in the reference word cycles the labels 1 through 7 and fixes 8 and 9. Each three-label choice has seven distinct images, so there are 12 representative choices among 84. [The checker](check_schedules.mjs) verifies that all 84 are accounted for. It visits 4,400,683,637 nodes and finds one normalized completion per representative. It checks each against the reference and reconstructs its full 252-state walk. Thus in any alignment with the known word, a genuinely new optimum must change the catch schedules of at least seven of the nine balls. The same holds for the reversed word by reversing both tours. The [two-schedule searches](reconstruction.md) establish uniqueness for 14 of the 36 pairs, without assuming symmetry.

These exclusions are finite computations outside Lean. The feasibility and period minimum have independent Lean proofs.

## Why 92 starts give fourteen seven-label tours

At 40 catches the five excess windows of size four contain each label exactly four times its frequency above five, by the [incidence count](coverings.md). No frequency exceeds six, so five labels occur six times and two occur five times. Each excess quartet lies inside the five frequent labels and omits exactly one. Each frequent label is omitted once. Therefore every quartet of frequent labels occurs twice and every other quartet once. The five excess triples also lie inside the frequent labels, with each frequent label appearing three times. No triple can occur more than three times overall. Three excess copies would exhaust all three of its labels, leaving only two labels for the last two triples.

Rotate to any repeated quartet, name it 1234, assign 5 to the remaining frequent label, then name 6 and 7 in first-appearance order. The search counts the first quartet and its suffix 234 immediately, limits label frequencies, caps each quartet as above, and permits at most five duplicate triples, respecting their support and multiplicity. After appending the first three digits, 40 quartet slots fill the total capacity of 40. At least 35 distinct triples have occurred, so the cover is complete.

There are 92 distinct anchored words. Comparing all rotations after first-occurrence renaming gives eight classes with ten anchored words apiece and six with two apiece. The latter have eight distinct normalized rotations instead of forty. Reversal exchanges the classes in seven pairs. Reversing the circular catch word preserves both window inventories. The counts concern words, with no choice of physical hand or clock.

## Reproduce

From the Lean directory run

```sh
lake build
node validation/check_nine.mjs
node validation/check_schedules.mjs
node --test validation/coverings.test.mjs validation/symmetry.test.mjs
node --input-type=module -e 'import {optimalSeven,symmetricNine} from "./validation/symmetry.mjs"; console.log(JSON.stringify([optimalSeven(),symmetricNine(7),symmetricNine(9)],null,2))'
```

The tests also reconstruct complete held-set walks and check every join and absence independently of the orbit pruning.
