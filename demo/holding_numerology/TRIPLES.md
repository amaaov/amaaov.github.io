# Which scores survive every multiplier?

The word `000006800006008006000086` uses just three heights. Its shortest period is 24. Multiply all its heights by any positive integer and the returns still fill every slot exactly once. The same 24-beat bound holds for every decimal alphabet. Start with three heights, where the structure gives an explicit counting formula.

Call a word **universal** if every such multiplier works. This tests the landing schedule. A scaled height may exceed nine. We count the original written digits, treating leading zeros as beats. A rotation changes the starting beat. A primitive word has no shorter repeating block. Here primitivity concerns spelling alone, independently of repeated landing states.

## Split by the common divisor

Fix n and three distinct allowed heights a < b < c. For each pair x,y put f(x,y) = gcd(n,y−x), taking the positive difference. Write g = gcd(n,b−a,c−a). The gcd of any two of the three f values equals g.

Two positions i,j of distinct heights x,y can land together at some positive multiplier k exactly when

```text
k(y−x) ≡ i−j  (mod n)
```

has a solution, equivalently f(x,y) divides i−j. Residue zero can be represented by k = n. Equal heights at distinct positions always land apart. This gives the [pairwise test](METHODS.md) for all multipliers at once.

Different residue classes modulo g can therefore be filled independently. **No single class can contain all three heights.** To see why, write its positions as r+gj. The reduced moduli f(x,y)/g are pairwise coprime divisors of n/g. Suppose positions with reduced indices A,B,C carry a,b,c. Choose j satisfying

```text
j ≡ A  mod f(a,b)/g
j ≡ B  mod f(b,c)/g
j ≡ C  mod f(a,c)/g.
```

The Chinese remainder theorem supplies such a position since the product divides n/g. Modulus one imposes no restriction. The first congruence excludes height b at j, the second excludes c and the last excludes a. This is impossible.

## Count the words

In one class there are three constant choices. If exactly x,y occur, each of its f(x,y)/g smaller classes modulo f(x,y) must have a single colour. Any such assignment works. Subtract the two constant assignments. The choices per class and the count using all three heights are consequently

```text
F = sum over pairs of 2^(f(x,y)/g) − 3
U(n) = F^g − sum over pairs of 2^f(x,y) + 3.
```

The second line removes words on each two-height alphabet. A constant word is removed twice and is added back once. For example, with 0,6,8 at length 24 the pair moduli are 6,8,2. Thus g = 2, F = 23 and U = 529−324+3 = 208.

Each class with two heights repeats under a shift of f(x,y). A constant class repeats under g. All these shifts are multiples of g. Their least common multiple is a period of the whole score. It divides the least common multiple of the three height differences.

Using all three heights requires g ≥ 2. Since both adjacent gaps are multiples of g and their sum is at most nine, g ≤ 4. Up to reversal the only possible adjacent gaps are

| g | Gaps | Least common multiple including the sum |
| --- | --- | --- |
| 2 | (2,2), (2,4), (2,6), (4,4) | 4, 12, 24, 8 |
| 3 | (3,3), (3,6) | 6, 18 |
| 4 | (4,4) | 8 |

This bounds the shortest period by 24. To remove repetitions, fix the alphabet. A repeated word closes at k exactly when its basic block closes at k. Each basic source sends its copies to all copies of the same target by a cyclic shift. Two basic sources sharing a target would both fill that entire set. Hence the number P(n) of primitive written words is U(n) less the sum of P(d) over proper divisors d of n. A primitive word has n distinct rotations.

## All decimal triples

Sum over the 120 unordered triples of digits. The table shows every length with positive P. The last column also removes the choice of starting beat. Reflections and changes of digits remain distinct unless they give a rotation.

| Length | Universal written words | Primitive written words | Rotation classes |
| ---: | ---: | ---: | ---: |
| 3 | 36 | 36 | 12 |
| 4 | 144 | 144 | 36 |
| 6 | 432 | 396 | 66 |
| 8 | 848 | 704 | 88 |
| 9 | 432 | 396 | 44 |
| 12 | 864 | 288 | 24 |
| 18 | 1,836 | 1,008 | 56 |
| 24 | 2,144 | 576 | 24 |

There are 3,548 primitive written words and **350 classes**. The [data](data/continuation.json) include one representative per class, with the lexicographically least rotation first in each orbit. The [independent search](tests/triples.mjs) compares the formula with actual target slots for every alphabet and length through 24. Through 14 it visits all 141,148 words closed at k = 1 and finds 2,756 universal. At longer lengths it discards a prefix as soon as two targets coincide at any k from 1 to n. It checks shortest periods and rotations directly.

## From triples to the entire decimal alphabet

For any finite alphabet, let L be the least common multiple of its positive pairwise gaps. In a universal word, positions i and i+L must agree. If their heights differed, the difference would divide L and the two positions would fail the pairwise test. Thus L is a period. A constant word has period one.

Two consecutive heights cannot coexist because their gap is one. With at least three decimal heights, gaps five and seven are impossible too. Here is why.

Fix a height x that occurs. For each k from 0 to n−1 count the sources landing at j+kx modulo n. There is exactly one. A source i of height y contributes for f(x,y) values of k if i and j agree modulo f(x,y), and otherwise contributes nothing. Average over k. The height x itself contributes exactly the indicator of x at j. The identity is

```text
1 = [height at j is x] + sum over y ≠ x of W_y(j)
W_y(j) = f(x,y)/n × number of y positions congruent to j modulo f(x,y).
```

All terms are nonnegative. At any position carrying x every W vanishes. Suppose |y−x| is five or seven. Then f(x,y) equals that prime, since f = 1 would already forbid the pair. Every other gap from x is coprime to this prime. In the decimal range there is room for only one other digit congruent to x modulo that prime.

Choose a residue where W_y is positive. By the Chinese remainder theorem combine it with the residues of an x position for all remaining terms, using their least common multiple. At this position W_y must be one since the x indicator and all other terms vanish. Keep the same residue for y and instead use the residues of a third height's position for the remaining terms. Now W_y is still one and another term is positive. That contradicts the identity.

All pairwise gaps therefore belong to {2,3,4,6,8,9}. With four or more distinct digits only the following options remain. Translate the least height to zero. A span of nine permits only three and six inside. A span of eight permits only two, four and six. For a span of six the possible interior digits are two, three and four, but three cannot coexist with either neighbour. A smaller span cannot contain four digits. Thus the original digits either share parity or form {0,3,6,9}. The respective gap least common multiples divide 24 and 18. Together with the two-height and three-height results this proves the global bound.

## The catalogue

Search all ten digits at each position. Keep a prefix only while its targets are distinct for **every** multiplier modulo n. Any completion inherits its existing conflicts, so this pruning loses no solution. At full length remove repeated blocks, keep the least rotation and exclude the all-zero score. The period proof makes lengths 1 through 24 exhaustive. The [catalogue](data/continuation.json) is sorted by length and then by digits.

| Distinct heights | Primitive rotation classes |
| ---: | ---: |
| 1 | 9 |
| 2 | 304 |
| 3 | 350 |
| 4 | 116 |
| 5 | 4 |

There are **783** classes. Including the vacant schedule would add one. The four five-height representatives are `02468246`, `06428642`, `13579357` and `17539753`. Only the first two qualify for the [no-ones reading experiment](PRECISION.md). Scaling a schedule can change which digits count as held twos. Universal closure by itself says nothing about preservation of the grip profile.

A further question concerns larger height ranges. The averaging argument rules out any split of the gaps from one height into two nonempty groups whose least common multiples are coprime. The two sums of W terms could then vary independently, each taking both zero and one. If every height passes this test on the full gaps and no two heights are consecutive, must the alphabet occur at some length?
