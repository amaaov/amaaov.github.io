# Return times, closed words and filled faces

[Theory map](verification.md) · [Recognition](recognition.md) · [Open work](backlog.md)

## Q01. Which choices change the mean?

Begin with all labels free, or all held. Flip one bit per step. Count through the first subsequent visit to either pure state, including the initial flip. For independent choices with fixed probabilities $p_i>0$ summing to one, the mean is $2^{n-1}$, even when the weights differ.

[ReturnTime.lean](checks/ReturnTime.lean) works on labelled states. Set $u_0=0$ and $Pu(x)=\sum_i p_i u(x\oplus e_i)$. At the corners put $u_{t+1}=0$ and elsewhere put $u_{t+1}=1+Pu_t$. Conditioning on the first choice identifies $u_t$ with the expected hitting time truncated at $t$, with the starting instant eligible. This last probabilistic interpretation is by induction on the horizon. The formalization starts with the finite recursion.

Each flip permutes the cube, so $\sum Pu=\sum u$. The increasing truncated expectations leave at most $2^n$ in total for the two omitted corner terms of $1+Pu_t$. The corner values of $u_t$ themselves are zero. From any bounded vertex the recurrence bounds each neighbour because its weight is positive and all terms are nonnegative. Every vertex is reachable. Lean proves boundedness, passage to the supremum and the first-step equation. In the limit the two omitted terms sum to $2^n$ and are equal by complementation. Each is the required first **return** expectation. With uniform weights, grouping the $q$ held and $n-q$ free choices recovers the [old recurrence](../lean/Juggling/Excursion.lean). Count alone need not suffice for unequal weights.

For probabilities $(1/2,1/3,1/6)$ the waits after flipping the respective labels are $27/10,16/5,7/2$. Weighting these and adding one gives four. If just $s<n$ labels have positive weight, the opposite corner cannot occur. Summing on the reachable subcube now leaves only one omitted term, so the mean is $2^s$.

**Uniform marginals do not suffice.** At three labels, start by choosing uniformly. In a mixed state exactly one label differs from the other two. Flip that label with probability $r$ and otherwise choose uniformly between the others. Symmetry makes every named choice marginally uniform. The mean is $1+1/r$ for $0<r\le1$. At zero the return never happens. For a history-dependent example use $r_j=1/(j+1)$ on the $j$th opportunity after entry. The probability of surviving $k$ opportunities is $1/(k+1)$. The return is almost sure but the mean diverges. A common positive lower bound $\delta$ on every conditional label probability restores finiteness by the chance at least $\delta^n$ of a prescribed path to a corner within each block of $n$ moves.

### History can preserve the mean

Keep the first flip law and let u be the original expected wait from each state with time zero eligible. At every mixed history choose a distribution whose expected next u equals the current u minus one. The distribution may depend on the entire record. At three labels with uniform baseline weights, u is three on every mixed state. Choose the minority label with probability one third. Give the other two thirds to just one of the majority labels, chosen by the previous flips. The mean first return remains four even though a conditional choice can have probability zero.

[Passage.preserved](checks/ReturnTime.lean) proves this for the recursive waits. Write V(t) for the truncated adaptive wait at a history and C for the sum of u over the finite cube. Induction gives

~~~text
0 ≤ V(t) ≤ u
t (u − V(t)) ≤ C V(t).
~~~

At a mixed node the difference at the next horizon is the weighted sum of the child differences. Multiplying by t uses the induction hypothesis. The remaining copy of the difference costs at most C, paid by the one elapsed step. Hence the supremum equals u. The algebra needs only nonnegative weights and the local identity. Interpreting weights as probabilities additionally requires normalization. The [drift criterion](open-results.md) permits cancellation in expectation when finite mean is already known.

## A closed form for each starting grip

Write $X$ for the held set and $p(S)=\sum_{i\in S}p_i$. With the same independent positive probabilities, the expected wait with time zero eligible is

$$u(X)=\sum_{\substack{|S|\text{ even}\\ |S\cap X|\text{ odd}}}\frac{1}{p(S)}.$$

Both corners give zero. To verify the first step, take each nonempty even subset $S$. Its intersection parity changes exactly when the chosen label belongs to $S$. Thus its contribution to $u(X)-Pu(X)$ is $+1$ for odd intersection and $-1$ for even intersection. At a mixed grip, toggle one fixed held and one fixed free member in the **subset**. This pairs the two parities over all even subsets. Omitting the empty set removes one negative contribution, leaving exactly one. Uniqueness follows by propagating an extremum of the difference of two solutions along positive-probability edges to a corner.

After the first flip $i$, the wait is the sum over even subsets containing $i$. Averaging over $i$ gives one per nonempty even subset, or $2^{n-1}-1$ before including the first flip. For $n\ge3$ a less probable first label gives a strictly larger remaining wait. Subsets containing both labels cancel in the comparison. The other terms pair by replacing one label with the other and keeping an odd subset of the remaining labels.

The [Julia method](../julia/formal_derivations.jl) accepts exact positive rational probabilities summing to one and a Boolean grip. It enumerates $2^n$ subsets, so use the count recurrence for large uniform examples. The [tests](../julia/test/formal_derivations_test.jl) check every labelled state at two through six objects against the first-step equations for weights proportional to the label index and against the count recurrence for equal weights. The subset formula is a written proof separate from the Lean convergence result.

## Q02 and Q06. Edges and faces answer different questions

Write $k=s+1$ and assume $2k\le n$. Allow ranks $k$ through $n-k$. A cycle visiting every vertex once needs equally many vertices of each parity. For even $n$ the alternating binomial sum on that band is $2(-1)^k\binom{n-1}{k-1}$ by Pascal cancellation. [Ranks.imbalance](checks/Reductions.lean) checks this sum relative to the sign of the first rank. For odd $n$ the [central levels theorem](https://arxiv.org/abs/1912.01566) gives the cycle. This result imposes no deadline.

For a proposed face, freeze every coordinate outside the varying set. The face is filled exactly when **at least $k$ fixed bits of each kind remain**. Necessity follows by setting every varying bit first to zero and then to one. Sufficiency follows at every intermediate rank. A simultaneous swap can have two legal endpoints and fail this test. Hand assignments can further restrict a legal face.

For $s=0$, [MixedSphere.lean](checks/MixedSphere.lean) proves a homeomorphism for the continuous cube locus $\min x=0,\max x=1$. Subtract $x_0$ from every coordinate and divide by the Euclidean length of the result. The target has coordinate zero fixed to zero and squared length one, a sphere of dimension $n-2$ for $n\ge2$. The inverse subtracts the minimum and divides by the range. The [mean-centered version](README.md#a-filled-square-changes-the-question) uses another hyperplane.

For any buffer, triangulate a cube by ordering its varying coordinates. The simplices are exactly chains of allowed subsets, since the face between the two extremes of any such chain is allowed. With $R=\{k,\ldots,n-k\}$, [Wachs, Example 3.4.3](https://arxiv.org/pdf/math/0602226#page=63) gives a wedge of $b$ spheres of dimension $d=n-2k$, with $b$ the number of permutations having descent set exactly $R$. Hence the reduced integral homology is $\mathbb Z^b$ in degree $d$ and zero otherwise, including the discrete case $d=0$. There is no remaining dimension restriction under this filling rule.

For an independent check, insert a final entry of rank $j$ starting at zero. Sum the old counts for final ranks at least $j$ at a required descent and below $j$ otherwise. [The test](checks/test_foundations.py) compares that recurrence to all descent classes through nine labels and to direct cubical boundary elimination over the two-element field. The latter gives $1,71,701,1301,251$ for ten labels at buffers zero through four and $1189,3499,1849$ for eleven at buffers two through four. The general rank-selection theorem remains external to Lean.

## Q03 and Q04. Recover a word backwards

Fix $p>0$ marked beats and a budget of $b$ balls. Here a zero consumes its own slot. Compute the unique [closed queues](../lean/Juggling/ClosedQueue.lean) in absolute landing times. Going backwards across beat $i$, take the queue at $i+1$ in descending order, append $i$, and remove the target $i+h_i$. This leaves the queue at $i$. With $a$ balls, the removed index is between zero and $a$. Index zero occurs somewhere, since a throw of maximal height lands strictly later than every earlier launch. Add $b-a$ to every index.

Conversely, take **any** word of $p$ digits in $0,\ldots,b$. Subtract its minimum $m$ and use a queue of length $a=b-m$. At each backward step append the current beat, then remove the indicated index and report its nonnegative distance from the beat. Start sufficiently far in the future with any $a$ distinct later targets. After at most $a$ copies all old targets have gone. Every zero removes the largest remaining old target if any remains. [ReverseQueue.flush](checks/Reductions.lean) proves independence of the initial list once there have been that many zeros.

Shifting the construction by $p$ shifts the absolute targets by $p$, giving a periodic queue. Reversing each step gives a valid forward run, and the removed indices recover the original digits. The two constructions are inverse by queue uniqueness and the flush argument. This proves the [marked count](overlap.md) in writing. [Finite checks](checks/test_cut.py) use two initial queues and a separate forward simulation for $1\le p\le6$, $0\le b\le4$. Connecting this bijection to the full Lean enumerator is outstanding.

- The number with at most $b$ balls is $(b+1)^p$. Exactly $b$ gives $A_p=(b+1)^p-b^p$.
- Least period $p$ gives $L_p=A_p-\sum_{d\mid p,d<p}L_d$. Forgetting the origin gives $L_p/p$ for words of least period $p$, or $\sum_{d\mid p}L_d/d$ if repeats count.
- A prime cycle requires distinct queue states before the return. For example, 531 returns only at closure, whereas 423 revisits the ground queue before closure despite least period three. Test each cut directly. Multiplex packets change the inventory and the allowable choices. See the [capacity calculation](recognition.md).
- With an uncertain cut, retain the queue of every compatible rotation and intersect with the observed conditions. A cut is identified only if one phase survives modulo the chosen period. A queue can be determined even with several surviving phases. For 531 the three possibilities are given [here](README.md#the-queue-at-a-cut). For 423 the queues are $(0,1,2),(0,1,3),(0,1,2)$. Physical pickup marks require separate observations.

## Q05 and Q07. What Lean checks

For each beat record two flags, some effective release and some effective catch. Splitting a beat counts their sum in either order. Tying the packets counts their disjunction. [Packets.loss](checks/Reductions.lean) proves that the difference over a list is the number of beats with both flags. Many catches at the same beat contribute just one flag. The [arc argument](README.md#how-many-changes-disappear-at-a-beat) links these flags to the fitted flights. The general Lean proof still needs this link and cyclic list normalization.

[Windows.lean](checks/Windows.lean) checks the [catch-word reduction](../lean/validation/coverings.md) at several distinct levels. The kernel proves zero completions for the reduced five-label ten-catch search and the surplus inequality once the incidence data are supplied. For seven labels at 39 catches, the same four-set occurs five times. Each occurrence has two incident triple windows inside it. Only eight internal triple visits exist, four required and four extra. Ten incidences force adjacent copies, so rotate and rename the first five catches to 12341. This spends one duplicate and leaves seven across both sizes. The executable Lean search returns zero at 35 and 39 catches. It also recovers the 13 normalized five-label words at 13 catches as a positive control. The seven-label computations and the reduction from arbitrary tours are still outside the kernel proof. The separate [feasible witnesses](../lean/Juggling/Certificates.lean) do not require these exclusions.
