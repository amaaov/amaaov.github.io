# Q47–Q51 and Q61. How far can one hold move?

The catches of A, B and C fall on beats zero, two and four. Each object stays held for three beats. The cycle repeats every six. Delay A by one beat and two pairs of changes coincide. Delay A another half beat and there is a rest. From beat 1 to 1½ all three are free. From 4 to 4½ all three are held. Each object's own rhythm is intact.

What could be coordinated here? A duration, the placement of a rest, the order of exchanges or the persistence of a sign are different targets. We can measure the latitude around each choice before asking anyone which performance sounds or looks harmonious.

[Q52–Q53. Hands and perception](harmonization-experiments.md) · [Question register](questions.csv) · [Exact examples](harmonization.json)

## Assumptions

1. Fix a positive number $n$ of labelled objects and one criterion of direct retention. Each bit is constant between locally finite changes. Its held set $I_i$ is a union of half-open intervals including the catch and excluding the release. Unknown observations remain unknown. A handoff without a bit change is invisible here.
2. Write $q$ for the sum of the bits. The [signs](signs.md) are 10 at zero, 01 at $n$ and 11 otherwise. For an integer $1\le k\le n/2$, require $k\le q\le n-k$ throughout a chosen passage. Call this interval of counts $B_k$. Its labelled states form the [article's](../../../20260819100800_grip_algebra.md) buffered interior $I_{k-1}$. Only $B_1$ means exactly 11.
3. An elementary event flips one bit. Ties form one packet with no visible intermediate state. The order and buffer arguments below concern isolated events. There is no limit on holding capacity until Q52.
4. A phase shift translates a whole labelled trace, preserving every duration on it. For the tolerance theorems use periodic traces on a continuous clock. Each label may shift by any constant in $[-e,e]$ independently. This quantifies over possibilities without a probability law. Shifting one event alone changes adjacent durations. Shifting everyone equally only changes the origin.

## Q47. What can the other objects decide?

At a time away from other events, let $m$ count the other held objects. Both choices of bit $i$ meet the target precisely when $m$ and $m+1$ belong to the band. Thus

$$W_i^{(k)}=\{t:k\le m(t)\le n-k-1\}.$$

At three objects $W_A^{(1)}=I_B\triangle I_C$. This set may have many components. At every mixed instant exactly two labels have open windows. At either pure sign none does. Integrating gives $\sum_i |W_i^{(1)}|=2|\{t:q(t)\in B_1\}|$ on any common observation interval. This is the [pair identity of Q31](signs.md#three-objects-and-arbitrary-timing) read as available time. The two permitted flips can conflict. From 100, flipping either zero works. Flipping both gives 111.

Suppose a valid trace is edited only on label $i$. The new trace stays in band exactly when the symmetric difference between the old and new held sets lies in $W_i^{(k)}$. Outside that difference nothing changes. Inside it both values must work. This also handles tied endpoints with the half-open convention. An isolated change must additionally avoid other event times.

Moving a single boundary from $a$ to $b$ without crossing another change of its own label sweeps $[\min(a,b),\max(a,b))$. The whole strip must fit. In the opening example the window for A is $[5,6)\cup[0,1)\cup[2,4)$ modulo six. Moving the catch from zero to two lands inside a window but exposes the all-free interval $[1,2)$. Check both swept boundaries when translating a whole hold.

For the whole A rhythm, choose the signed displacement $-3\le x\le3$. Each pure sign lasts

$$L(x)=\min(1,\max(0,|x|-1))$$

beats per cycle. B and C are both free on $[1,2)$ and both held on $[4,5)$. Intersect the first with A's free set. For positive $x$ it opens from the left after one beat of delay, for negative $x$ from the right after one beat of advance. Translation by three complements all bits, so the two lengths agree. Mixed duration is $6-2L$. At $|x|=1$ the sign survives a packet. With B and C three beats apart instead, they always disagree and every A phase works.

## Q48. How many changes are independent?

Let $S$ be a set of labels that may each flip once, in any strict order. Every subset of $S$ can occur as a prefix. All orders stay in $B_k$ exactly when the untouched labels include at least $k$ held and $k$ free. Sufficiency follows from those fixed labels. For necessity take prefixes that make every variable bit free or every variable bit held. On a time interval with changing background the same test applies pointwise for arbitrary assignments.

Put $w=n-2k$. This one width has three uses.

- At most $w$ labels can be independent in that sense. A fixed choice of $k$ anchors of each kind attains it. With initial bits fixed the number of strict orders on those $w$ named changes is $w!$, including one empty order. At $k=1$ this gives 40,320 for ten objects. Changing the anchors, allowing ties or counting all possible histories changes the question.
- A run of like events has length at most $w$, attained by catching from the lower rank or releasing from the upper. Each step uses one rank. At $w=0$ no isolated step survives. At $w=1$ changes must alternate, and one can cycle by catching a new label then releasing an old one. Repeatedly replace the oldest held label by the next in cyclic order to involve everyone.
- From an in-band count $q$ the guaranteed number of arbitrary steps is $r=\min(q,n-q)-k$, with maximum $\lfloor w/2\rfloor$. Each step changes the count by one. Moving toward the nearer forbidden rank attains failure on step $r+1$. For $k=1$ this recovers the article's buffer law. A single object has no mixed start.

At $n=2k+1$ there are $k+1$ admissible next labels at either rank, yet only one can vary independently with fixed anchors. At $n=2k$ an exchange packet can preserve balance. The odd threshold describes motion by isolated changes. The [filled faces](README.md#a-filled-square-changes-the-question) distinguish a set of commuting choices from the number of outgoing edges.

## Q49. How much independent timing error can a phrase absorb?

Write $R_k$ for the largest $e$ for which every allowed translation preserves the band for the entire cycle. An already invalid baseline has no radius. A valid trace that fails under arbitrarily small perturbations has radius zero.

At each time $t$ count labels held throughout the closed interval $[t-e,t+e]$ and labels free throughout it. Both counts must be at least $k$ at every $t$. This criterion is exact. The persistent labels suffice. Conversely, if only $j<k$ must be held at one time, choose a free sample within the interval for every other label and translate it to $t$. Those translations are constants valid for the entire cycle. A single witness time suffices to refute the guarantee. Interchanging held and free proves the other side. The identities of the persistent labels can change with $t$.

This gives a continuous-time calculation even on a tick score. The shortest block of consecutive unit cells with too few persistent labels of either kind determines the answer. If it contains $d+1$ cells with $d\ge1$, sampling both extreme cells requires a span strictly greater than $d-1$. Any slightly larger span works. Hence $R_k=(d-1)/2$. Include the seam. One bad cell means an invalid baseline. No bad block in a whole period means unlimited tolerance.

For a prescribed all-free rest $[a,b)$ to survive at the very same times, every label must already be free on $[a-e,b+e)$. This follows by taking the union of the sample intervals. A maximal rest of finite length $L$ has a common core of length $\max(0,L-2e)$ shared by all translations. The rest in a particular realization can move intact. A rigid common shift preserves its duration. The same argument applies to 01.

### One hold of common length per cycle

Let $0<D<T$. Sort the starts, with multiplicity, and extend by $s_{i+n}=s_i+T$. Set $G_k=\max_i(s_{i+k}-s_i)$. A family of arcs of length $D$ covers every instant at least $k$ times precisely when $G_k\le D$. If a gap exceeds $D$, at $s_i+D$ the old arc has ended and fewer than $k$ later starts have arrived. Conversely take the last start at or before $t-D$. The next $k$ must lie in $(t-D,t]$.

Free arcs start at the same offsets shifted by $D$. The persistent portions of both families lose $e$ at each end. Applying the coverage test twice gives

$$2R_k=\min(D,T-D)-G_k$$

when the right side is nonnegative. A negative value rules out the baseline. The opening example has $G_1=2$ and $R_1=1/2$ beat. A alone could move a whole beat. Independent opposite shifts can consume that same beat twice as fast.

Every elementary start gap appears in exactly $k$ cyclic sums, so $G_k\ge kT/n$. Equal spacing attains the bound. Equality requires every $k$-gap to equal the mean, equivalently the elementary gaps repeat under a shift of $k$ indices by subtraction. Thus at fixed period the best radius over common durations and starts is

$$R_k^*=\frac{T(n-2k)}{4n}.$$

Half duty attains it. At fixed depth the optimum increases with $n$. At the deepest odd band it is $T/(4n)$ and decreases with $n$ at fixed period. There $n=2k+1$ makes $k$ coprime to $n$, forcing equal spacing at the optimum. With a fixed inter-start beat $T/n$ the optimum instead stays at a quarter beat. Extra objects do not determine timing freedom until the clock and the target are specified.

For example, with $n=5$ and $k=2$ the allowed counts are two and three. If $T=10$ and $D=5$, starts two beats apart give $G_2=4$ and a half beat of tolerance, just as at three objects over six beats. A common shift of all five phases can be arbitrarily large.

## Q50. Can the count and separate rhythms recover the margin?

At the deepest odd band, yes, for isolated events. In cyclic order mark just the gaps between consecutive events of different labels. Twice the radius is the shortest marked gap. If there are none the radius is unlimited.

To see why, a sampling interval that crosses changes of only one label leaves $k$ others of each kind fixed whenever it sees both values of that label. A constant interval already meets the target. Cross two consecutive changes of different labels and the directions must be opposite since they alternate. After a catch and then a release the starting $k$ held labels lose one persistent member. After a release and then a catch the free side loses one. The shortest marked gap is the limiting span, with equality safe because an event exactly at the left endpoint has already happened.

Even without the label assignment of the events, form a histogram of cyclic gaps in the count trace and subtract the sum of the separate labels' inter-event histograms. Ignore constant rows. The smallest length with a positive remainder is the shortest marked gap. Adjacent changes of the same label cancel exactly. Every other subtracted gap spans at least one marked gap plus a positive length, so cannot interfere at or below the first marked length. Longer remainders can be negative. A packet can conceal changes from the count. The two-label simultaneous swap has constant count and zero radius.

### A second optimum when individual durations may vary

Suppose every label changes, all events are isolated and $n=2k+1$. Group successive changes of one label into maximal cyclic runs of that label. There must be at least $n+1$ runs. With only $n$, each label would have just one run and hence an even number of flips in it. All runs would begin at the same rank. At the lower rank a label initially held could never start its run, and at the upper rank a free label could never start. Both kinds exist.

Each run boundary costs at least $2R_k$. With exactly $n+1$ runs at least one run also has positive internal duration, since there are at least $2n$ events. Therefore

$$R_k < \frac{T}{2(n+1)}.$$

This strict bound is the supremum. Start with $k$ held. Catch one free label as a pivot. In turn release and recatch each of the original $k$ held labels. Release the pivot. Catch and release each of the other $k$ free labels in turn. Give each paired change a positive internal gap $u$ and share the remaining time equally among the $n+1$ boundaries. The radius is exactly $(T-2ku)/(2(n+1))$. Let $u$ decrease toward zero. At zero the paired changes would vanish.

The gain over equal half-period holds comes from permitting very short excursions of a single object. At fixed $T$, if every individual hold and free run must last at least $T/(2n)$, no gain is possible. A larger radius would make every marked gap strictly longer than that minimum, and every unmarked gap at least that long. The $2n$ or more gaps would exceed $T$. The evenly spaced half-duty construction attains the limit.

## Q51. Where does recovery fail?

With four objects in $B_1$ there is room for a third count. Read one character per beat from the left and repeat. Each score has one change per beat, including the seam.

| Label | First score | Second score |
| --- | --- | --- |
| A | 01000000 | 00000010 |
| B | 11110000 | 11110000 |
| C | 00011110 | 01111000 |
| D | 11111011 | 11011111 |
| Held count | 23232121 | 23232121 |

Each label has the same cyclic rhythm in both scores, up to rotation. Every catch and release time is visible in the count. The missing information is which release belongs to which catch.

In the first score, cells 1 through 3 have no label free throughout. A is held in cell 1 and C in cell 3, while B and D cover all three. No two adjacent cells lose either kind of persistent label. Thus $R_1=1/2$. In the second score every triple retains both kinds, but cells 3 through 6 have no persistent free label. Thus $R_1=1$. Both tests use zero-based indices. The [rotation check](checks/harmonization-survey.mjs) translates complete rows independently and reproduces both thresholds.

The same separation works at every width of at least two. Add $k-1$ permanently held and $k-1$ permanently free labels to lift the pair to $B_k$. For extra width, add permanently held labels. This relaxes the lower bound on the four varying labels while leaving the upper bound at three. The first failures exhibited above are both on the all-held side. This extension allows stationary objects.

For the four varying labels, route A and C back to the left hand and B and D back to the right in both scores. Give each hand two places. A and C never overlap in either nominal trace, so even one place suffices on the left. The free intervals are 7, 4, 4 and 1 beats respectively in both scores, with no transfer. Each hand still fits two under arbitrary independent phase shifts. This [route check](checks/test_frontier.py) concerns occupancy. A common flight ceiling of seven covers both, while the peak count of three excludes two single-place hands. Clearance and physical reach require trajectories.

## Q61. What if a brief excursion must last at least u?

Keep Q50's deepest odd band, isolated changes, period $T$ and all $n=2k+1$ labels active, $k\ge1$. Require every individual held and free interval to last at least $u$, where $0<u\le T/2$. This is a restriction on each label separately. Two different labels can still change much closer together.

The largest independent phase radius is

$$R_{\max}(u)=\max\left(\frac{T}{4n},\frac{T-(n-1)u}{2(n+1)}\right).$$

Write $d=2R_k$. If $b$ gaps cross run boundaries and $i$ stay inside a run, Q50 gives $b\ge n+1$ and activity gives $b+i\ge2n$. Each boundary costs at least $d$ and each internal gap at least $u$. If $d\le u$, then $T\ge2nd$. Otherwise pay $u$ for every gap and at least $d-u$ extra for each boundary. This gives $T\ge2nu+(n+1)(d-u)$. The two cases give the upper bound.

For $u\le T/(2n)$ use the pivot construction with internal gaps $u$ and boundary gaps $(T-(n-1)u)/(n+1)\ge u$. All individual intervals meet the minimum. For larger $u$, equally spaced starts with half-period holds attain the first term. Larger than $T/2$ is impossible for an active label. With no positive floor the limiting value is the strict supremum in Q50.

For three labels over twelve beats, a minimum of half a beat allows a radius of 11/8 beats. Raising that minimum to two beats reduces the optimum to one beat. It stays there all the way to six. The change in slope is a testable property of the score, with no assertion about the shortest hold a person can execute.

[Lean](../lean/Juggling/Coordination.lean) checks the two-case arithmetic for integer ticks in `runBudget`. The run count, real-time argument and attaining constructions are proved above. The [walk test](checks/harmonization.test.mjs) enumerates the three-label grid for periods six through twelve, including waits and the seam. It checks the bound and attainment when the optimal doubled radius is integral.

## Reproduction

Run from the studies directory with Node 22.14 or newer.

```sh
node --test checks/harmonization.test.mjs
set -o pipefail
node checks/harmonization-survey.mjs | cmp - harmonization.json
```

[The record](harmonization.json) distinguishes an invalid baseline (null), zero margin and unlimited margin. The survey rotates all labelled binary traces at $(n,T,k)=(3,4,1),(4,3,1),(4,3,2)$. Integer translations with spread at most $d$ can select any combination of samples in a block of $d+1$ ticks. This verifies the block test independently of its persistent-label calculation. The half-open argument in Q49 connects the integer search to real time.

The arc comparison includes repeated starts, all sorted start lists on eight ticks for two through six labels, all nontrivial integer durations and every admissible depth. The central walks include waits and repeated labels. The cube search measures distance from forbidden states through ten labels and enumerates orders for a fixed choice of anchors at every depth. These checks cover finite domains. The [Lean companion](../lean/Juggling/Coordination.lean) proves Q47 for three labels, the Q49 independent-choice equivalence for k = 1 and the Q61 integer budget. The remaining arguments are written proofs.
