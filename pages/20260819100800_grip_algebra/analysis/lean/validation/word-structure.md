# What can you tell from the digits alone?

Try `0246` and `0642`. Both use three balls. Let each catch precede the ball's next scheduled beat by one beat. Starting at the zero, count the balls in both hands after each beat. The first pattern gives 1, 2, 1, 0. The second gives 1, 1, 1, 1. In the first pattern no release coincides with a catch. In the second, two such exchanges per four beats disappear from the count. One of the important pairs in the second pattern is the 2 followed by the 0 across the end of the word.

## What was counted

Use a cyclic vanilla siteswap of length p with at least one ball, alternating hands and one slot per beat. The landing map i ↦ i + hᵢ modulo p must be a permutation. A zero is empty. A two keeps the ball in hand until its next slot. A digit above two releases it. The [basic notation and average rule](https://users.ics.aalto.fi/praiko/juggling/lesson05.html) give the ball count as the mean height. [Juggling Lab](https://jugglinglab.org/html/ssnotation.html) also permits a thrown two written `2T`. We exclude that reading and omit ones so the same positive flight model works on both sides of one beat of dwell.

The [enumeration](word-results.json) covers all 1,899,752 valid positive-ball strings of lengths 1 through 10 over 0 and 2 through 9. Of these, 3,436 are exact repetitions of a shorter word. After also identifying rotations, 199,230 classes remain. We use the least rotation of the shortest spelling. Time reversal stays distinct unless a rotation identifies it. A shortest spelling can still revisit a juggling state.

Of the 9,342 digit multisets admitting at least two such classes, 4,620 allow different numbers of exchanges. In 513 groups a rearrangement can remove all exchanges. In 17 it can change the number of permanently held balls. In 6,705 it can change the return period of the labelled balls and hands. These groups can overlap. The totals depend heavily on the cutoff, with 133,260 classes at length ten alone.

## A test using three digits

Read all indices cyclically. At dwell D = 1, a release at j shares its beat with a catch exactly when

```text
h[j] > 2   and   h[j-1] != 2   and   h[j+1] != 0.
```

The catch would supply slot j+1. Its unique predecessor could be a zero at j+1 or a two at j-1. Otherwise a flight supplies it. [Siteswap.catchAt and Siteswap.exchangeAt](../Juggling/Neighbours.lean) prove this for any length without an upper bound on heights.

Write R for the number of releases and C for the number of exchanges in one word. Subtract from R one for every adjacent pair of the form `2R` or `R0`, using R here as a placeholder for a release digit. The two exclusions cannot apply to the same release because that would give its next slot two predecessors. Consequently `00055` has one exchange and `00505` has none. When all digits exceed two, C = p.

A labelled cycle of L beats contains 2R times L/p changes at D = 0.5 or 1.5, and (2R − C) times L/p at D = 1. With at most one release and one catch per beat, each coincidence merges two changes of distinct balls. The caught ball is due on the following beat. The arithmetic assumes a complete, faithfully executed schedule without additional changes of contact. The [general boundary question](contact-order.md) in Lean covers broader schedules and remains open.

## A sharp ball count threshold

Releases and catches each occupy R distinct beats modulo p. They must overlap on at least 2R − p beats. If C = 0, at most half the digits exceed two. With maximum height H, the mean is then at most (H + 2)/2.

[The Lean proof](../Juggling/ExchangeBound.lean) pairs every i with i + hᵢ − 1 modulo p. This pairing is a permutation. If there are no exchanges, each pair has sum at most H + 2. Summing counts every digit twice. For H = 9 every six-ball pattern therefore has an exchange, at any length. Five is attainable even at length two with `28`. Among 82,588 five-ball classes in the search, exactly six avoid exchanges.

```text
28    028299    2292929    228292929    0292828289    0292890299
```

The height restriction matters. Allow height ten and the repeating pair of heights 2 and 10 carries six balls without an exchange.

## Counting without following trajectories

Let Tⱼ mark a two and Zⱼ a zero, with each indicator either zero or one. In beat j the integer dwell evaluations are

```text
q0(j) = T[j] + T[j-1]
q1(j) = 1 + T[j] - Z[j+1]
q2(j) = 2 - Z[j+1] - Z[j+2]
```

A two covers two beats, giving q0. A flight supplies slot j+1 unless a zero or an earlier two supplied it. Adding 1 − Z[j+1] − T[j−1] gives q1. Repeating the argument for slot j+2 gives q2. For D = k + f with k equal to zero or one and 0 ≤ f < 1, use qk for the first 1 − f of each beat and q(k+1) for the rest. See the [phase reduction proof](../Juggling/ContactOrder.lean). These count formulas are mathematical deductions checked by enumeration, separate from the Lean proof of phase reduction.

Three consequences follow.

- The positions of zeros and twos determine the entire count trace for fixed D. At D = 1 exactly one ball is held throughout if and only if every two is immediately followed by zero and every zero immediately preceded by two. This includes words with neither digit.
- Repetition matters locally. Adjacent `22` gives two held balls in q0. Adjacent `00` gives zero in q2. The number of beats with two held in q1 is the number of twos minus the number of cyclic `20` pairs. The mean over time is (2 times the number of twos + D times R) / p.
- Every q is at most two. The [five-ball walks](../Juggling/Five.lean) visit triples. Neither walk can be executed in this vanilla model for 0 < D < 2. A realization would need a change of assumptions that permits a third contact.

## Which ball returns?

A permanent hold follows successive twos by steps of two. At even p, an entire parity class of twos gives one permanently held ball. At odd p the step visits all slots, so only an all-two word works, with two held balls. Of the 199,230 classes, 53 have a permanent hold. Compare `028242` and `022842`. Both have three twos, but only the first keeps one ball permanently.

For a cycle of the landing permutation, add the heights on its slots. Ignore a zero sum. Following one labelled ball once around these slots advances time by this sum S. Each occupied slot on the cycle recurs every p beats, giving S/p balls. For the shortest spelling, the labelled schedule with alternating hands returns after the least common multiple of 2 and all positive sums S.

In `23456` the sums are 15 and 5. In `25364` they are 5, 5 and 10. The count traces agree at every common dwell above, but the labelled returns take 30 and 10 beats. Conversely, copying the entire word may inflate a simulator's reporting interval. The cascade written as `3` or `333` gave six beats in both engines. Ten threes gave 30 beats, five copies of the same six-beat schedule. Reduce exact word repetitions before comparing minimal periods. A reported loop length alone can suggest a disagreement.

## Evidence and limits

[The checker](../check_words.mjs) generates words by rejecting duplicate landing slots. For every written word it checks the local exchange count against direct catch times, permanent holds against landing cycles and the count formulas against airborne intervals at D = 0.5, 1 and 1.5. As a counting control, the number of length-p words must equal the sum over divisors d of p of d times the number of shortest classes of length d.

[The separate simulator run](word-samples.json) used 172 inputs. It included the examples, every class with a permanent hold, all six five-ball exceptions and the first representative for each observed combination of length, ball count and presence of an exchange. This is a targeted sample. The local solo engine and Juggling Lab v1.6.6-java agreed after one fixed labelling by first scheduled slot. Lean checked replay, route consistency and contact flags over 1,032 engine cycles and 78,864 sampled instants across both engines. Observations were at quarter-beat midpoints. No conclusion follows about geometry-based detection, other software versions or arbitrary timing policies.

From the Lean directory, prepare the [external workspace](external/README.md#reproduce) through compilation. Then run

```sh
lake build
node --test validation/words.test.mjs
node check_words.mjs > "$work/words.json"
cmp validation/word-results.json "$work/words.json"
node check_word_samples.mjs "$work" > "$work/samples.json"
cmp validation/word-samples.json "$work/samples.json"
```
