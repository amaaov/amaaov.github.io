# Recovering a siteswap from two rows of events

[Interactive edition](../../../../20261221163750_the_mathematics_of_juggling/experiments/ten_beats_to_name_a_pattern/en.html). All clocks here have an origin. Leading zeros, rotations and powers of shorter words remain in the six-digit catalogue. Completely identical strings count once. The observer may rename the balls once for a whole recording. Within a beat, arrival and release are separate channels. A column costs one error even when both channels are wrong. A gap has a known index. A silent beat is an observation.

## Conditions for equal observations

For a fixed clock and sensor replace each column by its observed channels. Read arrivals before releases. Number the ball names by first appearance on this projection. Two observations coincide up to a single renaming exactly when the resulting strings agree. A renaming preserves first occurrences. Conversely matching first occurrences define a bijection on visible names, which extends to the equally many invisible names. Missing positions must be removed before the naming step. For noisy data, [the decoder](../../../../20261221163750_the_mathematics_of_juggling/experiments/ten_beats_to_name_a_pattern/recovery.mjs) minimizes disagreements over all six renamings instead. Keep each word attaining the minimum once.

Choose all vanilla six-digit words with heights 0 through 6, sum 18 and distinct landing residues. This gives 883 rooted words. Zero is idle and two is a same-hand hold. For a flight of height h released at beat i record its arrival in the top row at i+h. Its physical catch under the half-beat dwell convention is half a beat earlier. The bottom row is the release. Holds have neither event. The labelled periods in the internal calculation divide 36 beats.

| Channels over 36 beats | Classes | Singleton classes | Largest class |
|---|---:|---:|---:|
| Arrival times | 51 | 3 | 75 |
| Arrival and release times | 192 | 69 | 75 |
| Labelled arrivals | 475 | 211 | 4 |
| Both labelled channels | 883 | 883 | 1 |

For instance 023463, 063063, 423423 and 463023 have the same labelled arrivals up to renaming. With both labelled channels, 003555 and 003564 have the same first nine columns and distinct tenth columns. Through nine beats there are 869 classes. The two middle rows measure different information and need not refine each other.

## A general sufficient prefix

Take known written period p at least two, maximum permitted height H at least two, a known number of balls and at least one flight. Assume vanilla siteswap, periodic routing with the same hold rule and exact labelled observations of both channels. Then p+H-2 consecutive columns determine the rooted word. This is a mathematical argument independent of the enumeration.

1. For a release, the next strictly later arrival of that ball is its landing. Every flight starting at a position from 0 to p-3 lands by p+H-3. For position p-2 an unseen landing forces height H. Only the last position p-1 can still have two possible flight heights, H-1 and H.
2. The release channel tells which slots contain flights. The other slots can only be zero or two. Any change in their total is even. The total of all heights is the known ball count times p. Thus the two consecutive possible heights of the final flight cannot both work.
3. To locate the holds let A and R be the arrival and release indicators and U the indicator of a held two. With subscripts modulo p, every occupied slot has exactly one predecessor. Consequently A(i)+U(i-2) = R(i)+U(i). Two solutions for U differ by a constant on each cycle of addition by two. A release pins U to zero there. For odd p this fixes the only cycle, and for even p at most one cycle remains free. The known sum of the heights fixes the remaining number of holds, hence that constant as well.

The exclusion of flightless patterns matters. The words 02 and 20 both describe one stationary ball with empty flight logs. The argument does not assume the written period is primitive. It does assume the arrival can be assigned to its scheduled beat.

For p = H at least five the bound is sharp already with three balls. Prepend p-4 zeros to each of the blocks (3,p-1,p-1,p-1) and (3,p-1,p,p-2), using integers for heights. The four active positions land on the same four positions modulo p and each sum is 3p. In the first active block the identities are A,B,C,A in both words. The next block begins with B in both and then C versus A. The first difference is at index 2p-3. Thus 2p-2 columns are necessary for this pair.

## Eight predetermined queries, no adaptivity

The single set of zero-based positions 0,1,2,4,5,6,8,9 separates all 883 words. This is stronger than choosing different positions for each known target.

For the converse, 000666 and 001566 agree everywhere outside positions congruent to 2 modulo 6 under a fixed matching of names. Their rotations show that a successful set must meet each residue class modulo 6. Repetitions modulo 36 add nothing, so any shorter successful set could be enlarged to seven distinct positions in one common period. A seven-set must meet one class twice and each other class once. Shift one position in the doubled class to zero. This preserves separation because shifting the clock permutes the rooted words. There are five choices for its partner and six for each other class. [The checker](check_recovery.mjs) rules out all 38,880 normalized choices, some equivalent to one another.

For comparison, [the nine-ball search](check_observations.mjs) asks a different question about a specified target in 36 symmetric records. A query returns whether ball 1 was caught at a chosen slot. All pairs fail. Combining the sets of excluded rivals for every choice of three slots gives 350 distinguishing triples, 197 with three positives and 153 with two. Equivalently, the union of the exclusions must cover all rivals, including their possible assignments of the marked name.

## Errors and gaps

Let d be the minimum Hamming distance between readings of distinct words, minimized over a fixed relative permutation of ball names. For an error budget e and a known-position erasure budget s, universal recovery holds exactly when 2e+s < d. This is the [standard error and erasure bound](https://pages.jh.edu/bcooper8/sigma_files/6-451-spring-2005/contents/lecture-notes/chap6.pdf#page=14). At each disagreement the received column must be erased or disagree with at least one candidate. Adding these inequalities gives the sufficient condition, proved for arbitrary symbols by [Reconstruction.corrects](../Juggling/Reconstruction.lean). Conversely erase up to s disagreements of a closest pair and split the remaining disagreements between their readings, at most e on each side. The two possibilities then explain the same record.

For the 883 words and both channels, the minimum distance is zero through nine beats. For every length L at least ten, it is floor(L/6).

- The exhaustive comparison gives minimum distances 1, 2 and 3 at lengths 10, 12 and 18. The first also covers length 11 by monotonicity.
- Any integer q at least two is a sum of twos and threes. Split 6q beats into blocks of 12 and 18 accordingly. At the start of each block the shifted words are still distinct members of the catalogue, and one fixed renaming cannot improve on the local minimum. The sum is at least q. Extra beats cannot reduce the distance. [Reconstruction.window_bound](../Juggling/Reconstruction.lean) proves this extension for arbitrary streams conditional on the three local bounds at every start.
- Rotate 000666 and 001566 so their one differing column per six beats occurs at indices 5,11,17 and so on. This gives the matching upper bound at every length.

Therefore ten consecutive beats suffice without errors, and for positive total budget the exact required length is 6(2e+s+1). For 36 beats the smallest distance is six. In the unrotated pair changing beats 2,8,14 from silence to AA gives a tie at three errors. The distance law is for this catalogue. It does not cover clock slips, unmarked deletions, multiplex columns or uncertain physical timestamps.

## Marked interruption

Let P and Q be the compatible sets for the clean segments ending before a marked break and starting after a marked restart. With independent names, phases, separate error budgets and no transition constraints, the possible pairs form P times Q. Their number is the product of the counts. Given a compatible pair, [Reconstruction.split_iff](../Juggling/Reconstruction.lean) proves uniqueness exactly when each factor is unique. The default example gives 4, 2 and 1 pairs as the two windows grow from nine to ten. The display reports nearest matches separately. It cannot infer an unobserved pickup, identify a physical ball across the break or discover the break itself. Enforcing continuity or sharing an error budget would couple the sides.

## If the cut is missing

Test each of the 19 interior cuts of a 20-column splice, requiring an exact fit on both nonempty sides. In the initial example of ten beats of 003555 and ten of 003564, only the cut at 10 works. With 333333 and 531531, cuts at 9 and 10 both work, each with a unique word on each side. The two interpretations of the second word differ in phase. With the ball names in the experiment, the final cascade column is AA, which is also the first column of 153153. The latter stream shifted by one beat agrees with 531531 on the whole common period. Extending the same patterns indefinitely outward preserves the ambiguity. These are synthetic splices with the transition removed. The [test](../../../../shared/holding/tests/recovery.test.mjs) searches all cuts and verifies the periodic identity.

## Reproduction

Run in the Lean directory with [the existing Juggling Lab probe](external/README.md) compiled. Omitting the external directory runs only the internal enumeration.

```sh
lake build
lake env lean Checks.lean
node --test ../../../shared/holding/tests/recovery.test.mjs
node validation/check_observations.mjs
node validation/check_recovery.mjs "$JUGGLING_LAB_ROOT"
```

The comparison checks the scheduled heights and hold flags against the inputs, the canonical 36-column labelled recordings against Juggling Lab routes and the route replay, count and sampled held bits against Lean. All 883 cases and 37,512 sampled instants agreed under the existing probe settings. These are finite calculations. The prefix proof, finite lower bounds, distance sharpness and independent Juggling Lab results are separate from the Lean theorems.
