# What does a timing record determine?

[Research by question](open-results.md) · [Register](questions.csv) · [Open work](backlog.md)

Two five-prop performances can have the same hand clock and exactly the same distribution of flight durations for every prop and hand. One still contains a kind of wait absent from the other. The difference is visible to an observer counting intervening catches. The [construction below](#returns) uses seven timing phases.

All holds here use a specified binary criterion, with the new state applying at an event. [Direct grip](criteria.md) is the default. Changing the criterion can move the endpoints. A ball guided by an air stream may be free of grip throughout. Neither the bit nor a successful timing test establishes perceived harmony.

## Deadlines

### What one slot buys

For Q11–Q14 take one release per slot. Each task is an eligible label, and serving it means releasing it. Assume every choice is available, with no route, flight or regrip restriction. Replacing a task index with its label in either direction now preserves every window count. With restricted eligibility a valid performance still supplies a task schedule, but a proposed schedule may fail on the hands. A packet serving two labels at once need not satisfy the single-server bound. Two tasks due every slot already show the difference.

For integer periods use ages starting at zero, counting consecutive missed slots. Reset the chosen task and increment the others. Reject any age reaching its deadline. The product of the deadlines bounds the number of states. An infinite path repeats a state within that many steps plus the initial state. Repeating the intervening actions is safe across the seam. This argument bounds existence, without minimizing the period.

[Fujiwara and coauthors, definition and Theorems 3–5](https://arxiv.org/pdf/2611.10624#page=3) require at least l services in every block of ceil(lA) slots for a real deadline A. Their density-5/6 theorem supplies a period below 2^(n+1) for n tasks under its hypotheses. Checking only the rounded first deadline fails. One service every three slots passes the first test for A = 5/2 but can miss the second in five slots.

For a proposed q-slot cycle let a task occur c > 0 times. From each occurrence measure D(l) to the l-th subsequent occurrence on the repeated line. The worst window starts immediately after a service. Thus require D(l) ≤ ceil(lA). Necessarily q ≤ cA by taking l through multiples of c. Given this rate condition it suffices to check 1 through c at each start. Adding c to l increases D by q and the ceiling by at least q. For A = a/b with positive integers, [Lean](../lean/Juggling/Deadlines.lean) checks this induction using the exact test b(D−1) < la. The occurrence model and rate necessity are written arguments.

### A forced vacancy in the middle

[Conjecture 2 and its reported refutation](https://arxiv.org/pdf/2611.10624#page=3) concern a proposed threshold of 37/42 at minimum period six. Take the [listed candidate](https://isitsolved.com/journal/2611.00431/kawamuras-minimum-period-density-conjecture-for-pinwheel) with deadlines

~~~text
6  7  7  7  7  13  27  35  3072
~~~

The density falls short of 37/42 by exactly 1/12,579,840. Consider any service of the last task with 24 days of history. Day zero is blank for the first eight tasks. Any other services of the ninth in the surrounding window can be replaced by services of the first eight, since extra services cannot hurt them. Test every deadline window fully contained in these 49 days.

- [Julia](checks/frontier.jl) starts with zero ages, branches over all eight services on ordinary days and advances every age on day zero. Equal deadlines allow their four ages to be sorted after each transition. It keeps every distinct state after this sorting. The last layer is empty.
- [Ruby](checks/frontier.rb) grows two halves from their outside edges. A smaller age vector can copy every continuation of a larger one. Sorting and matching the equal-deadline tasks preserves this order. Ruby keeps just the minimal vectors. For left and right terminal ages x and y the cross-boundary condition is x+1+y < deadline. These ages count runs truncated at the window boundaries. Match the four interchangeable tasks in opposite sorted order. If a smaller and a larger age are matched to another pair in the same order, swapping partners cannot increase their larger sum. Repeating removes every such alignment.

Both computations find a feasible centred word at radius 23 and none at 24. This proves exclusion for any finite ninth deadline, since it forces arbitrarily late services. Radius 23 only witnesses finite feasibility. The minimality statement concerns symmetric windows. [Lean](../lean/Juggling/Deadlines.lean) verifies the common-denominator arithmetic, the crossing inequality and the exchange step. The search itself is computational evidence from two implementations.

## Durations

At a fixed time let each label choose independently from its nonempty set of admissible offsets. Count labels held for every choice and those held for some choice. All assignments keep at least k held and at least k free precisely when the first count is at least k and the second at most n−k. [PhaseBand](../lean/Juggling/PhaseBand.lean) constructs both extremes and proves monotonicity at arbitrary depth. Quantifying over time commutes with quantifying over complete independent shifts. Simultaneous endpoints use the chosen half-open rule. A stationary row has one value. A shared shift only translates a periodic trace, so the independent test may be too strong for it.

For a one-label edit test the disputed times only. There the other n−1 labels must include at least k held and k free for both versions to fit. For a cube of r independently flippable bits the same argument leaves n−r ≥ 2k. See [the cyclic argument](harmonization.md) for the corresponding gap histograms. Lean proves the first positive surplus given that decomposition.

### The pivot can lose

Use isolated changes in the deepest odd band. Write d for twice the phase radius, the shortest gap between different labels. Give each label the same floor in both directions, allowing different labels to have different floors. This special case already tests a universal claim about unequal floors.

- At three labels use period 12 and floors 4, 4, 1. Repeat ABCABC with gaps two, alternating catches and releases. All individual durations are six. A pivot with two paired excursions needs four boundaries and at least 4+1 inside the pairs. It cannot reach d = 2. Three is the smallest nontrivial odd case. To see optimality, d > 2 would force at least four boundaries. Eight or more changes would already cost more than 12. With six changes each label occurs twice at opposite parities. If two occurrences are adjacent, removing them leaves four alternating positions paired across parities, forcing another adjacent pair in the original six. This gives the excluded pivot case. Without any adjacency six boundaries cost more than 12.
- At five labels take period 18 and floors 6, 6, 6, 1, 1 for A through E. Catch on even event indices, starting at index zero.

~~~text
event   A  D  D  B  C  A  E  E  B  C
time    0  2  3  5  7  9 11 12 14 16
~~~

The three long rows have durations nine. D and E each have a one-unit excursion. Here d = 2. Equal spacing gives only 1.8. For d > 2 charge the gaps after each label. Each long row contributes more than four since each of its two or more gaps either crosses a boundary or costs at least six. Each short row has at least one outgoing boundary and one more gap, contributing more than three. This exceeds 18. A pivot pairs at least two long rows and needs six boundaries, so it cannot attain the optimum either. [Executable checks](checks/test_frontier.py) include the seam.

## Exposure

In the [two-hand model](polytempo.md) let m = n−2 ≥ 1 and write a,b for the times before and after the catch in a release gap. Sum over finitely many complete gaps. The clipped free exposure U counts m+1 free props before the catch and m after it. Put E equal to the sum of min(a,b). Write x₊ = max(x,0). Then

~~~text
U = m Σ(a+b) + Σa
U − (2m+1)E = (m+1) Σ(a−b)₊ + m Σ(b−a)₊ .
~~~

[Lean over the reals](checks/Exposure.lean) proves both identities and the zero condition. One unit of imbalance before the catch costs one more unit of exposure than the same excess after it. The physical interpretation uses constant counts on each subinterval. No integration theorem for arbitrary trajectories is assumed.

On a closed labelled cycle with every flight completed, U is the sum of flight lengths. Therefore the smallest ratio of margin to flight length is at most 1/(2m+1). For **every m ≥ 2**, unequal gaps attain this for every flight. Alternate hands and widths A, mA with A positive. Catch at midpoints. In each short gap catch the release one gap back. In each long gap catch the release 2m−1 gaps back. Each rule maps onto the opposite parity bijectively.

A short-gap return has mA preceding time. A long-gap return spans m short and m−1 long gaps, totalling m²A. Adding half the current width gives exactly 2m+1 times the margin in both cases. Rethrow from the catching hand two releases later. From an even release the label advances 2m+1 positions, then three from the odd release. Two advances total 2n. The n even residues modulo 2n therefore give n separate labels, each with a single odd partner. The [route test](checks/test_frontier.py) checks m from 2 through 20. This construction selects its own widths and destinations. Prescribed routes can exclude it.

## Returns

For Q64–Q65 fix period p and bounds u ≤ K ≤ D on intervening catches. The [release-to-catch permutation](return-order.md) still applies. Track used residues, sum and sum of squares. When appending K at i, reject a used residue (i+K) mod p. Weight the terminal state by the number of prefixes reaching it. Julia directly enumerates the words. Both record p, u, D, mean m, p² times the population variance and multiplicity. There are 2,405 nonempty bins for p from 1 to 6, u in {0,1} and D from 1 to 8. The 34,398 counted words include repetitions across bounds.

At p = 5, m = 3, u = 1, D = 5 the variance numerators are 0, 10, 20, 30, 40, 50, 70 and 80. The hole at 60 matters. Maximizing alone misses it. In general averaging (K−u)(D−K) ≥ 0 bounds variance by (m−u)(D−m). For D > u equality requires only endpoints. The high sites must be invariant under translation by D−u, because their landing residues must fill exactly the holes they left in the all-low permutation. This is possible exactly when p(m−u)/(D−u) is a whole number of orbits of size p/gcd(p,D−u). For integer m in range this follows as soon as the high count is integral, by cancelling the gcd. At D = u the word is constant.

The [exact maximum and joint count](return-spread.md) also handle nonintegral high counts. They use the open ages to compute the number of overtakes at each variance.

### Matching the whole distribution

For Q66 alternate hands, catch one tick after each release and repeat these seven phases. A wait K at i returns in gap i+K, then leaves at i+K+2.

~~~text
gap widths    2 2 2 2 2 2 4
first waits   6 1 1 2 3 6 2
second waits  6 1 3 1 6 3 1
~~~

In each row i ↦ i+K+2 visits all seven phases from any start. The advances sum to 35, swapping hands. After 70 releases all five labels close. Each label visits every phase once per releasing hand. For each such label and hand the sorted flight lengths are 3, 3, 5, 7, 9, 13, 15 and the sorted subsequent holds are 3, 3, 3, 3, 3, 5, 5. The first score has two waits of two per seven releases. The second has none. [The test](checks/test_frontier.py) follows each named cycle. These are separate marginal multisets, with no claim about their pairing or order. The original [three scores](return-order.md) remain distinct.

## Observations

### Unknown phase

Under either fixed [spin rule](poi-windows.md), forget labels, heights and start phase. Identify a complete sign sequence up to cyclic shift. Reflection remains distinct unless a shift already produces it. Across different classes compare every pair of starts. A window tolerates e wrong signs and r known erasures exactly when every such pair differs in more than 2e+r positions. Otherwise erase up to r differences and split the remaining disagreements between two readings.

| Score | Rotation classes | Clean | One known erasure | One wrong sign |
| --- | ---: | ---: | ---: | ---: |
| 53 | 7 | 7 | 8 | 15 |
| 534 | 8 | 7 | 9 | 14 |

Ruby takes the longest circular gaps to the required mismatch. Julia counts mismatches from each phase, including repeated loops. A mid-loop change of rule is outside these libraries.

For the 19 Gravilator examples in group 600/6, [sort whole prop columns](checks/renamed.mjs) over each sampled window. Equal column multisets are equivalent to one common renaming because columns of each type can be paired. Sorting independently at each tick would lose continuity. After identifying whole periods up to rotation and renaming, all 19 remain distinct. The shortest consecutive windows are [89 ticks for held bits and 61 for holders](renamed.json). With names they were [74 and 61](unmarked.json). The search tests the failing length one shorter in both cases.

### Two losses and a timing rule

For any valid marked release word of period at least two with some height above one, choose the gap j before that throw's rethrow. Set just the post-release bit at j to one. The preceding gap contains two catches. Swapping them preserves every post-release count and changes exactly two flight distances by +1 and −1. Erase those two and recovery is impossible even with all counts. A received vector taking one disputed coordinate from each is one error from either. This rules out universal correction of one unlocated substitution. All heights one force every bit to zero. With period one there is no pair of distinct erased indices. [Direct enumeration](checks/test_frontier.py) checks every applicable word through length and height six.

For a fixed event order give action i an inclusive tick window [lᵢ,uᵢ] and require separation gᵢ before the next action. Use t₀ = l₀ and tᵢ₊₁ = max(lᵢ₊₁,tᵢ+gᵢ). [Lean](../lean/Juggling/Deadlines.lean) proves that a feasible schedule exists exactly when every earliest time meets its upper bound. This online choice uses no future window. Equivalently, every lⱼ plus the intervening separations must fit under uᵢ for j ≤ i. Intersect each hand's catch window with its recovery bound after a clap. A shared uncertainty in release times or an alternative ordering requires keeping those cases together. This rule assumes known windows when acting and an open chain. A cycle also needs its closing constraint.

## Reproduction

Run from the analysis directory with the project's pinned Lean, its matching local mathlib build, Ruby, Julia, Node and Python 3.12. The two frontier programs emit identical integer rows. The comparison also checks the [odd-length search](recognition.md). The study suite compares the renaming result with its frozen file.

~~~sh
(cd lean && lake build)
ruby studies/check_proofs.rb "$M"
ruby studies/checks/check_frontier.rb
(cd studies/checks && python3.12 -B -m unittest test_frontier)
(cd studies && python3.12 -B checks/verify.py)
~~~

Set M to the local mathlib checkout. The finite programs use standard libraries and the existing simulator. The Lean dependency checks apply to their named propositions. They do not certify the interpreters, simulator or experimental hypotheses.
