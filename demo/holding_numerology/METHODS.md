# What can a number tell us about a catch?

Adapted from Grip arithmetic, Number studies 02. See the [interactive lab](arithmetic.html) and [two-height and inverse results](README.md).

Start with three short scores. Their initial written durations, object counts and digit sums agree. Multiply every height by a positive integer k without moving its release slot. A closed result uses k times the original inventory.

| Original | Height sum | Props at k = 1 | Digital root | Allowed residues of k modulo 5 |
| --- | ---: | ---: | ---: | --- |
| `55500` | 15 | 3 | 6 | 0, 1, 2, 3, 4 |
| `34512` | 15 | 3 | 6 | 0, 1, 2, 3 |
| `53403` | 15 | 3 | 6 | 0, 1 |

Residue zero means 5, 10, 15, … The missing row with exactly three allowed residues is mathematically impossible. Section 5 explains why.

## 1. The unit of time

Write $T$ for elapsed base ticks and $S$ for the sum of all action heights, including every member of a multiplex. Let $P$ denote the full frame over which the named hands repeat. For an ordinary odd-length word, $P=2T$. In the full graph, each positive action starts at a vertex (tick, hand) and points to its scheduled return. Height zero occupies time but contributes no action.

Let $D_{t,u}$ be the number of returns minus the number of planned outgoing actions at tick $t$ in hand $u$. A closed action schedule requires $D=0$ everywhere. This is also sufficient at this combinatorial resolution. At every vertex pair the incoming and outgoing actions bijectively. Following those pairings partitions all actions into directed circuits. No unique pairing is assumed.

For a circuit, each height is its target time minus its source time plus an integer multiple of $P$. The differences telescope. If the total is $mP$, then exactly $m$ props occupy that repeating route. To see it, extend one traversal in absolute time and launch its other copies one frame apart. Each traversal lasts $m$ frames before its label returns to the same phase. Equivalently, every cut through the repeated circuit intersects $m$ occupied action intervals, using half-open intervals to resolve ties.

Sum the circuit populations. Over the named frame the height sum is $SP/T$, hence

$$b=\frac{S}{T},\qquad S=Tb.$$

The same argument applies separately to every connected component of a balanced directed graph. A multiplex can change the circuit decomposition through its local pairings while preserving the component inventory. These heights measure scheduled action intervals. A held 2 contributes two ticks even if it spends no time in flight.

| Pattern | Printed packets | Base ticks T | Positive actions in T | S | b |
| --- | ---: | ---: | ---: | ---: | ---: |
| `531` | 3 | 3 | 3 | 9 | 3 |
| `24[54]` | 3 | 3 | 4 | 15 | 5 |
| `(4x,2x)` | 1 | 2 | 2 | 6 | 3 |
| `5(2,4)1` | 3 | 4 | 4 | 12 | 3 |
| `2[22]` | 2 | 2 | 3 | 6 | 3 |
| `([44],4)(0,0)([22],2)` | 3 | 6 | 6 | 18 | 3 |

Counting commas, printed packets or individual digits as beats fails on several of these examples.

## 2. A digital root is a projection

For positive S, $\mathrm{dr}_{10}(S)=1+((S-1)\bmod 9)$. The root at zero is zero. Decimal place values are all 1 modulo 9. Consequently, concatenating any unambiguously delimited decimal height fields and reducing their digits gives the root of their sum. The marks and delimiters do no arithmetic. Expand abbreviations such as a mirror star first. For letter heights, evaluate the heights before looking at decimal digits.

Consider a closed vanilla word with n written beats. Its root is fixed by n and b. The same relation extends to other closed schedules using the base tick count T. In radix q the analogous reduction is modulo q − 1.

Writing r copies of a nonempty phrase gives the residue $rS\bmod9$. This sequence has shortest period $9/\gcd(S,9)$. Thus `3`, `33` and `333` have roots 3, 6 and 9 while referring to the same repeating stream. A leading zero changes elapsed time even though it leaves the value of a decimal integer unchanged.

The converse fails. In vanilla notation use the permutation $i\mapsto i+h_i \pmod n$, including zeros as fixed virtual slots.

| Word | Sum | Root | Landing residues, from tick 0 | Status |
| --- | ---: | ---: | --- | --- |
| `531` | 9 | 9 | 2, 1, 0 | Closed |
| `513` | 9 | 9 | 2, 2, 2 | Two excess returns per three-tick word |
| `441` | 9 | 9 | 1, 2, 0 | Closed |

The UI counts defects over the named frame. For `513` this gives four excesses over six ticks. A second check follows from equality of sums of squared residues for a permutation,

$$\sum_i(2ih_i+h_i^2)\equiv0\pmod n.$$

This sees order. It rejects `513` but remains only a necessary condition in general. Section 3 gives an example passing both checks.

## 3. Distinct primes, powers and square roots

For $N=\prod p^{e_p}>0$ define

$$\mathrm{rad}(N)=\prod_{e_p>0}p,\quad u=\prod p^{\lfloor e_p/2\rfloor},\quad v=\prod_{e_p\ \mathrm{odd}}p,\qquad \sqrt N=u\sqrt v.$$

The radical keeps the distinct prime divisors. The square-free part $v$ keeps the primes occurring to odd powers. For 12, the radical is 6 and the square-free part is 3. The interface leaves the radical at zero unspecified. An exclusive prime of a height divides no other distinct positive height in that score. It may occur in multiple copies of the same height.

Compare `5340` under two different height multipliers. Both have radical 2. Both take the original sum 12 to a number with radical 6, digital root 6 and square-free part 6.

| k | New heights | S | Square root of S | Vanilla landing residues | Closed |
| ---: | --- | ---: | --- | --- | --- |
| 1 | 5, 3, 4, 0 | 12 | $2\sqrt3$ | 1, 0, 2, 3 | Yes, 3 props |
| 2 | 10, 6, 8, 0 | 24 | $2\sqrt6$ | 2, 3, 2, 3 | No |
| 8 | 40, 24, 32, 0 | 96 | $4\sqrt6$ | 0, 1, 2, 3 | Yes, 24 props |

At k = 2 the zero reserves its own virtual slot. When zero is removed from the physical ledger, tick 3 still has an unwanted return. This example also passes the first two moment checks. Its target sum exceeds $0+1+2+3$ by 4 and its squared target sum exceeds $0^2+1^2+2^2+3^2$ by 12. Both differences vanish modulo 4. Checking the actual slots is decisive.

## 4. Which multipliers work forever?

Take an arbitrary vanilla word of length n, including an invalid one. Fix the release positions and scale every height by k. This changes the scheduled intervals, and can change the prop count. It does not merely change the tempo.

A collision between distinct slots $i<j$ is equivalent to

$$k(h_i-h_j)\equiv j-i\pmod n.$$

Set $g=\gcd(h_i-h_j,n)$. If $g$ does not divide $j-i$, this pair can never collide. Otherwise division by g gives one forbidden residue class modulo $n/g$, since the reduced coefficient is invertible. The union of these classes is exactly the set of failing multipliers.

**All positive k work if and only if every pair fails this divisibility test.** Every positive multiple of n always works in vanilla notation because the target map then becomes the identity, even when the unscaled word fails. For `531` the only forbidden class is 2 modulo 3. For `441` there are no forbidden classes.

For $n=p^a$ with p prime and a positive the universal condition is equivalent to

$$v_p(h_i-h_j)>v_p(i-j)\quad(i\ne j),$$

where $v_p(0)=\infty$. At four beats this requires a common parity and congruence modulo four within each opposite pair of slots. Among digits 0–9 there are 3, 3, 2 and 2 choices in the four residue classes. Each parity gives $3^2+2^2=13$ choices for an ordered opposite pair. Two independent pairs and two parities give $2\cdot13^2-1=337$ nonempty words. This also explains why discarding the exponents in the period can erase information about legal multipliers.

For mixed two-hand schedules the exact target of each labelled action repeats in k with period $P/\gcd(P,h_1,\ldots,h_m)$. The named frame P is even. A time advance divisible by P preserves both time and parity. Conversely equality of every labelled target requires $P$ to divide every height increment. This proves minimality for labelled destinations. The Boolean closure test can repeat faster. The suite evaluates all classes and finds its shortest repeating block. Explicit crossing toggles stay fixed. For example `(4x,2)` fails for every k because both actions end in R.

## 5. The missing three out of five

For prime written length p, consider the p points $(i,h_i\bmod p)$ in the affine plane over the field of residues. Every pair defines a finite slope $m=(h_j-h_i)/(j-i)$. For nonzero k, a collision occurs exactly at slope $m=-1/k$. Thus the number of legal k classes, including zero, is p minus the number of **nonzero** distinct slopes.

* A horizontal line gives p legal classes. All heights have the same residue.
* Any other line gives p − 1 legal classes. The one forbidden multiplier collapses all landings to a single residue.
* A nonlinear graph determines at least $(p+3)/2$ directions by the Rédei–Megyesi theorem. At most one is horizontal. Hence at most $(p-1)/2$ legal classes remain.

This applies [Somlai’s Theorem 1.1](https://arxiv.org/pdf/2212.12823#page=1) to the graph of heights. Its hypothesis is a set of p noncollinear points over the prime field. Each first coordinate appears once, so no direction is vertical. For p = 5, the only possible class counts are 1, 2, 4 and 5. If the original score is closed, both 0 and 1 already work, leaving exactly 2, 4 or 5. This applies to every five-tick vanilla word, including repetitions of shorter words.

| Allowed k classes | Nonempty five-digit words | Of these, closed at k = 1 |
| ---: | ---: | ---: |
| 1 | 86,400 | 0 |
| 2 | 12,800 | 3,200 |
| 3 | 0 | 0 |
| 4 | 640 | 480 |
| 5 | 159 | 159 |
| **Total** | **99,999** | **3,839** |

Independent checks are possible here. Every residue modulo 5 has two decimal representatives, giving $5!\,2^5-1=3839$ closed nonempty words. There are $5\cdot2^5-1=159$ nonempty horizontal words. For the other affine graphs there are five intercepts and three admissible nonzero slopes after excluding slope −1. They give $5\cdot3\cdot2^5=480$ closed words. Subtraction leaves 3200.

A useful extension follows for prime lengths greater than ten. A nonconstant affine function uses all p residues and cannot be written with ten decimal digits. Consequently a nonconstant decimal word at such a length can accept at most $(p-1)/2$ multiplier classes. An eleven-beat word with six working classes must repeat one digit.

## 6. Combining invalid phrases

For a fixed frame let $D$ denote the signed vector of returns minus actions. Since total excess equals total shortage, the unmatched return count is

$$M=\frac12\sum_{t,u}|D_{t,u}|.$$

This counts excess returns in the current plan. It does not generally equal the minimal number of edits or actual drops. For compatible multiplex superposition, signed vectors add after phase shifts and hand relabelling. The two layers can share a closed score precisely when their adjusted defects cancel. The suite enumerates offsets across B's named period and both choices of its hands.

Consider `21` and `12`. The first sends two returns to R@0. The second sends two to L@1. Each layer needs one return in each slot. Superposed they give `[21][12]` with two returns and two actions at each active hand slot, six height units over two ticks, and three props. This uses unrestricted exchange between the layers. If the performers insist on keeping two distinct prop sets inside the original layers, both layers still fail.

**All-rotations construction.** Write a decimal vanilla word of n digits. Stack every cyclic shift, all starting on the same hand. Include n copies even when some shifts are identical. Each tick now contains one copy of every original positive action. Each positive height occurrence of value h supplies exactly one return at each active tick from the action h ticks earlier. Under ordinary parity that return reaches the active hand. The stack is therefore closed and uses exactly S props, since its total over n ticks is nS. The all-zero case gives an empty score. After scaling, the same construction takes kS props.

For instance `513`, `135` and `351` all fail. Overlay them and the action multiset at each tick is {1, 3, 5}. The constant multiplex `[135]` has nine props. This is a new allocation of the participating actions. It promises no biomechanical feasibility.

## 7. Two diagnostics for an imbalanced schedule

**First moment.** With height sum $S_P$ over the named frame, let $W=\sum_e\lfloor(t_e+h_e)/P\rfloor$. Directly summing the expression for each target gives

$$S_P=PW+\sum_{t,u} tD_{t,u}.$$

A balanced schedule has correction zero. A zero correction can still hide a hand imbalance. In `(4x,2)` both returns arrive at tick zero and both go to R. Opposite lane errors cancel when pooled. The twin `(4x,2x)` balances.

**Exact frequency test.** Put $x_t^+=D_{t,R}+D_{t,L}$ and $x_t^-=D_{t,R}-D_{t,L}$. For either sequence x and each divisor d of P compute

$$F_d=d\sum_{r=0}^{d-1}\left(\sum_{t\equiv r\bmod d} x_t\right)^2,\quad
E_d=F_d-\sum_{\substack{q\mid d\\q<d}}E_q.$$

By orthogonality of roots of unity, $F_d$ is the sum of squared, unnormalised Fourier coefficients across frequencies whose order divides d. Subtraction leaves exactly the energy at order d. This gives nonnegative integers without floating-point phase comparisons. All energies in both channels vanish exactly when every slot balances. A useful checksum is

$$\sum_{d\mid P}(E_d^++E_d^-)=2P\sum_{t,u}D_{t,u}^2.$$

These energies describe the periodic mismatch signal. They are unrelated to the mechanical energy of the props.

## 8. Drop, dump, collision, repair

Under Holding Topology, a lease can still be recovered until its viable capture options disappear. A drop records that loss. A dump releases without opening a lease. Neither event follows from the written number zero. A slot conflict is a property of the specified schedule and boundary.

In the one-loss experiment, start with a closed score and declare one scheduled release lost. No replacement is assumed. The active inventory goes from b to b − 1. The first absent return at absolute tick $t+h$ is the first missing action in the scheduled accounting. Control may actually have failed earlier. Supply one replacement to the same hand at that deadline to restore the original counts, subject to physical feasibility.

Without a replacement the deficit propagates along one pairing of arrivals and outgoing actions. The tool orders incoming actions by decreasing duration and then ID, outgoing actions by ID. At every multiplex it lists all candidate next actions and the selected one. When the same action ID is reached again the dependency pattern repeats. Several missing actions may be consequences of the same original loss.

For `531`, remove the five at R@0. Its first absent return is at L on absolute tick 5. The absent one then leaves a shortage at R on tick 6. This is one lost prop. At `[33]` two labelled outgoing assignments are possible at each affected hand. Periodicity of the plan is compatible with several possible recoveries.

## 9. Measurements worth making

* At k = 1 keep the original three props and five base ticks for `55500`, `34512` and `53403`. Choose one reading of 2 and a dwell ratio compatible with the 1. Record a common tempo, the total-release intervals and the hand and phase of the first observed timing error. The multiplier count alone predicts no difficulty ranking.
* Compare `72227` and `27272` under the held-two convention. Every height is 2 modulo five, so all multipliers work for both. In the earlier dwell model at 40% of a two-beat hand cycle, their predicted all-unheld shares are 4% and 0%. Measure the discrepancy between predicted and observed release intervals. Equal congruence data need not imply equal retention.
* Test cancellation with `21` and `12` on paper using two colours. Permit exchanges, then require colour preservation. The same combined counts lead to different conclusions about allowed continuations.
* Record real losses separately from planned numerical conflicts. Note the last viable recovery, the scheduled return deadline, whether a replacement entered, and which continuation actually followed. A larger inventory or a numerical multiplier is not a probability of destruction.

## 10. Scope and sources

The checks exhaust all nonempty decimal words of lengths 1 through 5, with leading zeros significant. A fixed collection of 18 packet types also supplies all ordered triples for the hybrid and multiplex regression tests. Those tests are finite. The proofs above rely on their stated assumptions. The arguments on this page are written proofs. The [companion](README.md) specifies which additional lemmas have machine-checked proofs. No performer measurements were supplied.

- [Boris Fontanov, Holding Topology](https://amaaov.github.io/pages/20260819100800_grip_algebra_en.html) for the grip projection, leases, drops, holds and mixed packet clock.
- [Juggling Lab, siteswap notation](https://jugglinglab.org/html/ssnotation.html) for alternating, synchronous, crossing, multiplex and mixed forms.
- [Gábor Somlai, A new proof of Rédei’s theorem on the number of directions](https://doi.org/10.1007/s00013-024-01979-x), Theorem 1.1. [Open manuscript](https://arxiv.org/abs/2212.12823).
- [MathWorld, Squarefree Part](https://mathworld.wolfram.com/SquarefreePart.html) for the convention used in simplifying square roots.
