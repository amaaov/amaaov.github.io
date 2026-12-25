# Reconstructing a tour from visible catches

A schedule is the set of catch positions of one label over one full period. Positions have a fixed origin and time runs forward. Distinct labels have disjoint nonempty schedules. The collection of all schedules partitions the positions. It is the record of a tour up to global relabelling. An observation keeps the complete schedules of selected labels, including all the positions where each was absent from the catch list. Physical timing, hand assignments and throw heights are outside this model.

At the tight deadline every absence lasts exactly as many contact steps as there are labels. A catch therefore locates the preceding release of that ball as well. This is why the catch record recovers the binary contacts in the [covering model](coverings.md), once the catch phase is fixed. With slack in the deadline this inference needs a separate argument.

## A sharp guarantee

For two distinct records let their overlap be the number of schedules in their intersection. In a finite family of at least two records, let m be the largest overlap. Observing any m+1 complete schedules identifies the record. Otherwise a second record would contain those same m+1 schedules. The bound is sharp because a pair attaining m cannot be distinguished by those m schedules. This counts observed balls, not the number of individual events one needs to watch.

[Reconstruction.identifies_iff](../Juggling/Reconstruction.lean) proves the equivalent statement for any k. Every observation of k schedules identifies the record if and only if each distinct pair shares fewer than k schedules. The theorem is about records supplied as input. The counts and search exclusions below are separate computations.

A different question asks whether a well-chosen observation can identify one specified target. Select schedules of the target so that for every competing record at least one selected schedule is missing from it. This is both necessary and sufficient. The smallest such selection is a hitting set for the differences between the target and its competitors.

## Counting records with a fixed start

[The experiment](../../../../20261221163750_the_mathematics_of_juggling/experiments/how_many_balls_must_you_watch/reconstruction.mjs) takes [the classified tours](symmetry.md), includes both directions and all cyclic starts, then names balls by first appearance. This enumerates distinct partitions with a fixed clock origin. For each unordered pair of different partitions count the shared blocks.

| Labels and family | Records | Overlap 0 | Overlap 1 | Overlap 2 | Overlap 3 | Any selection of this many suffices |
|---|---:|---:|---:|---:|---:|---:|
| 5, all optima at deadline 5 | 13 | 52 | 26 | 0 | 0 | 2 |
| 7, all optima at deadline 7 | 368 | 66,880 | 368 | 200 | 80 | 4 |
| 9, rotationally symmetric optima at deadline 9 | 36 | 594 | 36 | 0 | 0 | 2 |

The nine-label counter uses the seven-row construction starting with 125643815942675948. Watching ball 8 alone admits the reflected catch record obtained by sending position i to 5-i modulo 126, in zero-based positions. Its catches are at residues 6 and 17 modulo 18. Reflection interchanges them. Ball 9 has residues 9 and 15 and is preserved instead by 6-i. The two reflections disagree. Both are genuine alternatives because reversal gives the other class. Thus one arbitrary ball cannot guarantee reconstruction, even in the full problem. For balls 1 through 7 uniqueness is established only within the symmetric family.

## Two visible schedules, no symmetry restriction

Take the same nine-ball reference and fix the entire schedules of 1 and 2, or of 1 and 3. No block shift or other symmetry is imposed on the completion. Each pair leaves 98 unassigned positions and seven free names.

Choose any one free name X. Every admissible set occurs once at each window size. Count windows containing X according to whether they also contain just the first marked ball, just the second, or both.

| Window size | First only | Second only | Both |
|---|---:|---:|---:|
| 4 | 15 | 15 | 6 |
| 5 | 20 | 20 | 15 |

For instance, with both marked balls present one must choose one or two of the remaining six. With just the first present one chooses two or three of those six. There are also exactly 14 occurrences of X since 70 five-sets contain it and each occurrence accounts for five of them. Two occurrences are separated by at least six catches. A smaller gap either repeats a label within a five-window or repeats the entire five-set in consecutive windows.

[The suffix calculation](pair_counts.hpp) assigns each possible position the vector of its contributions to the seven counts. For a suffix starting at i the feasible sums are the union of the sums for i+1 and, if i is free, the cost of i plus the sums for i+6. Nonnegative costs allow discarding any sum above any quota. Each sum retains its latest feasible first occurrence. Positions 0 through 4 give five possible first-position cases for each label, with last occurrence at most first+120. Otherwise the first occurrence is at least 5 and the last is at most 125. This handles wraparound. Empty remaining demand is a completed schedule.

[The search](pair_search.cpp) fills positions chronologically. It introduces free names in first-appearance order. Every valid renaming class has such a representative. Each placement must leave its label a feasible suffix and cannot pass any other label's last opportunity. Ignoring competition between labels in the suffix test can retain extra branches, but never excludes a feasible word. Both window sizes are checked for repeated sets, and the first four letters are appended to test closure. The initial 19 positions partition the search into disjoint jobs. The C++17 program uses only the standard library and compiler bit operations. The two starting offsets and directions are search choices, applied to the reference and the observation together.

Both searches yield just the reference up to naming the hidden balls. A shift by 18 catches increments labels 1 through 7 cyclically while leaving 8 and 9 fixed. This bijection transfers the result to all seven pairs at cyclic distance one and all seven at distance two among labels 1 through 7. The [checker](check_pair.mjs) independently compares the returned word to the rotated or reflected reference and verifies its 252 states and deadline. Existence of an asymmetric competitor for any of the other 22 pairs remains open here. The earlier [three-schedule result](symmetry.md) covers every triple in this reference.

## Adding a short fully visible interval

The checker accepts an optional count of initial catches with all identities visible. Name the hidden labels by first appearance. In the following runs the program checked all remaining branches, retaining the two full schedules throughout. Offsets are zero-based in the reference above, followed by the direction of observation.

| Pair | Offset | Direction | Fully visible catches | Completions modulo renaming |
|---|---:|---:|---:|---:|
| 14 | 37 | +1 | 15 | 1 |
| 18 | 89 | -1 | 15 | 1 |
| 19 | 99 | -1 | 19 | 1 |
| 89 | 107 | -1 | 19 | 1 |

The shift by 18 carries these extra observations with it. Thus all 22 outstanding pairs suffice **with** the indicated extra interval. The corresponding two-schedule searches remain open. The length 19 is the program's job boundary. No minimality is implied.

## Reproduce

From the Lean directory use the following commands. The two pair searches use six worker threads and may take several minutes each.

```sh
lake build
node --test ../../../shared/holding/tests/reconstruction.test.mjs
c++ -std=c++17 -O3 -pthread validation/pair_search.cpp -o /tmp/holding-pairs
node validation/check_pair.mjs /tmp/holding-pairs 13
node validation/check_pair.mjs /tmp/holding-pairs 12
for pair in 14 18
do
  node validation/check_pair.mjs /tmp/holding-pairs "$pair" 15
done
for pair in 19 89
do
  node validation/check_pair.mjs /tmp/holding-pairs "$pair" 19
done
```

The pair searches address the displayed reference and its relabellings, shifts and reversal. They do not prove that the known optima exhaust the nine-label problem.
