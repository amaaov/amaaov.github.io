# Which ball comes back first?

Try `13` at 1.6 beats of dwell on the long throw. Watch the ball that makes the one. Does it return before the other ball arrives? The answer depends on how the animator makes room for that short flight. Both versions make eight changes of contact in four beats. Counting changes misses the difference.

This study extends [the earlier census](word-structure.md) to include ones. A contact state is the set of held ball labels. Compare complete cycles after collapsing adjacent identical states across the seam, allowing a cyclic shift and one fixed relabelling. Keep the direction of time. A simultaneous pair is one change. Equality of sampled traces, equality of cyclic order and equality of change counts are three different tests.

## Two clocks, one word

Use alternating hands and held twos. Each slot i of height h has destination i + h. A long throw has h > 2. At dwell D it leaves at i and arrives at i + h − D. A zero is empty. Compare two choices for a one.

- In the fixed model a one leaves at i and lands at i + 0.5. This is an experimental choice.
- In the early model it leaves at i − max(0, D − 0.7) and lands at i + 1 − D. This implements the minimum airtime of 0.3 beats in the [pinned Java source](https://github.com/jkboyce/jugglinglab/blob/28a141ad37ae1101f9b0f5dc73f4b024bee231b8/src/main/java/jugglinglab/notation/MHNPattern.java#L934-L940) for the tested settings. [Other constraints](https://github.com/jkboyce/jugglinglab/blob/28a141ad37ae1101f9b0f5dc73f4b024bee231b8/src/main/java/jugglinglab/notation/MHNPattern.java#L1270-L1300) can matter outside this range.

At slot zero of `13`, the preceding three left at −1. Its catch at 0.4 precedes the fixed short catch at 0.5. In the early model the one leaves at −0.9 and returns at −0.6. Its catch comes first. The number of releases followed immediately by a catch of that very ball survives both a change of origin and a fixed relabelling. It distinguishes these two walks.

The [Juggling Lab comparison](short-timing.json) used all 130 shortest cyclic classes containing a one with heights 0 through 5 and length at most six. The [additional group](short-timing-long.json) contains all 182 such classes at length seven. The table combines both groups. Each entry counts words for which the fixed model differs from Juggling Lab v1.6.6-java.

| D in beats | Sampled trace differs | Number of changes differs | Cyclic order differs |
|---|---:|---:|---:|
| 0.5 | 0 | 0 | 0 |
| 0.75 | 312 | 0 | 0 |
| 1 | 312 | 0 | 0 |
| 1.25 | 312 | 0 | 0 |
| 1.5 | 312 | 246 | 246 |
| 1.6 | 312 | 0 | 246 |
| 1.7 | 312 | 246 | 279 |

All 673,400 observations at 20 midpoints per beat matched the early model. The probe reads the engine's held paths. Each model uses the engine's labelled throw rows, so this tests contact timing conditional on those routes. The two sides of the comparison can agree perfectly in order while disagreeing at fixed clock times. A difference of 0.1 beats at D = 1.6 can fall between quarter-beat samples.

## Three local tests

For a valid word, every destination slot has exactly one predecessor. Use cyclic indices including the seam. Let R count all flights, including ones. Count the occurrences of each condition per written word.

| Symbol | Condition | Consequence |
|---|---|---|
| A | h[j] > 2, h[j−1] != 2, h[j+1] != 0 | A release and a long catch coincide at D = 1. |
| B | h[j] = 1, h[j+1] != 1, h[j+2] != 0 | Two catches coincide in the fixed model at D = 1.5. |
| P | h[j] = 1, h[j−1] > 2 | Two releases coincide in the early model at D = 1.7. |

For B, the short catch at j + 0.5 must meet a long throw due at j + 2. A zero at j + 2 or a one at j + 1 would occupy that slot. A two at j is already excluded. [Siteswap.doubleCatchAt](../Juggling/Neighbours.lean) proves this equivalence for any period with a bijective landing map. [Lean also checks](../Checks.lean) that the six-beat two-hand realization of `123` has 8, 8, 8, 6 and 8 changes for D equal to 0.75, 1, 1.25, 1.5 and 1.75 respectively.

The fixed model predicts 2R changes per word away from the boundaries, 2R − A at one and 2R − B at 1.5. In the early model at 1.7 a one leaves a full beat early, giving 2R − P. Multiply by the number of copies in the labelled cycle. At 1.6 the observed difference in immediate returns, early minus fixed, was exactly B per copy. The [enumeration](../check_boundaries.mjs) independently checked it for all 318,177 classes with a one. The [follow-up analysis](clocks.md) proves the identity by comparing neighbouring events and formalizes the local time inequalities. The full cyclic proof is still outside Lean.

A stronger prediction survived all seven tested settings on the 312 classes. Order changes exactly when D is at least 1.5 and B is positive, or D is 1.7 and P is positive. This is a finite comparison. Other dwell values, multiple hands, throws of two and geometry-based contact detection need separate tests.

## A reversal connects the two boundaries

Follow the [time reversal described by Ben Beevers, page 37](https://www.jonglage.net/theorie/notation/siteswap-avancee/refs/Ben%20Beevers%20-%20Guide%20to%20Juggling%20Patterns.pdf#page=37). Put h[i] at position −(i + h[i]) modulo the period. Simply reading the digits backwards gave invalid words in 513,594 of the 517,407 classes.

A one from j becomes a one at −j−1. A long throw due at j+2 becomes a long throw at −j−2, immediately preceding that one. Hence B in the original equals P in the reversed word. [Siteswap.reversedPair](../Juggling/Neighbours.lean) proves the slot correspondence given the reflected landing rule. The timing interpretation uses the two clock conventions above.

For example, `0134` reverses to `0413`. Both have A = 1. B drops from one to zero, while P goes from zero to one. The two timing rules measure different properties of the same pair of words. Reversal changed B in 78,636 classes, including 50,996 where it changed whether any paired catch existed. These totals count both directions. A reversed siteswap need not be a movie played backwards under the chosen clock.

## Census and independent checks

[The census](boundaries.json) includes every positive-ball vanilla word of length 1 through 10 over 0 through 9. There are 4,960,806 written words and 517,407 shortest spellings modulo rotation. Of these, 3,490 have neither A nor B, 226,081 have only A, 2,160 have only B and 285,676 have both. Among 9,794 digit multisets containing a one and admitting multiple classes, 6,712 allow B to vary. In 3,942 groups rearranging the digits can eliminate paired catches altogether.

Three checks constrain the count.

1. Count closed walks on the nine-slot landing graph. The state records which upcoming slots are occupied. Shift one position and, if a ball is due, choose an empty landing slot. This reproduced every count by length and ball number. [Chung and Graham, pages 2 to 4](https://fanchung.ucsd.edu/wp/pjs.pdf) explain landing states and the stronger condition of returning to a specified state for the first time. A shortest spelling may revisit that state.
2. With period p and b balls the unrestricted count is (b+1)^p − b^p. See [Butler, Choi, Kim and Seo, pages 2 to 3](https://cs.uwaterloo.ca/journals/JIS/VOL22/Butler/butler12.pdf). We checked all 23 positive pairs with pb ≤ 9, where the height cap cannot exclude a word. We also reconstructed each written count from rotations of shortest classes at divisors of p.
3. [Juggling Lab generated every word](generated.json) with rotations and repeated periods enabled. The checker verified validity, ball count, uniqueness and equality of cardinalities in every length and ball group. This proves equality of the finite sets. Only the smaller timing samples were animated.

One symmetry is visible immediately in the generated totals. Three and six balls each give 66,569 classes. Four and five each give 184,113. Reverse the digit order and replace each height h with 9 − h. The new landing map is the reflected original landing map up to a shift, so it remains bijective. The mean becomes 9 − b. The nine-ball class pairs with the excluded all-zero word. This operation differs from time reversal.

## The other programs

[The catalogue run](catalogues.json) compared 55,986 decimal words of lengths one through six and heights zero through five against [Lean](decimal.lean). Here zero-ball words were included. Lean accepted 1,248 inputs. Of the rejected inputs, 8,502 had an integral mean.

- [JMLib 2.0.1](https://www.npmjs.com/package/jmlib/v/2.0.1), [universal-siteswap 0.0.2](https://www.npmjs.com/package/universal-siteswap/v/0.0.2) and [siteswap.js 0.4.1](https://www.npmjs.com/package/siteswap.js/v/0.4.1) matched all decisions. The latter two also matched the ball counts.
- [siteswap 0.1.0](https://www.npmjs.com/package/siteswap/v/0.1.0) rejected eight valid words including `00505` and accepted twelve invalid ones including `000303`. Its period reduction ignores the lengths of compressed runs. Comparing those lengths in a [temporary copy](catalogues-repaired.json) removed all 20 discrepancies. The published package is unchanged.
- [siteswap-generator 0.2.0](https://www.npmjs.com/package/siteswap-generator/v/0.2.0) produced exactly the 227 positive-ball classes after canonical rotation. The siteswap.js orbit sizes and labelled prop period agreed on all 227. Adding alternating hands doubles the period for 55 of them. For background on how a sequence permutes ball labels see [Butler, Chung, Cummings and Graham, section 1](https://sites.math.washington.edu/~billey/classes/561.fall.2021/past.articles/Butler.Chung.Cummings.Graham.juggling_cards.pdf).

The [JuggleMaster and Juggling Tools comparison](../check_animators.mjs) found a different distinction. In JMLib's default style a two immediately following a one entered the moving flight branch. [Juggling Tools 1.1.0](https://www.npmjs.com/package/@juggling-tools/simulator/v/1.1.0) with throwHolds disabled held every two. The cyclic pair `12` predicted all [40 disagreements among 227 classes](animators.json), then all [60 among 264 additional classes](animators-long.json). We also [rotated all 100 examples](animators-seam.json) to put the pair across the seam. All still differed. The larger census contains 54,125 classes with this pair. That is a prediction set for further comparison.

The adapters use JMLib's native tick ratio, align on releases and pair labels by first scheduled slot. JMLib supplies its movement and catch flags. Juggling Tools supplies positions relative to the hands at tick midpoints. Lean checked each engine's own rows, prop count, replay and contacts. These are operational definitions of contact for the tested versions. They do not measure pressure or human grip.

## Next experiments

1. Extend the [two-hand check](hands.json) to uncertain contact times. Determine when every admissible order gives the same immediate return count.
2. Test the `12` prediction under other JMLib styles and inspect whether hand motion alone changes the movement flag. Compare the actual separation of ball and hand against that flag.
3. Film `13`, `123`, `0134` and `0413` at multiple tempos. Mark the uncertainty interval for every contact and report indeterminate order when intervals overlap. [Beek and Turvey's cascade experiments](https://research.vu.nl/en/publications/temporal-patterning-in-cascade-juggling/) motivate measuring dwell by tempo. Their ratio uses a hand cycle, while D here is in beats. Those experiments do not establish which rule people use in these four patterns.

## Reproduce

See [commands, versions and verification](short-flights-run.md). The arithmetic, theorems and finite checks make no claim of historical priority.
