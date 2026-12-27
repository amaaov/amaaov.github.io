# How many catches fit inside one absence?

[Two-hand model](polytempo.md) · [Examples and census](return_order.json) · [Lean accounting](../lean/Juggling/CatchAge.lean) · [Backlog](backlog.md)

Three balls stay free after each catch in a five-ball exchange. In one score every ball waits through three other catches. In another the first two releases wait through six catches each and the next three wait through one each. We can play both scores with the same hands at exactly the same times. Even the mean free duration of each ball can agree.

## Q62. What does an extra prop buy?

Use Q54's two hands, at most one distinct prop per hand, n ≥ 3 and continuous 11. All events are isolated and locally finite. No handoff, outside support or disappearance changes the count. Index the order as release rᵢ, catch cᵢ, release rᵢ₊₁. The hand that just emptied makes the catch. Choose any strictly interleaved times, with no route, grip-duration or trajectory constraint. A return here means direct retention again.

Write m = n−2. Just after a catch m props are free. The next release adds one. Excluding that newest release from the next catch gives m choices. We can indefinitely defer any m−1 of the m old free labels by exchanging the remaining three props. Deferring all m leaves no legal catch. Deferred props can later be taken in any prescribed order. This capacity describes the possibility of waiting arbitrarily long, not an observed return time.

- At three props the only choice is the previously free prop. Every completed absence spans one other catch.
- At four, a single earlier release can be bypassed repeatedly. A later release can return first.
- At five, two older releases can be bypassed together. Each further prop adds one such place.
- If the releasing hand may immediately take the same prop back, there are m+1 choices and m earlier absences can continue. At three one can now wait indefinitely. The two-prop case has no isolated exchange within 11.

## Q63. What exactly is conserved?

Here catches are separate and alternate with releases. See [paired catches and simultaneous releases](poi-windows.md) for the packet balance.

For a release at i caught at cⱼ put Kᵢ = j−i. Its intervening catches are cᵢ through cⱼ₋₁. The return itself contributes zero. Immediate return gives Kᵢ = 0. Continuous changes of tempo preserve K whenever they preserve the event order and matching.

Count incidences between catches and free intervals. Each catch lies inside precisely m other free intervals. For a finite window of N catches, count only the portion of every interval inside it, including intervals open at either cut. The total is mN. For a periodic circulation in which every free interval closes, count one start per release in a period, with its entire wait across as many seams as necessary. There are N starts, hence

$$\overline K=n-2.$$

This is a mean over releases. Averaging one value per prop with equal weights need not give the same answer when release counts differ. A permanently absent prop contributes at every cut but never contributes a completed K. Merely repeating the visible grips is insufficient.

### The boundary correction

Immediately after a catch give each free interval its age in intervening catches already accumulated. Let A be their sum. The next release enters at age zero. Remove the caught interval of age k and add one to every survivor. Thus A′ = A + m − k. Summing over any N successive catches gives

$$\sum_{\text{caught in window}} K = mN + A_{\rm start}-A_{\rm end}.$$

Here incoming ages must be known, even for releases before the first cut. This sample includes those incoming returns and excludes still-open intervals. With a fixed start and finite initial ages its mean tends to m exactly when A at the end divided by N tends to zero. Bounded waits suffice.

Even eventual return of every release does not guarantee convergence. Use four props, initial ages 2 and 1, alternating hands and catches numbered from one. Catch the older free prop at powers of two and the younger otherwise. Immediately after each power of two the ages are 2 and 1 again. Every free interval closes by one of the next two such catches. At N = 2ʳ the completed mean is 2. Just before that catch, for r ≥ 2, the sum is 3N/2 − 1 over N−1 catches, so the mean along those cuts tends to 3/2. The clipped count stays exactly two per catch throughout.

## Q64. Which repeating orders are possible?

Fix a written period p ≥ 1 and a marked beginning. Every release returns. A nonnegative integer list K of length p is realizable under the stated model with m free places exactly when

1. its sum is pm, and
2. the p residues (i+Kᵢ) mod p are all distinct, for indices beginning at zero.

Impose Kᵢ ≥ 1 if immediate recapture is forbidden. For necessity, each release books cᵢ₊ₖ and every catch must have exactly one source. In the other direction, distinct residues guarantee precisely one incoming release per catch on the two-sided periodic extension. At a cut after catch j the open starts satisfy i ≤ j < i+Kᵢ. Their number is constant because one interval opens and one closes per exchange, allowing a zero-length count. Its period average is m by the sum. At any cut assign the n distinct labels to the m open starts and two occupied hands. At each step transfer the released label to the new start, then take the booked label into the vacant hand. This is a bijection of positions, reversible even for immediate returns. With a repeating hand word, a common block therefore permutes finitely many labels and some multiple closes. A five-entry K word need not close the labels in five exchanges.

This is the [vanilla permutation criterion](../lean/Juggling/Periods.lean) on a clock indexed by catches. K counts intervening catches, whereas an ordinary throw height counts beats to rethrow. The same arithmetic has a different physical interpretation. Subtracting one from every positive K translates the landing residues together and gives a nonnegative vanilla word of mean n−3. For comparison see [the siteswap counting discussion, page 6](https://arxiv.org/pdf/1312.3848#page=6) and [Q03](overlap.md). No shared pulse in seconds is needed.

At five props, 2, 3, 4 gives residues 2, 1, 0. Permuting those same waits to 2, 4, 3 gives 2, 2, 2. Even an entire histogram of waits can conceal an impossible order.

### Counting directly from the free list

Order the old free labels by release time, oldest first. A catch chooses a rank from 1 through m, or through m+1 with immediate return allowed. A repeated rank word allows every release to return exactly when it contains rank 1. Without it the oldest stays forever. With it, each occurrence clears one oldest position, so after m periods all initially open intervals have ended. The queue of release indices is then independent of its initialization. Repeating the word gives a unique periodic waiting list up to clock origin. Conversely K specifies the list of open indices at every cut, hence the rank at each catch. Count the words containing rank 1 by subtraction.

$$\#K=(n-2)^p-(n-3)^p$$

without immediate recapture, and $(n-1)^p-(n-2)^p$ with it. These counts include repetitions and distinguish rotations when they give different written lists. They ignore prop names and hand choices. At p = 5 the first count gives 1, 31, 211 and 781 for three through six props. This supplies a free-list argument for the marked-word counts. A Lean proof of the general bijection is still open.

## Q65. How uneven can returns become?

For a fixed ceiling on K, the [deadline result](return-spread.md) determines the exact maximum and every attainable variance. It also recovers the marked return word from ordered age sums.

Let u be 1 without immediate returns and 0 with them. A single wait cannot exceed u+p(m−u), since every other wait costs at least u. This maximum is attained by placing all excess in one entry. Every entry is then congruent to u modulo p. The same list maximizes population variance, because for nonnegative excesses the sum of their squares is at most the square of their sum.

$$0\le \operatorname{Var}(K)\le(p-1)(m-u)^2.$$

At five props with p = 5 and no immediate return, the constant list has variance zero. The proposed 6, 6, 1, 1, 1 has variance six. The extremal 11, 1, 1, 1, 1 has variance sixteen. A large K alone does not count how many later releases overtook the prop. Some intervening catches can belong to older releases.

There is also a way to measure dispersion without pairing every completed release with its return. After a catch, a free interval of length K contributes the successive ages 1 through K over its lifetime. Sum over a closed cycle. Twice the sum of all post-catch A values equals the sum of K(K+1), giving

$$\operatorname{Var}(K)=2\overline A-m(m+1).$$

This requires the ages of all ongoing intervals, including at the seam. Lean proves both finite accounting identities by tracking the sums of ages and of age times age plus one. It also proves their closed forms when the end and start age lists agree up to permutation. The conversion to variance, counting bijection and physical interpretation are written arguments.

## Q66. What can change while both hand clocks stay fixed?

For five props start with A and B in the left and right hands. Name the initial free props C, D, E in decreasing order of age. Use alternating hands beginning on the left. The following ranks select among the three previously free props. Repeat each rank list independently of the clock. The initial ages are different across scores even though the held labels agree.

| K in release order | Initial ages | Ranks in catch order | Exchanges to close hands, labels and five-slot phase |
| --- | --- | --- | ---: |
| 3 3 3 3 3 | 3 2 1 | 1 1 1 1 1 | 10 |
| 6 6 1 1 1 | 5 4 1 | 3 1 1 3 3 | 50 |
| 11 1 1 1 1 | 10 5 1 | 3 1 3 3 3 | 50 |

In the second score release A, B, E, C, D and catch E, C, D, E, C. The first A and B return at catches 6 and 7, numbered from zero. The first three catches come from the preceding cycle. Using the same initial label order does not require the same earlier release history.

In all three scores each hand releases every label five times in fifty exchanges. With alternating hands, a prop next leaves at the release two slots after its catch, so its release index advances by K+2. In the two uneven scores this advances by three modulo five, visiting every phase in five releases of that label. Those increments sum to 25, which changes hands. In the constant score each advance is five and changes hands immediately.

Now repeat seven irregular gaps of 210, 360, 240, 310, 270, 440 and 340 ms with catches 70, 200, 90, 110, 130, 160 and 80 ms after the respective releases. Over 350 exchanges each of the fifty release positions sees every clock phase once because 50 and 7 are coprime. A wait K has average free duration 310K + 120 ms across those phases. The next hold spans two release gaps minus the catch delay, averaging 500 ms. Each label has mean K equal to three in all three scores. Thus for every label all three scores have the same release count, the same multiset of hold durations and the same mean free duration of 1,050 ms. Their distributions of intervening catches still differ.

This gives a controlled test of the proposed counterpoint analogy. Keep hand events fixed, vary only which waiting prop returns, and measure whether an observer distinguishes the scores. Compare visible labels with masked labels. No choice of return order establishes a preference, a physically executable trajectory or a universal definition of harmony.

The [seven-phase pair](frontier.md#matching-the-whole-distribution) also matches the entire distribution of individual free durations for each label and hand. The [deadline census](frontier.md#returns) gives attainable variance sets with a cap.

## Q67. Can the whole waiting distribution be recovered?

After every catch record the ages of the m open free intervals, measured in intervening catches. Across a closed cycle let B(d) count the appearances of age exactly d for each positive integer d. Every wait of length K passes through ages 1 to K once each. Consequently

    B(d) = number of waits with K at least d
    B(d) − B(d+1) = number of waits with K exactly d.

Set B(0) equal to the number of catches to include immediate returns. Zero here is a convention, since a newly released and immediately caught prop never appears in the post-catch lists.

For the second score the age counts are 5, 2, 2, 2, 2, 2. Thus three waits stop at one and two stop at six, even after losing every prop name and the ordering of the snapshots. This requires actual ages. The number of free props by itself is always three and cannot recover them. Nor do the pooled ages recover the order of the waits.

For an arbitrary window and d positive, add the number of initially open intervals already aged at least d to B(d), then subtract the corresponding number at the end. The result counts returns in the window with K at least d. Each survivor enters this threshold class on reaching age d and leaves it only on return. [Lean](../lean/Juggling/CatchAge.lean) checks both statements in `histogram` and `recover`. The finite census also reconstructs each wait histogram from its age counts.

## Verification

Run from the studies directory. [The census](checks/return_order.py) compares independent enumeration by sums and landing residues with enumeration by free-list choices. It checks every period from one through five at three through six props under both recapture rules, covering 5,264 accepted words across those cases. [The record](return_order.json) contains the labelled examples. [Additional tests](checks/test_return_order.py) exercise a boundary counterexample and recompute actual durations from matched label events.

```sh
set -o pipefail
python3 -B checks/return_order.py | cmp - return_order.json
python3 -B -m unittest discover -s checks -p test_return_order.py
(cd ../lean && lake build)
```
