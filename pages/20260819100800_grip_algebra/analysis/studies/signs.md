# Q31. How much of a grip do you need to observe?

Fix the active objects, time scale and criterion of direct retention as in [Holding Topology](../../../20260819100800_grip_algebra.md). A hand may retain several objects. Two hands retaining one object contribute one bit. A missing observation leaves a set of possible values. A drop can change the scheduled future without changing the present bit.

The [comparison with prior work](overlap.md#what-changes-in-the-observation-problem) identifies the known Boolean expansion behind this result. The [closed-walk analysis](closed_observations.md) changes the answer when the observation clock counts events.

[Assemblies and persistent holds](assemblies.md) asks how the order changes when several labels must change together or when one is held throughout.

## From labels to signs

For the set $H$ of held labels, let $q=|H|$ and $n$ be the number of active labels. The two flags are $[q<n]$ and $[q>0]$, in that order. Joining disjoint groups takes the logical OR of each flag separately. For instance, one completely free group and one completely held group, both nonempty, give a mixed union.

| Sign | Flags | Condition | Number of labelled sets for positive n |
| --- | --- | --- | ---: |
| α (a) | 10 | none held | 1 |
| ακ (ak) | 11 | some held, some free | $2^n-2$ |
| κ (k) | 01 | all held | 1 |
| ∅ | 00 | no active objects | 0 |

At zero objects there is exactly one state, ∅. The [drop study](drop-zero.md) describes how a changing active set reaches it. With active objects an empty held set gives α. At rank $q$ choose $q$ of the $n$ labels. The six mixed sets for three labels all have sign ακ. Nine labels give 510 mixed sets. Keeping only ranks four and five leaves $2\binom94=252$. These counts describe the full binary cube and a specified restriction. A physical protocol can exclude further vertices.

## How many labels change at once?

Count ordered pairs of sets, including simultaneous changes. For $0<h<n$, flip exactly $h$ distinct bits. With rows and columns in order α, ακ, κ the counts are

$$
\binom nh
\begin{pmatrix}
0 & 1 & 0 \\
1 & 2^n-4 & 1 \\
0 & 1 & 0
\end{pmatrix}.
$$

For each choice of bits, flipping is an involution. Both boundary vertices move to distinct interior vertices and those two return to the boundary. All other starts stay mixed. At $h=0$ every vertex stays fixed. At $h=n>0$ the two boundary vertices exchange places and all mixed vertices stay mixed. Multiple changes of the same bit can cancel between observations. The matrix counts endpoint differences, without asserting a route through intermediate corners.

For $n\ge2$ the middle entry at distance one counts each undirected mixed edge twice, giving $n(2^{n-1}-2)$ edges. For $n\ge3$ subtract the size of a spanning tree to get the graph cycle rank. At four labels this gives $24-14+1=11$. Filling the twelve squares is a different operation. See the [filled complex](README.md#a-filled-square-changes-the-question).

## Three objects and arbitrary timing

Write $P_s$ for the fraction of a common observation interval in sign $s$. For each subset $J$, let $u_J$ be the fraction when every member of $J$ is held, regardless of the other bits. Let $D_{ij}$ be the fraction when precisely one of the two is held. Pointwise there are $q(n-q)$ disagreeing pairs, which at three objects is two on every mixed vertex and zero elsewhere. Therefore

$$
P_{\alpha\kappa}=\frac{D_{AB}+D_{AC}+D_{BC}}{2}
=u_A+u_B+u_C-u_{AB}-u_{AC}-u_{BC}.
$$

This also follows by evaluating $q-\binom q2$ at 0, 1, 2 and 3. Simultaneous changes cause no problem. [Lean](../lean/Juggling/Signs.lean) proves the flag projection using the existing sign definition, the pointwise identity and its sum with arbitrary nonnegative integer durations. Integration of the pointwise equality gives the real-time version for measurable traces. No independence or periodicity is assumed.

In the [sum-clock model](hybrids.md#q28-three-clocks-at-the-edge-of-capacity), the limiting single shares are $d$ and the pair shares are $d^2$. Thus the mixed share is $3d(1-d)$ at every phase, with maximum $3/4$ at $d=1/2$. Phase moves time between α and κ. At duty one third the following are exact limiting shares. Each triple is in order α, ακ, κ.

| Rates | Phase 0 | Phase 1/3 | Phase 5/6 |
| --- | --- | --- | --- |
| $1,\sqrt2,1+\sqrt2$ | 5/18, 2/3, 1/18 | 1/3, 2/3, 0 | 1/4, 2/3, 1/12 |
| $1,\sqrt2,\sqrt3$ | 8/27, 2/3, 1/27 | 8/27, 2/3, 1/27 | 8/27, 2/3, 1/27 |
| $1,\sqrt2,\sqrt8$ | 1/3, 11/18, 1/18 | 2/9, 7/9, 0 | 1/3, 11/18, 1/18 |
| $1,7/5,12/5$ | 5/18, 209/315, 37/630 | 106/315, 209/315, 0 | 53/210, 209/315, 53/630 |

For the third row C runs twice as fast as B. Within B's first third of a turn, the condition that the fractional part of $2y+\theta$ lies below one third selects lengths $1/6,0,1/6$. A is independent of that pair in the limiting phase distribution. For the last row the [integer sweep](checks/hybrid_clocks.py) splits five A turns into 2,520 equal pieces. The counts for α are 700, 848 and 636. The corresponding κ counts are 148, 0 and 212. Constancy of the mixed share at these three phases alone does not establish constancy at other phases.

## Which joint time shares suffice?

Suppose the observer knows $n$ and all $u_J$ for groups of at most $r$ labels. The target is the fraction of time in ακ for an unrestricted binary trace. The least sufficient order is $r=2\lfloor n/2\rfloor$. This is a worst-case statement about aggregated shares. It does not reconstruct the order of events.

For $n>0$, subtract the indicator of all held from the indicator of at least one held. Expanding the latter by inclusion-exclusion and averaging gives

$$
P_{\alpha\kappa}=\sum_{j=1}^n(-1)^{j+1}\sum_{|J|=j}u_J-u_O.
$$

The coefficient of the full group cancels for odd $n$ and is $-2$ for even $n$. Zero and one objects always have zero mixed time. To show necessity for $n\ge2$, take the largest even $r\le n$. Split all binary words by parity of the first $r$ bits. Make one trace per class, visiting every word in that class for one tick. Any observation of fewer than $r$ labels misses a bit among the first $r$. Flipping that bit pairs the traces without changing any observed labels. Hence even the entire marginal distributions agree. Both homogeneous words belong to the even class. Its mixed share is $1-2^{2-n}$, whereas the odd class has mixed share one.

At four objects the two traces agree on every triple yet give 3/4 and 1. At nine objects groups through size eight suffice and seven can fail. For either boundary share alone the corresponding order is $n$ for every positive $n$, by splitting on parity of all bits. These constructions allow arbitrary simultaneous packets. A restricted family of scores or continuous single-bit paths could require less information. The [scheduled extension](scheduled_shares.md) treats common dwell, flights, holds and per-hand capacity.

## When the calculator and the animation differ

Compare all 112 entries in [experiment 2](../../../20261221163750_the_mathematics_of_juggling.html#lab-2) over a full labelled cycle at each of five requested dwell times. The animation uses quarter-beat intervals, exact for its scheduled transitions on this grid. The [calculator](../../../../demo/holding_calculator/occupancy.mjs) measures durations at event boundaries and indexes its bins by the number free. Reverse its bins before comparing them to the distribution of $q$. Both use the same local siteswap parser, so the comparison checks timing and projection only.

| Dwell in beats | Different distributions of q | Different shares of α, ακ, κ | Differences hidden by the projection |
| --- | ---: | ---: | ---: |
| 0.50 | 0 | 0 | 0 |
| 0.75 | 43 | 38 | 5 |
| 1.00 | 43 | 38 | 5 |
| 1.25 | 43 | 38 | 5 |
| 1.50 | 43 | 38 | 5 |

Every discrepancy in this panel involves a 1. For a requested dwell $D$, its [animated flight](../../schedule.js) is $\max(1-D,0.5)$ beats and the calculator gives $\max(1-D,0.05)$. At one beat, `441` has α shares of 1/6 in the animation and 1/60 in the calculator. In `[32]1` the shares with exactly one ball held are 1/4 and 1/40. The remaining time has two held and both signs stay mixed. The five hidden cases at each longer dwell are `[32]1`, `41x(4x,3)`, `[43]1`, `[54]21` and `[43]41`. The [comparison](checks/signs.mjs) also checks the game at its seven standard settings and all original signs against the enumeration through ten labels. It uses absolute tolerance $10^{-10}$ for time shares.

## Reproduction

Run `python3 -B checks/signs.py` with Python 3.10 or later in this directory. The [counts](signs.csv) cover 1,398,101 ordered pairs over zero through ten labels, compare the first nine rows to [the original table](../results/algebra.csv), and test every lower-order marginal of both parity classes. The general transition and observation proofs above are written proofs. Only the stated projection and three-object identities are included in the new Lean file.

`python3 -B checks/verify.py` compares the seven game schedules at their original dwell with both Ruby and Julia tables, including the occupancy distribution, its projection to the three shares and cyclic α bout counts. In the equal-time grid of experiment 2 a visited set counts once regardless of repeats. An episode can cross the cycle seam. A duration is weighted by elapsed time. The three statistics answer different questions.
