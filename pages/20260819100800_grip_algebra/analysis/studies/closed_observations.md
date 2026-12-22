# Q31 continued. When an event changes one ball

[Unrestricted observations](signs.md) · [Exact orders](observation_order.csv) · [Checks](checks/observation_order.py) · [Lean parity identity](../lean/Juggling/Signs.lean)

Suppose four active balls change hands or enter flight. In an arbitrary recording even all three-ball time distributions can miss the fraction of time spent mixed. Now put exactly one change of retention between consecutive observations, including the last and first. Give every observation equal weight. Pair measurements suffice. The difference comes from the clock.

## What is observed

Fix $n\ge2$ labelled balls and allow every held set of size at most $c$, where $1\le c\le n$. A record is a nonempty finite closed walk with repetitions and immediate reversals allowed. Count the starting vertex of each step once. In the single model every step flips exactly one bit. In the hybrid model each step flips one or two distinct bits. A pair of flips may be two catches, two releases or an exchange. No hand assignments, routes, minimum flight times or deadlines are imposed.

For every set of at most $r$ labels we know the fraction of visits on which all its members are held. These joint shares determine the entire marginal distribution on each such group by inclusion-exclusion. The observation order is the least $r$ sufficient in the worst case to recover the fraction in ακ. Order zero means that the rules alone fix that fraction. The answer concerns every group up to a size, not the history of one chosen group.

| Capacity | Single | Hybrid |
| --- | ---: | ---: |
| $c<n$ | $c-1$ | $c$ |
| $c=n$, odd $n$ | $n-1$ | $n-1$ |
| $c=n$, even $n$ | $n-2$ | $n$ |

For nine balls with at most two held at once the orders are one and two. With no cap both orders are eight. Restrict a record instead to the two middle levels and the sign is always mixed. That gives order zero even though recovering the actual tour can be difficult.

## Why one change helps

Let $q$ count held balls, $f(q)$ indicate the mixed sign and $z(q)=(-1)^q$. Across one flip the sign of $z$ changes. Around a closed walk its average is then zero. More generally, average the endpoint values of each edge. Every vertex visit contributes once in total, so

$$
Z=\operatorname{mean} z(q)
=\frac{\#(\text{even to even})-\#(\text{odd to odd})}{\text{steps}}.
$$

Here even and odd refer to $q$. [`cyclicBalance`](../lean/Juggling/Signs.lean) checks this telescoping identity for any nonempty cycle of parity flags. Even-sized packets can preserve parity. Merely knowing their total count loses the sign of the correction.

For four balls let $D$ be the sum over the six pairs of the fraction of visits when exactly one member is held. Pointwise the number of such pairs is $q(4-q)$. Substituting $q=0,1,2,3,4$ gives

$$
P_{\alpha\kappa}=\frac D4+\frac{1-Z}{8}.
$$

With one change per step $Z=0$. With two changes allowed, the signed count above restores the same order of observation if it is recorded separately.

For general $n$ put $M_j=\operatorname{mean}\binom qj$. This is exactly the sum of all order-$j$ joint shares. On the allowed ranks,

$$
f(q)=\sum_{j=1}^c(-1)^{j+1}\binom qj - [c=n]\binom qn,\qquad
z(q)=\sum_{j=0}^c(-2)^j\binom qj.
$$

The first expression gives the hybrid upper bounds. If $c<n$, add $2^{-c}z(q)$ to $f(q)$ to cancel its term of degree $c$. If $c=n$ is even, add $2^{1-n}z(q)$ instead. The coefficients of both degrees $n$ and $n-1$ cancel. For odd $n=c$ the top coefficient already vanishes. Take averages. The adjustment costs nothing when $Z=0$ and is known when signed packet totals are supplied.

## Why fewer observations can fail

Each construction compares two walks of the same length. Use a common cyclic binary Gray code on the indicated coordinates, with all remaining bits zero. One explicit order visits $i$ XOR $\lfloor i/2\rfloor$ for increasing $i$ from zero through $2^m-1$ in dimension $m$. Incrementing $i$ changes a trailing block of bits, which becomes a single changed bit after XOR. The closing edge flips the highest bit, and successive bits of $i$ can be recovered from the top down.

For a positive single order $r$ in the table, use $r+1$ coordinates. At each vertex with last bit zero, insert a step flipping the last bit and an immediate return if the first $r$ bits have even parity. In the second walk insert the same excursions for odd parity instead. The added visits fill opposite parity classes of the first $r$ coordinates with the last bit free. Any smaller observed group misses a coordinate whose flip pairs the extra visits. Only the even class contains the empty set. When the all-held vertex is reachable here, $r=n-1$ is even and that vertex also belongs to the even class. The mixed shares differ.

If the hybrid order is higher and $c\ge2$, use $c$ coordinates. Within each parity class pair every vertex with the vertex obtained by flipping bits one and two. In the first walk insert one out-and-back excursion per even pair, in the second one per odd pair. The extra visits fill the respective parity classes exactly once. Every proper subset of these $c$ coordinates has identical observations. The active homogeneous vertices among the extra visits all have even parity. For $c=1<n$ compare alternating the empty set and one singleton with alternating two different singletons. This proves the remaining lower bound.

## How large can the error be?

For two hybrid traces agreeing through the single order, suppose the fraction of two-bit steps in each is at most $\delta$. Then $|Z|\le\delta$ in each trace. Subtract the adjusted formulas. The absolute difference in mixed shares is bounded by

$$
\begin{cases}
2^{1-c}\delta & c<n,\\
2^{2-n}\delta & c=n\text{ even},\\
0 & c=n\text{ odd}.
\end{cases}
$$

For $c\ge2$ in either nonzero case the paired excursions above attain the bound at $\delta=1/3$. They add $2^{c-1}$ steps to $2^c$ common steps. Repeating the base cycle $b$ times and the excursions $a$ times gives $\delta=a/(2b+a)$ for any rational fraction below one. This construction allows bursts and reversals. It establishes no corresponding extremum for a fixed siteswap.

For unequal visit lengths the unweighted parity cancellation need not hold. A common one-bit tour of the allowed states can spend extra time at the vertices of either parity class of a subcube. This reproduces the unrestricted ambiguity without adding any two-bit step. For example, on the four-cube double the dwell at every even vertex in one recording and every odd vertex in another. Every triple has the same distribution but the mixed shares are 5/6 and 11/12.

## Limits of the result

This is a written derivation for the specified observation protocol. The [prior-art review](overlap.md) explains the known Boolean and graph identities it uses. The [finite check](checks/observation_order.py) solves for the target as a rational combination of the binomial moments averaged at edge endpoints. It also checks the lower bounds on actual labelled walks, including the wraparound step and all lower-order joint observations. The table covers all 77 choices of $n,c$ from two through twelve balls. The numerical checks supplement the proof. Only the cyclic parity identity in this extension is formalized in Lean.

The [scheduled model](scheduled_shares.md) gives sharp time-weighted orders and explicit routed witnesses for common dwell and bounded hand capacity. Whether an individual abstract walk admits a prescribed route and timing remains a separate question.
