# How far apart should two dwell settings be?

A pair of settings can work perfectly on paper and still cost a great deal of precision. Take `02525505` and `00202246`. At 49% they spend 2.04 and 2.02 beats with both hands empty. At 51% the figures are 1.96 and 1.98. Round each bin to tenths of a beat and the entire difference disappears.

Use the [two-reading model](README.md#two-readings). The length n is known. A score is a closed vanilla word with positive inventory, no ones and held twos. The dwell ratio r is a fraction of a two-beat hand cycle. Each reading gives the **durations in beats** with zero, one and two objects held. A profile counts T twos, Z zeros and the cyclic pairs A = 22, B = 20 and C = 00. It describes the entire histogram curve. Multiple scores can share it.

Choose two settings once for all lengths through N. Compare distinct profiles at the **same n** by the largest absolute difference among their six durations. Take the smallest such distance over all eligible pairs and lengths. We want this worst-case distance to be as large as possible. Inventory is unavailable as side information. All the upper bounds below also have witnesses with equal inventory.

## Which settings to use

| Maximum length N | Ratios allowing fractions | Best distance | Whole percentages | Best distance |
| --- | --- | ---: | --- | ---: |
| 12–15 | 1/6 and 5/6 | 2/3 | 17 and 83 | 0.64 |
| 16–25 | 1/6 and 9/10 | 2/3 | 16 and 92 | 0.64 |
| 26–35 | 1/6 and 13/14 | 4/7 | 17 and 93 | 0.56 |

Each row gives one optimum. The second row also works for shorter words. The lower bounds hold even with integer heights above nine. The upper bounds already use decimal scores. For N below 12 the shorter witness list may allow a larger optimum. The generator accepts up to 14 digits and retains its exact quotient decoder.

If each measured duration differs from its model value by strictly less than half the distance, the closest feasible profile in the maximum norm is unique by the triangle inequality. For 16% and 92% through 25 beats this allows errors below 0.32 beat per bin. This assumes a nearest-profile search and exact dwell settings. A change in the actual dwell times, or an error in the length, is a different experiment.

## Why the lower bounds hold

Write the low observation as xH(0) + (1−x)H(1) and the high one as yH(2) + (1−y)H(1), with x = 1−2r₁ and y = 2r₂−1. Two settings on the same side of halfway miss one outer row altogether. See the [anchor table](README.md#two-readings).

Let t,z,a,b,c be signed differences in T,Z,A,B,C. Subtract the empty-bin difference from the two-held difference at each setting. The results are

```text
(1+x)t − (1−x)z        (1−y)t − (1+y)z.
```

If |t| ≥ |z| the first magnitude is at least 2x|t|. Otherwise the second is at least 2y|z|. For every listed setting both outer weights are at least the claimed distance. A strictly smaller gap therefore forces t = z = 0 by integrality. The two bin vectors are now multiples of (1,−2,1) with coefficients

```text
u = xa − (1−x)b         v = yc − (1−y)b.
```

The gap is twice the larger absolute coefficient. Swap words to make b nonnegative. At b = 0 a smaller gap forces a = c = 0. For b positive the following are necessary for a smaller gap.

| Ratios in row | Integer inequalities for the fractional pair | For whole percentages | Consequence |
| --- | --- | --- | --- |
| First | 2a = b = 2c | abs(33a−17b), abs(33c−17b) ≤ 15 | a = c ≥ 1 and a+b ≥ 3 |
| Second | 2a = b = 4c | abs(34a−16b), abs(42c−8b) ≤ 15 | a ≥ 2, b ≥ 4, c ≥ 1 |
| Third | 2a = b and abs(6c−b) ≤ 1 | abs(33a−17b), abs(43c−7b) ≤ 13 | a ≥ 3, b ≥ 6, c ≥ 1 |

For example, in the third row b = 1, 3 or 5 misses the first tolerance, while 2 and 4 miss the second. For b ≥ 6 the inequalities give the stated bounds on a and c. In the first row the two errors differ by 33(a−c), forcing equality. The second row excludes b = 1 by the first inequality and b = 2, 3 by the second.

Now use closure. No cyclic block `2?0` is possible because its endpoints would reserve the same slot. Write R for a height above two. Each `20` involves a singleton run of each digit, since `220` and `200` are forbidden. In a word with A,C positive there must also be a longer run of each kind. Thus T ≥ A+B+1 and Z ≥ C+B+1. In any word there are T−A−B occurrences of `2R` and Z−C−B of `R0`. These use disjoint R positions. Hence

```text
n ≥ 2(T+Z) − A − C − 2B.
```

Apply this last bound to the word with fewer pairs and the run bounds to the other, keeping T and Z fixed. Substitution gives n ≥ 2(a+c+2b)+4, at least 16, 26 and 36 respectively. The [witnesses](tests/witnesses.mjs) with (a,b,c) = (1,2,1), (2,4,1) and (3,6,1) attain these lengths. Each fractional pair gives identical readings there. The respective slider gaps fall to 0.04, 0.40 and 0.12 beat. This shows where those particular guarantees end.

## Why no other pair can improve the table

The [witness list](tests/witnesses.mjs) is indexed by (a,b,c). Each entry has t = z = 0, so its distance is exactly twice max(|u|,|v|).

**Witnesses of length at most 12.** The pure changes (1,0,0) and (0,0,1) give distances 2x and 2y. If both weights exceed 1/3, take b = 1. Choose a = 1 when x ≤ 2/3 and a = 0 otherwise. Choose c the same way using y. All four combinations occur by length 12. Both coefficients have magnitude at most 1/3.

**Witnesses of length at most 26.** The pure changes allow us to assume x,y ≥ 2/7. With b = 1 and a in {0,1,2}, the intervals where |(a+1)x−1| ≤ 2/7 cover the range except (9/14,5/7). All nine combinations of a and c occur. If one weight falls in that open interval call it x, exchanging the roles of the two weights and pair counts if necessary.

Take b = 2 and a = 1. Then |3x−2| ≤ 2/7. The intervals |(c+2)y−2| ≤ 2/7 for c from 0 to 4 cover [2/7,16/21] and [6/7,1]. For the remaining interval choose (2,4,1). Both |6x−4| and |5y−4| are at most 2/7. The list includes the exchanged witnesses as well.

These arguments give upper bounds 2/3 and 4/7. For integer percentages the witness distances are multiples of 2/50 beat. Rounding the bounds down to these multiples gives 0.64 and 0.56.

[Separation.lean](../../pages/20260819100800_grip_algebra/analysis/lean/Juggling/Separation.lean) checks the three lower bounds conditional on the bin differences and run inequalities. It checks the interval covers for rational weights with a common denominator. The real interval proof, the derivation of the run inequalities and the assignment of words to witnesses are separate. [Tests](tests/continuation.test.mjs) verify landing slots, equal inventory and cyclic differences, then sample airborne copies directly across the seam.

## Exact ambiguity at rational settings

For 0 < x,y < 1 write x = p/(p+q), y = u/(u+v) in lowest terms with positive integers. A zero gap again forces t = z = 0. For different profiles, orient the difference so b > 0. Then pa = qb and uc = vb. The smallest possible b is lcm(p,u). Put a = qb/p and c = vb/u. The first possible length is

```text
L = 2(a+c+2b)+4.
```

The run bound proves necessity. To attain it with unrestricted integer heights put T = a+b+1 and Z = c+b+1. Juxtaposition joins blocks and exponents repeat them.

```text
(2R)^T (R0)^Z
2^(a+1) RR 0^(c+1) (20)^b R^(T+Z−2)
```

Both masks avoid `2?0`. The zeros and twos therefore reserve distinct slots. Match each remaining release to any remaining slot, choosing a height at least three in the right residue class. Add a multiple of L to one such height if necessary to match the inventories. The first word has no counted pairs and the second has exactly a,b,c. This proves sharpness for unrestricted heights. If either outer weight is irrational, exact equality forces b = 0 and hence identical profiles, provided both weights are positive.

The [construction test](tests/rational.test.mjs) gives L = 204 for both 49/51 and 17/83, 1,904 for 16/92 and 7,604 for 17/93. These are lower bounds for decimal words. Exact uniqueness and tolerance to rounding can differ substantially.

## Numerical experiment

The [frozen results](data/continuation.json) cover 1,191,814,295 closed decimal words through length 15, with leading zeros significant, no ones and the empty inventory excluded. There are 3,875 distinct (length, profile) combinations. Of 2,500 pairs strictly straddling 50%, 104 achieve 0.64 beat. Six pairs lose information even with exact readings, namely 0/60, 0/75, 0/100, 25/75, 25/100 and 40/100. The grid row is the lower percentage and the column is the upper percentage minus 51. Values are in fiftieths of a beat.

The table counts how many distinct results disappear after rounding each of the six bins independently, breaking ties upwards. If a group of four profiles shares one result, it contributes three. The last column uses each duration as a percentage of n.

| Settings | Exact gap | Tenths | Quarters | Half beats | Whole beats | Whole percent |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 49/51 | 0.02 | 1,141 | 2,961 | 3,303 | 3,312 | 1,925 |
| 40/60 | 0.20 | 0 | 13 | 303 | 1,203 | 0 |
| 25/75 | 0 | 32 | 32 | 32 | 124 | 32 |
| 17/83 | 0.64 | 0 | 0 | 0 | 184 | 0 |
| 16/92 | 0.64 | 0 | 0 | 0 | 112 | 0 |
| 17/93 | 0.56 | 0 | 0 | 0 | 117 | 0 |

[Counting code](tests/precision.mjs) fixes the zero and two positions, then counts bijections from remaining releases to unclaimed slots. Each allowed height contributes separately even if several heights share a residue. This is a weighted permanent, related to the [cycle-cover formulation of Golin, Leung and Wang](https://cse.hkust.edu.hk/~golin/pubs/Perm_ANALCO_06_Long.pdf#page=1). A second subset calculation with all allowed digits checks totals at each n. All intermediate counts are bounded by 9^15, within exact integer range. Direct enumeration checks the full profile distribution through six. The grid uses same-length differences and integer arithmetic throughout.
