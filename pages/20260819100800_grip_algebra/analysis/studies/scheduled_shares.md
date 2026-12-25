# Q31. Which observation limits survive a siteswap?

[Experiment 2](../../../20261221163750_the_mathematics_of_juggling.html#lab-2) · [Unrestricted signs](signs.md) · [Closed walks](closed_observations.md) · [Numerical results](scheduled_shares.csv) · [Lean witnesses](../lean/Juggling/ScheduledShares.lean)

## A first test with three balls

Take `55500` and `50505`. Each ball crosses hands every five beats. Use a common dwell $d$ between zero and two beats, with both endpoints excluded. Each ball is held for $d/5$ of the time in either pattern. Both hands together can retain at most two balls, so κ never occurs.

Sum the three windows of length $d$ over five beats. Consecutive active beats overlap for $\max(d-1,0)$. There are two such gaps in the first cyclic word and one in the second, counting the seam. No triple can overlap. Hence

$$
P_{\alpha\kappa}(55500)=\frac{3d-2\max(d-1,0)}5,\qquad
P_{\alpha\kappa}(50505)=\frac{3d-\max(d-1,0)}5.
$$

At one beat both give 60%. At one and a half they give 70% and 80% with the same three individual shares of 30%. This specializes the [gap calculation](README.md#when-the-hands-are-empty) to a pair with equal labelled marginals. H030 already compares the same two gap lists up to rotation at short dwell. The new question is how much joint information is necessary after the first overlap.

## A twelve-beat witness with four balls

Use alternating hands, capacity two per hand and a dwell of one and a half beats. Brackets release two balls from the same hand. The two words are

```text
[64][64]0044664400
[64]4004[64]604406
```

Keep A and B on one hand, C and D on the other. The release beats are numbered from zero. Only C changes its phase.

| Ball | First word | Second word | Heights in cyclic order |
| --- | --- | --- | --- |
| A | 0, 6 | 0, 6 | 6, 6 |
| B | 0, 4, 8 | 0, 4, 8 | 4, 4, 4 |
| C | 1, 7 | 5, 11 | 6, 6 |
| D | 1, 5, 9 | 1, 5, 9 | 4, 4, 4 |

Every flight lasts at least two and a half beats. The two words have identical joint holding fractions for **every** nonempty proper subset of the four labels. Inclusion-exclusion therefore gives identical distributions for each triple, even if the observer distinguishes all eight configurations of that triple. The temporal order is observable if the observer has a clock and keeps the trace.

| Half-beat counts out of 24 | α | ακ | κ |
| --- | ---: | ---: | ---: |
| First | 6 | 17 | 1 |
| Second | 5 | 19 | 0 |

For $0<d\le1$ the entire held-set distributions coincide. For $1<d<2$ the first distribution minus the second assigns $(-1)^{|S|}(d-1)/12$ to each exact held set $S$. To check this, list the twelve consecutive packet pairs including the seam. Their unions in the first word contain each even set once more and in the second each odd set once more. Each hand has the same packet histogram in both words. Single-packet intervals therefore cancel. Summing over supersets cancels the difference for every proper group, leaving an absolute mixed-share gap of $(d-1)/6$.

### Why twelve beats are necessary in this class

Fix four labels permanently divided two per hand. Allow alternating packets, rests and positive flights with $1<d<2$, without continuous holds. Compare two records with the same labelled hand period $P$. Suppose all proper joint shares agree but the mixed shares differ.

Make a bipartite graph with four possible packets on each side, including the empty packet. Each consecutive pair of opposite-hand packets is an edge. A period is a closed walk of length $P$. Its edges have multiplicities, every vertex has even degree, and its used edges are connected. Observing just one hand determines its packet histogram because each nonempty packet lasts $d$ and the same hand acts only every second beat. Thus both walks have the same single-packet contributions. For the remaining overlap intervals each edge specifies a unique held set and has duration $d-1$.

The difference in edge counts must alternate in sign with the size of the held set. Indeed, summing over either value of any omitted bit gives zero, so flipping that bit negates the difference. Its absolute value is a positive integer $k$ on all sixteen edges. Remove the common edge multiplicities from the two graphs. Each remainder has eight edges with multiplicity $k$, comprising two disjoint four-cycles. One remainder joins packets of like parity and the other joins packets of unlike parity.

The common multigraph must have even degree at every vertex. If it has just two edges, they are parallel. They can connect the two components of only one remainder because an edge lies inside a component of the other. A nonempty bipartite graph with all degrees even has an even number of edges. Thus at least four common edges are necessary, giving $P\ge8k+4\ge12$. The two words attain the bound. This proof assumes the same fixed partition of labels and equal period in both words. It gives no minimum for crossing throws or variable dwell.

### How high do the throws have to go?

Keep this four-ball partition, alternating slots and $1<d<2$. Require a genuine flight at every nonempty slot and at least four beats between successive throws of each ball. This excludes both a continuous two and a flying two. Six is the smallest possible upper bound on the heights for a separating pair. All heights are even because the balls stay on their assigned hands. Below six, every height must be four. Every label then repeats after four beats, so both schedules admit a common four-beat period, contradicting the twelve-beat bound. The two words above attain both minima simultaneously. Each label even keeps a constant height.

The same parity difference occurs for `[64][46]0048664000` and `[64]600406[46]4008`, with half-beat counts $(8,15,1)$ and $(7,17,0)$ at $d=3/2$. This is a second realization of the same obstruction. The height-six pair improves the height ceiling and removes variation within each label.

### One empty beat or two?

Under the same assumptions and a height ceiling of at least six, a maximum run of two empty beats still allows both words above. The exact required order is four. With at most one successive empty beat, the exact order drops to two, even if the height ceiling is removed. With no empty beats it is zero.

To prove the middle case, all four balls could be held together only after overlapping the windows of two consecutive double releases. Each such double uses both balls of its hand. That hand has nothing to release two beats later, so two consecutive doubles force two consecutive rests. Hence κ is impossible when rests must be isolated.

Let $p_A$ be the individual share for A, and $p_{AB}$ the joint share for its hand's pair. Define the others similarly. Windows on the same hand are disjoint between successive beats of that hand. Thus the fraction $q$ of empty beats is

$$
q=1-\frac{p_A+p_B-p_{AB}+p_C+p_D-p_{CD}}{d}.
$$

Each isolated rest lies between releases two beats apart and leaves $2-d$ beats with neither hand holding anything. Hence $P_\alpha=(2-d)q$ and $P_{\alpha\kappa}=1-(2-d)q$. Only the two within-hand pairs are needed alongside the singles.

For sharpness compare `4` and `4[44]40`, relabelling within each hand to respect the partition. Every individual share is $d/4$. The mixed shares are $1$ and $1-(2-d)/4$ because the second word has one rest in four beats. With no rests, $q=0$ always. These conclusions concern time shares with a known assignment to hands. They do not reconstruct the order of the throws.

### Why triples add no information here

Keep the twelve-beat period and allow only heights four and six. Each ball must repeat one height, since the only decompositions of twelve are three fours and two sixes. Each hand has two phases for a four and three for a six. With fixed labels and a fixed origin there are $5^4=625$ schedules. Periods dividing twelve are included. A rotation or relabelling can give a different schedule.

The [enumeration](checks/packet_phases.py) at $d=3/2$ counts distinct vectors of joint shares up to each group size. The last column counts vectors through triples that still allow different mixed shares.

| Maximum run of rests | Schedules | Singles | Through pairs | Through triples | All | Ambiguous after triples |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 4 | 1 | 1 | 1 | 1 | 0 |
| 1 | 108 | 8 | 13 | 13 | 13 | 0 |
| 2 | 547 | 16 | 53 | 53 | 57 | 4 |
| 3 | 619 | 16 | 61 | 61 | 65 | 4 |
| 4 | 625 | 16 | 62 | 62 | 66 | 4 |

There is a direct proof of the equality of the pair and triple columns for every $1<d<2$. The individual shares $d/h$ determine the four heights. In a triple take the two labels on the same hand. If they repeat the same height, their windows are either identical or disjoint, discernible from their joint share. The triple time is then a known pair time or zero.

If the two heights differ, the two releases coincide exactly once per twelve beats. Indeed, on the hand's six turns one label repeats every second turn and the other every third. The opposite-hand label matches the height of one of them. Its phase relative to that matching label is fixed. It either overlaps every release of that label for $d-1$ beats or misses every one. Their pair time tells which. The triple share is therefore $(d-1)/12$ or zero. This argument depends on the two available heights and gives no such identity for arbitrary words.

## The general bound for scheduled contacts

Let $n\ge2$ be the number of active labels and $C\ge1$ the simultaneous capacity **per hand**. Each scheduled slot belongs to a hand and an integer beat. A throw of height $h$ arrives in the target hand $d$ beats before its next release, giving flight $h-d>0$. A literal noncrossing hold of height two retains the ball until the next slot. Count half-open intervals in a full labelled period, including the seam. Let $0<d<2$. Periods and heights are unbounded in the theorem. Empty beats are permitted.

The data are the fraction of time all members of each group of at most $r$ labels are held, with the other labels unrestricted. The target is the fraction of time spent mixed. The observer knows $n,C,d$ and the timing class, without being given the word or event sequence. Let $m$ be the following upper bound on the number held.

| Allowed schedules | $m$ |
| --- | --- |
| Alternating hands, flights only, $0<d\le1$ | $\min(n,C)$ |
| Alternating hands, flights only, $1<d<2$ | $\min(n,2C)$ |
| Alternating hands with literal twos allowed | $\min(n,2C)$ |
| Synchronous pairs every two beats | $\min(n,2C)$ |
| Mixed asynchronous and synchronous slots | $\min(n,2C)$ |

For every row the least sufficient order is

$$
r=\begin{cases}
m & m<n,\\
2\lfloor n/2\rfloor & m=n.
\end{cases}
$$

There is zero mixed time for zero or one ball. With nine balls and one slot per hand, the required order is one in the first row and two in the others. With capacity two per hand those numbers become two and four. The order can fall if more information is fixed. For example, with exactly one genuine release every beat, no holds and $n\ge3$, mixed time is always $\min(d,1)$, so order zero suffices.

### Upper bound

Short alternating dwell gives disjoint windows at different beats. The other classes use the total hand capacity. For $m<n$, κ is impossible. Inclusion-exclusion for at least one held ball stops at order $m$. For $m=n$ subtract the all-held term. The coefficient at degree $n$ cancels for odd $n$, as in the [unrestricted calculation](signs.md#which-joint-time-shares-suffice). This step reuses that calculation.

### Sharpness with routed throws

Set $r$ to the claimed order. Make two schedules, each with $2^{r-1}$ blocks of length $L=12+2(n-r)$. On the first $r$ labels, use one block per even subset in the first schedule and one per odd subset in the second. A selected label gets an optional slot. The next slot of each label fixes its height, including across the seam.

1. For alternating hands, assign the first $\min(C,r)$ labels to one hand with a compulsory release at beat 0 of each block. Assign the rest of the first $r$ to the other hand at beat 1. Selected labels have a second release four beats after their own compulsory release.
2. In the literal-hold version the optional slot instead holds the ball for two beats and releases it six beats after the compulsory release. There is positive flight to and from this extended grip.
3. For synchronous words split the first $r$ labels as evenly as possible across the hands. Both groups release at beat 0 and selected labels release at beat 4. In the hybrid version add a compulsory asynchronous release of the first hand's group at beat 8. Use synchronous frames at 0 and 4, with single beats elsewhere.
4. Each of the remaining $n-r$ labels releases once per block at its own even beat starting at 10. Its next release is $L$ beats later. All these intervals are common to both schedules.

Every consecutive gap is even. Each throw returns to the same hand and all genuine flights have height at least four. Slots balance separately for every label by construction. The compulsory windows are disjoint from the optional region, and different groups on the same hand never exceed capacity. For $r\ge2$ each variable label is selected equally often in both schedules, so even its multiset of heights agrees.

In the optional region each label has a fixed time window when selected. The length $w$ common to all these potential windows is $d$ for coincident releases, $d-1$ for staggered releases on two hands, and respectively $d+2$ or $d+1$ with literal holds. The staggered flight-only construction uses two hands only when $d>1$. Thus $w>0$. Outside the common intersection at least one bit is invisible. Flipping that bit pairs opposite-parity subsets without changing what is seen. The same cancellation works at every time for any observation of fewer than $r$ labels. During the intersection the even schedule contains the empty set once and also the all-held set once if $r=n$ is even. The odd schedule has neither. The odd minus even mixed share is therefore

$$
\frac{(1+[r=n])w}{2^{r-1}L}.
$$

This proves necessity. It also distinguishes exact identification from robustness. The guaranteed gap in this particular family shrinks with order, and a recording of finite precision can miss it.

## Evidence and limits

[Lean](../lean/Juggling/ScheduledShares.lean) checks `Recorded`, per-hand capacity and the counts for both examples at $d=3/2$. For the fives it also checks the height words and the profiles at $d=1$. The multiplex certificate uses explicit labelled actions. The [animator tests](../../../shared/holding/tests/scheduled_shares.test.mjs) check how the bracket notation maps to the observed groups. The period lower bound and general construction are written proofs.

[The generator](checks/packet_words.mjs) and [independent interval checks](checks/scheduled_shares.mjs) cover $2\le n\le10$, $1\le C\le n$, all four modes and six dwell values from 0.5 to 1.75 in quarter beats. Each of the [1,296 rows](scheduled_shares.csv) represents two schedules. The check compares all labelled joint counts using integers, enforces flight and capacity, and checks the predicted gap. In every setting the site's parser, landing queues and per-hand throw functions reproduce the routes up to renaming. The frame check warms up for one period and checks that every labelled queue returns to its starting state after another. In 894 settings both words also pass through the site's full scheduler (`full_scheduler=1`), with the same events as the frame check. In 336 of those settings, through five balls, every quarter-beat midpoint is checked against the animation's occupancy function. The remaining 402 schedule pairs exceed the two-pass budget of the scheduler's 2,000-step loop. They use the frame check and direct interval calculation (`full_scheduler=0`). These are parameter settings with repeated words across dwells.

Feasibility here means a valid periodic hand and ball schedule. Neither the construction nor the animator measures collision clearance, reach, release speeds or a person's ability to perform it. [Allowing crossings](recognition.md) lowers the height ceiling needed for a four-label witness to five and changes the isolated-rest result. A realistic height ceiling may rule out the long block witnesses. Historical priority for the new derivations has not been established.
