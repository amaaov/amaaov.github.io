# What is still possible at the next catch?

In the [history of the clap](../../../20261224191139_the_clap_between_catches.html), an exercise creates a short opening in a pattern. How long an action fits depends on which intervals survive the measurement. Here a holder is a labelled place with capacity one unless stated otherwise. Changing a grip, the direction of motion and the intended task are different events.

## What stays free?

For a fixed nonempty set of props, “at every time some prop is free” says that the intersection of all held sets is empty. “Some one prop remains free throughout” says that their union omits a prop. The latter implies the former. Holding A alone for the first half and B alone for the second disproves the converse. Both halves have sign ακ. Specify the boundary as a simultaneous exchange with right-continuous states. A catch first would pass through κ, a release first through α. A camera may miss either interval. [Lean](../lean/Juggling/Opportunities.lean) checks the two-time counterexample.

With only the left hand allowed to receive C, the order can matter even inside a mixed region. Hold A on the left and B on the right, with C and D free. Releasing A then catching C works. The opposite order violates capacity. All four vertices of the abstract square are mixed. Filling a [face of the mixed cube](README.md#a-filled-square-changes-the-question) does not certify that the two actions commute under the same rules.

A rolling ball may be supported after release. A poi handle may be continuously held while the head swings. Declare which parts, contacts and interventions are counted. The sign cannot say whether a free ball is lost. For the proposed omission test fix the goal, permitted corrections and absolute deadline, then compare continuations with and without the chosen intervention. On a deterministic trajectory with those rules fixed, a lost possibility cannot reappear. Concatenating the intervening path and a later rescue would already have given a rescue. Changing the goal or learning the actual disturbance changes the question.

## Which hand gets the ball?

Use the [deadline correspondence](../lean/validation/coverings.md) for n = 2r+1 labels, r or r+1 held, and a return within n single contact changes. A catch word records names. Start just after its first catch. At each subsequent pair of changes release the label r+1 letters ahead of the current catch and catch the next letter. With r+1 holders and no transfers, only the newly emptied place can take it.

List the holders, followed by the r missing labels in order of return. A pair of changes cycles the contents of one holder and the whole queue. Its sign is (−1)^r. After m catches the queue is identical, so the permutation of the holders has sign (−1)^(rm). Iterate the permutation to recover the original assignment. This is a label transport problem related to [Joswig's projectivities](https://arxiv.org/abs/math/0102186). The deadline and the tour census are additional conditions.

For seven labels, 40 catches cover 70 held sets in 80 changes. The [existing census](../lean/validation/symmetry.md) identifies rotations and renamings, keeping the reverse direction separate. At the same phase of the word the holder periods split as follows.

| Permutation | Classes | Changes to reset four hands | Fewest redirected catches with a fifth hand |
|---|---:|---:|---:|
| Identity | 2 | 80 | 0 |
| Two swaps | 4 | 160 | 6 |
| One three-cycle | 8 | 240 | 4 |

For the word starting 123415267341 the boundary readings are 1567, 5761, 7165, 1567. Add one vacant place on the right. Counting from the catch after the initial reading, use the previously vacant place on catches 36–39 and use the newly emptied place otherwise. The result is 1567 with the spare empty after just 80 changes. For the two [nine-label representatives](../lean/validation/symmetry.md) the five-holder period is 756 changes. Four redirections each suffice with six holders to attain the 252-change coverage bound. This leaves the asymmetric five-holder case open.

[The computation](checks/holder-return.mjs) keeps the cheapest route to every ordered assignment at each cut. The future options and costs depend only on this assignment and the remaining word, so removing costlier routes to the same assignment preserves the minimum. The [certificates](holder-return.json) give the one-based redirections for each word. Rotating a closed solution moves the initial vacancy, which can be renamed along with all the holders. This preserves the minimum. No hand travel, forced alternation, regrip or flight model is assumed.

For eleven labels an exact two-layer tour would have 462 catches and 924 changes. Any nontrivial shift subgroup contains a prime-order element of order 2, 3, 7 or 11. No nonidentity shift can preserve a five-set because it occurs only once. Every permutation of order two or three on eleven labels fixes a five-set, as the [cycle count](checks/test_foundations.py) verifies. This leaves only orders 7 and 11. Their product cannot act faithfully on eleven letters. For order seven the block has 66 catches, four fixed labels and one moving cycle. For order eleven the block has 42 catches with all labels moving. Every label must occur 42 times by counting five-windows. These are restrictions on symmetric candidates. An asymmetric word is still possible.

There is a shorter holder test for either block. Follow the forced places for one block and undo its label permutation. This gives a permutation of the six initial contents. The same transition occurs in renamed coordinates on every block, so after the full tour the permutation is its seventh or eleventh power. Every cycle has length at most six. Thus closure without a spare requires and suffices for identity already in the renamed block. The same argument applies to the order-seven representatives at nine labels. At nine labels without symmetry the sign only requires an even permutation on five places.

There is also a lower bound. Relative to the forced routing, redirecting a catch swaps the spare role with one occupied role. A target permutation moving k positions in c nontrivial cycles and fixing the spare requires at least k+c such swaps. To see this, count each nontrivial cycle away from the spare by its length plus one and the cycle containing the spare by its length minus one. Swapping the spare with one position merges two cycles or splits one. Joining a singleton adds one, joining a longer cycle subtracts one, and splitting reverses these changes. The initial count is zero. Every computed route above attains the bound. Whether the required swaps can be scheduled in that order is an extra constraint.

For three labels the six-change word 123 swaps the two hands. The shortest full return without a spare takes twelve changes. Odd catch counts have the wrong parity. Four catches would be a closed walk on the three names using all three undirected pairs, with one repeated edge, giving two odd degrees. Repeating 123 works. For five labels the 26-change witness already restores the three holders.

## Time enough to act

Use a cyclic alternating clock with left on even ticks. A positive height is the delay until that ball's next release. Zeros are empty slots. Dwell occupies the one tick just before a release. Left alternates A and B. Right uses C.

~~~text
X   10 4 0  0 0 12 0 0 8 0 14 0 0 0 0 0
Y′  10 0 0 12 0  0 0 0 8 0 14 0 0 0 0 4
~~~

Both have five occupied ticks in sixteen. A and B exchange roles after sixteen ticks. Over 32 ticks they occupy three each and C occupies four. The labelled holds agree from tick 5 through tick 10 inclusive. After A leaves at tick 10, B arrives at 15 in X, C at 14 in Y′. The sorted empty lengths are (1,2,3,5) and (1,2,4,4).

For a continuous uniform start, a periodic trace of duration T with some holding, and an immediate action of duration u > 0, the probability of fitting entirely inside complete release is

$$A(u)=T^{-1}\sum_j \max(0,L_j-u).$$

Join gaps across the seam. Each interval of length L contributes its possible starting length. Use the right limit at zero. The slope changes recover the lengths with multiplicities, losing their order. This is a time version of [Lu and Torquato's lineal-path statistic](https://journals.aps.org/pra/abstract/10.1103/PhysRevA.45.922). At 4.5 ticks the chances are 1/32 and zero. Given an empty start they are 1/22 and zero. A cue fixed at tick 10 works in X on every cycle. Actual hand travel needs its own allowance.

Take even m ≥ 2 and odd d with 1 ≤ d ≤ m/2. In 8m slots the left releases at 0, 4m, 5m with heights 5m, 4m, 7m. The right releases at ±d and 2m±d with heights 2m, 6m, using one sign throughout. Left throws land at the second subsequent left slot and right throws at the next right slot. The five-point comparison belongs to the setting of [Erickson and Jones](https://arxiv.org/abs/2412.08997).

Before the shift, right-minus-left differences are 0, 4m, ±2m, ±3m modulo 8m. Negating permutes them. With both directions counted, either shift therefore gives the same lag counts. The consecutive release gaps, up to rotation, are (d,2m,2m−d,m,3m) and (2m−d,2m+d,m,3m−d,d). No 2m consecutive slots contain three hits. Thus each binary two-hit word has its count fixed by its lag, one-hit counts follow by subtraction from each position's five hits, and the empty word follows by subtraction. Summing over extensions gives all shorter counts. At 2m+1 only the minus row admits three hits.

Subtract one dwell tick from every gap. The only two lengths that change go from (a,b) to (a+d,b−d), with a = 2m−1 and b = 3m−1. Since a+2d ≤ b, subtracting the two sums gives

$$8m(A_+(u)-A_-(u))=\max(0,\min(d,u-a,b-u)).$$

The plus row is at least as useful at every duration. Its largest advantage is d/(8m), attained from a+d through b−d. For m = 2 and d = 1 it peaks at four ticks. [Lean](../lean/Juggling/Opportunities.lean) verifies the two-length identity at arbitrary integer subdivisions. The same piecewise-linear calculation covers real durations. No fixed local word length suffices over this family with growing periods and heights.

For equal unit release pulses b and a shared relaxing response x(t) = a x(t−1) + b(t), 0 < a < 1, the periodic solution is the last sixteen pulses weighted by successive powers of a, divided by 1−a^16. Expanding the mean square pairs those weights with the common lag counts. Yet Y′ has the larger peak at 4/5 and X at 9/10. [Exact rational results](openings.json) and [110 family checks](checks/openings.py) concern a shared fixture. The unequal throws of a real performance need measured impulses. A peak is not a fatigue or injury estimate.

## How long can a correction wait?

In the [two scores H and O](README.md#what-survives-a-change-of-score), compare the next event of each ball at a common dwell d. A release w ticks away gives a release record with wait w if w ≤ d and a catch record with wait w−d otherwise. The event tag lets you recover w in either case. [Lean](../lean/Juggling/Opportunities.lean) verifies the inverse and the equivalence. For feasible common dwell the same next-release pairs therefore match. Matching current grips can vary substantially. In [the census](continuations.json) the six fixed-name columns are sign, count, set, assigned hands, next events, and next events with airborne arrival speeds. Renaming is an alternative test.

In the [1993 discussion](https://groups.google.com/g/rec.juggling/c/fzf5UpruSI4/m/WxRX_2h2s2AJ), a learner's recovery was already a question about how far a pattern could wander. A minimal scheduling model asks whether both required catches fit. With windows [a,b] and [c,d] in this order and minimum gap g, nonempty windows and a+g ≤ d are necessary and sufficient. Choose a and d. For [100,160] and [190,240] ms, each object is individually savable. Together 140 ms works and 150 ms fails. The check covers 59,049 integer inputs and the Lean proof covers natural times.

The same issue appears in the [1993 siteswap exchange](https://groups.google.com/g/rec.juggling/c/2kWTdtFR06I/m/WEbiIDVd_GsJ). Starting at offsets 0,1,3,5 occupied by A,B,C,D in 71, the two exits 2344 and 2353 both lead to four consecutive deadlines, ordered BDAC and BDCA. The [enumeration](checks/continuations.py) gives 0, 2, 6 and 18 exits of lengths one through four. Every new landing must be no later than the final target slot. This bounds the search without assuming a height cap.

[Research questions, transition tests and physical limits](interventions.md) · [Return to the study index](README.md)
