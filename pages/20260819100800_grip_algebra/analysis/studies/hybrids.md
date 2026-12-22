# Three changes and three clocks

[Experiment 18](../../../20261221163750_the_mathematics_of_juggling/experiments/hybrid_clocks/en.html) · [Row counts](hybrid_rows.json) · [Clock measurements](hybrid_clocks.json) · [Lean](../lean/Juggling/Hybrid.lean)

A pair of rows can share every height without sharing a landing schedule. A pair of clocks can look independent even when a third contact is impossible. In both tests the observation that resolves the ambiguity involves three entries.

## Q25. Multipliers, prime powers and radicals

Take a positive period $n$. Use each height $0,\ldots,n-1$ exactly once. Index from zero. The height $h(i)$ and landing $L(i)=i+h(i)$ must both permute the residues modulo $n$. This is an orthomorphism in the landing convention. The mean is $(n-1)/2$ balls per row. Summing the landing equation forces the sum of all heights to vanish modulo $n$, excluding every even period. This restriction applies only to this inventory.

For $h(i)=ai+b$ both permutations exist precisely when $a$ and $a+1$ are units modulo $n$. [Lean](../lean/Juggling/Hybrid.lean) proves this directly for `Siteswap.Vanilla`. From the first two heights one recovers $b=h(0)$ and $a=h(1)-h(0)$ modulo $n$. A unique parameter for a given affine row differs from a period having only one admissible multiplier.

For each prime power $p^e$ exactly the two residue classes $0,-1$ modulo $p$ are forbidden. Combine the local choices by the Chinese remainder theorem. The count of slopes is

$$M(n)=\prod_{p^e\parallel n}p^{e-1}(p-2).$$

This is the linear count recorded in [Wanless's survey, section 6](https://users.monash.edu.au/~iwanless/papers/transurveyBCC.pdf#page=11), with the landing multiplier shifted by one. For $n>1$ a unique admissible slope occurs only at 3. The integer radical $\operatorname{rad}(n)=\prod_{p\mid n}p$ determines the allowed residue classes. Each lifts $n/\operatorname{rad}(n)$ ways. For example, 9 and 15 both allow three slopes, respectively 1,4,7 and 1,7,13. Prime powers matter again for changes of the row.

## Q26. The number of three-position changes

Fix the starting beat and count all valid words at Hamming distance three with the same inventory. Write $D(h)$ for this number. Positions remain marked, including the rest. The two-position alternative fails because the reassigned throw at the first beat can hit neither vacated destination. Three reassigned heights must form a cycle.

Let the new height at $i$ be the old height at $j$, the new one at $j$ come from $k$, and the new one at $k$ come from $i$. Each new landing must be the one belonging to the third position. Thus an ordered pair $i\ne j$ forces

$$k=j+h(j)-h(i),\qquad h(k)=i+h(i)-j\pmod n.$$

The first identity fixes $k$. It differs from $i$ by injectivity of $L$, and from $j$ by injectivity of $h$. The second identity suffices because the three sums agree in total. Every successful cycle occurs at three choices of its first position. In particular $3D(h)\le n(n-1)$.

For an affine row translate $i$ to zero and put $d=j-i$. The third beat is $(a+1)d$. Substitution leaves the single congruence $(a^2+a+1)d=0$ modulo $n$. Set $g=\gcd(n,a^2+a+1)$. There are $g-1$ nonzero choices for $d$ and hence

$$D(h)=n(g-1)/3.$$

Exactly $g-1$ changes move the rest, since we may start such a cycle uniquely at the original zero. Overlay the two rows on separate self-returning hands. With different rest positions there are two solo beats and $n-2$ simultaneous pairs. With coincident rests there is one silent beat and $n-1$ pairs. Pooling both streams into a single hand of capacity two gives a multiplex schedule. Each positive entry here is a throw, including a two. The independent streams validate the slots with immediate rethrows. There is no reach or trajectory test.

### Which primes reach the ceiling?

For a prime $p>3$, the roots are exactly the two nonidentity cube roots of unity if $p\equiv1\bmod3$, and there are none if $p\equiv2\bmod3$. This follows from cyclicity of the multiplicative group of a prime field and $(a-1)(a^2+a+1)=a^3-1$. Each root lifts uniquely to each power. Indeed adding $t p^e$ to a root modulo $p^e$ changes the quotient of the polynomial by $p^e$ by $(2a+1)t$ modulo $p$. That coefficient is invertible since $(2a+1)^2=4(a^2+a+1)-3$. At 3 every allowed $a=1+3t$ instead gives $3(1+3t+3t^2)$, divisible by three exactly once.

For odd $n>1$ the largest affine $g$ is the product of all full prime powers with $p\equiv1\bmod3$, multiplied by 3 once if $3\mid n$. Local maxima can be realized together. Thus 7 has two extremal slopes, 2 and 4, while 49 has two fully extremal lifts among 21 slopes. At 91 there are four fully extremal slopes. At 9 and 27 the maximum $g$ stays at three.

### Every row attaining the bound is affine

Subtract the constant $h(0)$ from every height modulo $n$. This relabels heights and translates every destination, preserving the number of changes. In the normalized row, equality $3D=n(n-1)$ means the two identities for $k$ hold for every ordered pair. They hold on the diagonal as well. Hence

$$h(L(j)-h(i))=L(i)-j.$$

Setting $i=0$ gives $h(L(j))=-j$ and setting $j=0$ gives $h(-h(i))=L(i)$. Both arguments cover the entire group, independently. Consequently $h(x+y)=h(x)+h(y)$ for every pair, forcing $h(x)=xh(1)$. The converse follows from the count when $g=n$. Full saturation is therefore possible exactly at odd lengths with no factor 9 and no prime factor congruent to 2 modulo 3. If there are $s$ distinct prime factors congruent to 1 modulo 3, precisely $2^s$ normalized rows saturate.

This classification concerns the entire upper bound. [Allsop and Wanless, Theorem 3](https://arxiv.org/pdf/2103.02153#page=2) address existence of a pair at distance three over finite fields. Even a prime with no affine moves can have nonlinear pairs. Also, the cyclic group of order nine and the additive group of the field with nine elements differ.

## Q27. Nonlinear records and infinite families

For enumeration fix the sole zero at index zero, selecting one representative per rotation. When counting its changes, allow the zero to move and keep the origin marked. [The enumerator](checks/hybrid_rows.py) builds every row of lengths 1 through 13 by tracking available heights and destinations. It checks the degree of every row twice, by ordered extensions and by both cycles on every triple. The odd totals agree with [OEIS A003111](https://oeis.org/A003111). The degree distribution is a separate calculation.

| Length | Normalized rows | Best affine degree | Best degree | Rows attaining it | Rows with no moves |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 1 | 2 | 2 | 1 | 0 |
| 5 | 3 | 0 | 0 | 3 | 3 |
| 7 | 19 | 14 | 14 | 2 | 3 |
| 9 | 225 | 6 | 15 | 6 | 0 |
| 11 | 3,441 | 0 | 6 | 330 | 405 |
| 13 | 79,259 | 52 | 52 | 2 | 633 |

At nine, use `0 1 5 3 4 8 6 7 2`. At eleven, use `0 1 3 5 6 4 8 10 7 9 2`. At each length these rows maximize the number of changes among all marked words, including rotations.

There is a useful multiplication law. For coprime lengths $m,r$ take the componentwise row on the product of the residue groups and identify it with a cyclic row by the Chinese remainder theorem. Both permutations act componentwise. The pair identity for $k$ also acts componentwise. Include diagonal pairs because two distinct beats can coincide in one projection. With $E(h)=n+3D(h)$ this gives

$$E(h_m\times h_r)=E(h_m)E(h_r).$$

Take $r=7^e$ with $e\ge1$ and a saturated row at $r$. Then $E_r=r^2$. The nine-beat witness has $E_9=54$. At $9r$ it yields $18r^2-3r$ changes, exceeding the affine maximum $9r^2-3r$ by $9r^2$. The eleven-beat witness has $E_{11}=29$ and beats the affine maximum at $11r$ by $6r^2$. This gives two infinite families. At 63 the constructed degree is 861 versus 420. At 77 it is 448 versus 154. At 3,087 and 3,773 the computed degrees are 2,116,653 and 1,136,016. Only the affine optima are established at these larger lengths.

The finite checks also cover the slope and prime-power formulas through 1,000. For all affine multipliers at lengths 2 through 45 and at 49, 63, 81 and 91, 24,323,630 directed three-position trials on 464 base rows produce 29,196 successes, 1,432 moving the zero. These trials count the two orientations on each unordered triple once each. The independent checks on nonlinear rows are additional.

**Open.** Is the construction at $9\cdot7^e$ optimal among arbitrary rows? The first unresolved length in this family is 63. A sharper bound would need to control how many ordered pairs fail to extend when exact additivity fails. A separate question asks how many changes survive a specified hand capacity, minimum flight time and permitted grip history.

## Q28. Three clocks at the edge of capacity

Track three separate contacts with phases $\{f_i t+\phi_i\}$ in turns, braces denoting fractional part. Each is held in the half-open interval $[0,d)$ of its own cycle. This is a continuous-time contact model. It imposes neither a common throw grid nor a routing of the balls between hands. Each grip can be tested independently. A capacity of two forbids a triple grip.

Set $f_A=1$, $f_B=\sqrt2$, and write their phases as $x,y$ with zero initial offsets. [The continuous Kronecker-Weyl theorem](https://arxiv.org/pdf/2007.05763#page=1) gives uniform long-run time averages on the phase torus when the rates are rationally independent. The windows used here have boundaries of zero area or volume, so approximation from inside and outside by continuous functions gives the same limits for their indicators.

First set $f_C=1+\sqrt2$ and let $\theta$ be its initial phase. Each pair of rates has irrational ratio. All three pairwise overlaps have limiting time share $d^2$, yet the third phase is exactly $\{x+y+\theta\}$. Within $[0,d)^2$ the density of $s=x+y$ with respect to the original unit area rises as $s$ up to $d$, then falls as $2d-s$ to zero. The triple fraction integrates this triangle over a circular interval of width $d$ starting at $-\theta$.

For $0<d\le1/3$ the interval can miss the triangle entirely. At $\theta=d$ every point in the square satisfies $d\le x+y+d<3d\le1$, so there is no triple contact even at a single instant. At $\theta=0$ the lower half of the square contributes $d^2/2$. Center the interval on the peak with $\theta=1-d/2$ to obtain the maximum $3d^2/4$. Moving any off-center portion toward the peak cannot decrease the area. For $1/3<d<1/2$ the complementary gap has length $1-2d<d$, so every phase gives positive triple time. For $d\ge1/2$ the triangle already covers the circle up to isolated endpoints. Thus one third is the largest common duty fraction admitting an indefinitely safe phase for capacity two in this model.

The [three-sign projection](signs.md#three-objects-and-arbitrary-timing) gives $P_{\alpha\kappa}=3d(1-d)$ because the three pairs each overlap for $d^2$ in the limit. At $d=1/3$ an additional extreme is invisible in pairwise time shares. The probability of no grip equals $1-3d+3d^2-P_3=1/3-P_3$ by inclusion-exclusion. The phase with no triple leaves all three free for one third of the time. The phase with maximum triple leaves them all free for one quarter.

| Rates | Phase 0 | Phase 1/3 | Phase 5/6 |
| --- | ---: | ---: | ---: |
| $1,\sqrt2,1+\sqrt2$ | 1/18 | 0 | 1/12 |
| $1,\sqrt2,\sqrt3$ | 1/27 | 1/27 | 1/27 |
| $1,\sqrt2,\sqrt8$ | 1/18 | 0 | 1/18 |
| $1,7/5,12/5$ | 37/630 | 0 | 53/630 |

The second row uses rational independence. If $\sqrt3=u+v\sqrt2$ for rationals $u,v$, squaring forces $uv=0$. Neither 3 nor $3/2$ is a rational square by prime factorization. The third row is locked because $\sqrt8=2\sqrt2$. Intersect $0\le y<1/3$ with $\{2y+\theta\}<1/3$ and multiply its length by $1/3$. In particular B and C never overlap at phase $1/3$. Square roots by themselves do not establish independence.

### The entire phase envelope

For every duty fraction $0\le d\le1$ let $P_3$ be the limiting fraction of time all three contacts are held in the sum model. The two phase extremes are

$$P_{\min}=\frac{\max(3d-1,0)^2}{4},\qquad
P_{\max}=\begin{cases}3d^2/4 & d\le 2/3,\\1-3d+3d^2 & d\ge 2/3.\end{cases}$$

Fold the triangle onto the unit circle. At circular distance $z\in[0,1/2]$ from its peak at $d$ the density is $\max(0,d-z)+\max(0,d+z-1)$. It decreases until it reaches a plateau. Hence the best arc of length $d$ is centered on the peak, and the worst is centered opposite it. These choices give $\theta=1-d/2$ and $\theta=(1-d)/2$ modulo one. If $d\le2/3$, the best arc ends before the opposite branch contributes and integration gives $3d^2/4$. For larger $d$ its omitted arc has constant density $2d-1$, giving $d^2-(1-d)(2d-1)$. The minimum vanishes up to $1/3$. Above that threshold the complementary arc of length $1-d$ centered on the peak has integral $d(1-d)-(1-d)^2/4$. Subtract this from $d^2$.

At one slider step above the boundary, $d=21/60$, the smallest possible share is $1/1600$. For every $m=0,\ldots,60$ the [integer check](checks/hybrid_clocks.py) divides the phase square into 120 by 120 cells, each split into two equal triangles by the sum of the phases. At the 120 grid offsets these elementary triangles are either wholly inside or outside except for their edges. Both centering phases occur in the grid. All 7,320 offset and duty combinations give the stated extrema. This area test is separate from measuring a finite time trace.

## Q29. A rational clock never quite reproduces the unshifted irrational sum

Take coprime positive integers $p,q$, rates $p,q,p+q$ per common cycle, all phases zero, and $0<d\le1/3$. The triple region is the triangle $x,y\ge0$, $x+y<d$. The orbit lies on lines $qx-py=k$ for integer $k$. Each point on these lines is visited once modulo the period. Indeed the starting turns solve $p j-q i=k$, unique up to adding $(p,q)$ to $(i,j)$, by coprimality.

For $k>0$ the path enters the triangle at $(k/q,0)$ and spends $(d-k/q)_+/(p+q)$ there. Negative indices exchange $p$ and $q$. The diagonal through the origin contributes $d/(p+q)$. Summing the two arithmetic progressions with $r_m=\{md\}$ gives

$$P_3=\frac{d^2}{2}+\frac{r_p(1-r_p)/p+r_q(1-r_q)/q}{2(p+q)}.$$

The excess is positive because $pd$ and $qd$ cannot both be integers for coprime $p,q$ and $0<d<1$. It is at most $1/(8pq)$. At $d=1/3$ it is exactly $1/(9pq)$ if neither count is a multiple of three. If $3\mid p$ it is $1/(9q(p+q))$ and conversely. This is a full-period identity. Short observations can favor either direction.

For successive approximants $q/p$ of $\sqrt2$, at $7/5$ the excess is $1/315$, at $17/12$ it is $1/4437$, and at $1393/985$ it is $1/12348945$. Equality with the irrational limit is impossible for any finite rational ratio under this phase convention. A common time scaling leaves the fractions unchanged. A phase shift can reverse the comparison. With $p=1,q=2$ and phase $1/2$ the rational share is zero while the irrational triangle gives $1/72$. Phase $1/3$ excludes triple occupancy in both regimes at one-third duty.

**Open.** For a finite observation with uncertain start, how long must the trace be before an observer can distinguish two nearby rate triples at a specified time resolution? No finite precision threshold can distinguish an irrational ratio uniformly from all rational approximants using durations alone on a fixed bounded interval. On such an interval each positive-rate window has finitely many moving boundaries, and the total duration changes continuously with the rates.

### Q30. What do three missing heights hide?

Suppose the period, origin, inventory and erased positions are known, with all other heights correct. We observe the throws themselves. A missed catch without a timestamp gives different information. At most two erasures always leave a unique completion by the two-position argument. It also follows that one erroneous symbol is uniquely correctable within this code. These conclusions assume a valid transmitted row.

For three erased positions the same support can carry two changes. Translate one position and its height independently to zero and call the other two positions $j,k$. The forward cycle requires $h(j)=k-j$ and $h(k)=-j$. The reverse requires $h(k)=j-k$ and $h(j)=-k$. Both work exactly when $2k=j$ and $2j=k$ modulo $n$. Thus $3j=0$ and the three positions must form a coset of the subgroup of order three. On this coset $h(i)-i$ must be constant. Conversely those two conditions make both cycles work.

Let $B$ count these cosets, zero if three does not divide the period. Among all triples, $D-2B$ have exactly two completions and $B$ have three, including the transmitted word. The number of ambiguous triples is $D-B$. For every admissible affine row with $3\mid n$, the slope is one modulo three and $B=n/3$. With three positions sampled uniformly without replacement, ambiguity has probability $(D-B)/\binom n3$.

At nine, the linear step one has three ambiguous triples out of 84, all with three readings. The nonlinear record has twelve ambiguous triples, nine with two readings and three with three. For all 225 normalized rows the ambiguity counts are 3, 4 and 12 with multiplicities 57, 162 and 6. The [full distributions](hybrid_rows.json) count position sets separately from possible replacement words. For the larger question of arbitrary siteswaps, repeated heights and unknown cuts, these guarantees need not hold.

The [comparison of Q26 and Q30](overlap.md#words-and-erased-positions) shows when the two counts determine each other. The first loss of information occurs at period nine in one direction and fifteen in the other.

## Checks and boundaries of the proofs

[Hybrid.lean](../lean/Juggling/Hybrid.lean) checks `affineCriterion` for all positive periods, `uniqueMultiplier` for reduced slopes, `tradeCriterion` for the three proposed landing equalities at the normalized support, `saturatedLinear` for a separated sum with two surjective inputs, and `noTriple` on an integer phase grid. The combinatorial reductions to these lemmas, global counts, prime-power argument, product law, continuous-time limits and phase extrema above are written proofs. The enumeration is independent evidence. No claim of historical priority is intended.

[Clock sweep](checks/hybrid_clocks.py) checks all 2,519 coprime ordered pairs through 64 at six duties $1/k$ for $k=3,4,5,7,11,13$. It compares 15,114 exact rational results against the formula and checks exclusion again at phase $1/3$. To reproduce the last table row at other phases use `rational(5,7,3,phase)` with the phase in sixths. For the radical clocks each endpoint is rounded down to a grid of $10^{-15}$ cycles of A using integer square roots. The triple fraction error from rounding is at most the number of edges divided by the grid scale and horizon, below $2\times10^{-14}$ for the sampled horizons of 10 through 10,000. Finite-time deviation from the limit is separate. At 10,000 cycles, for example, the independent row at phase $1/3$ gives 0.03706666 to eight decimal places. The browser intersects held intervals directly and agrees with all 36 measured fractions to within $10^{-11}$. Its five-cycle picture is a visualization only.

From the studies directory run

```sh
python3.12 -B checks/hybrid_rows.py > /tmp/rows.json
cmp hybrid_rows.json /tmp/rows.json
python3.12 -B checks/hybrid_clocks.py > /tmp/clocks.json
cmp hybrid_clocks.json /tmp/clocks.json
(cd ../lean && lake build && ruby check_protocols.rb)
node --test ../../../shared/holding/tests/hybrid.test.mjs
```
