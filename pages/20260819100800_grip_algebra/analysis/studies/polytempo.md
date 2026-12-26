# Q54–Q57. Five release rates in two hands

Start with A in the left hand, B in the right and C free. Release A, catch C, release C, catch A. The right hand has held B throughout. Either hand can now play a phrase of its own. Both phrases use C. They can follow each other in any order, but cannot simply start together.

[Return order measured in intervening catches](return-order.md) · [Two rigid clocks and a sharp retiming bound](polytempo-clocks.md) · [Results](polytempo.json) · [Question register](questions.csv)

[Lean](../lean/Juggling/Coordination.lean) checks the two-slot count reduction and the summed margin inequality with its equality case on finite lists of integer tick pairs. The marginal rates and limiting constructions below use written proofs.

## Q54. What does the third object change under a hand limit?

Fix a finite inventory of $n$ labelled props. Each of two hands holds at most one prop and each prop has at most one holder. A release removes one contact. A catch puts a free prop into an empty hand. No shared grip, transfer, disappearance or outside support counts as a release here. Events are locally finite and strictly ordered unless a packet is specified. We follow direct retention. A free interval need not be a ballistic flight.

With one prop the signs are 10 and 01. With two, 11 requires exactly one held. No isolated bit change preserves it. At three or more, 01 is inaccessible and 11 means either one or two held. Thus the count must alternate between one and two at successive changes, regardless of inventory. Both hands being empty is now the sole way to leave 11 through a legal event.

Compare [Q48](harmonization.md#q48-how-many-changes-are-independent). At count two every legal single change is a release and leaves one held. A second release can empty both hands. The guaranteed buffer against arbitrary legal changes is one event here and zero at count one. Extra objects cannot deepen that buffer. They increase the set of possible returns.

Immediately after a release from count two, $n-1$ props are free. Exclude recatching the one just released and $n-2$ remain. This gives one choice at three and two at four, before deadlines and routes. The two-prop starting state would already have sign 01. An exchange at count one needs a simultaneous packet to keep 11. The no-immediate-recatch rule is an extra choice throughout the counting constructions below.

## Q55. Which tempos are compatible?

Count releases over the same half-open interval. A release contributes once to a hand and once to a prop. With $f$ denoting counts divided by duration, or their limits when these exist,

$$f_L+f_R=\sum_i f_i=\lambda.$$

The hand word `LLRRLLRRLL` names ten releases. Each hand catches the previously free prop before the next release. The released prop word is `ACBCACBCAC`. Both slots return to their starting assignment. At 240 ms between releases and a catch after 120 ms, 2.4 seconds contain six left and four right releases and three, two and five releases of A, B and C respectively. The five rates per minute are 150, 100, 75, 50 and 125 in that order. Repeating the word proves that five distinct rates can coexist even in a periodic performance.

### What conservation omits

A prop released now cannot be released next under the no-immediate-recatch rule. In $N$ releases it appears at most $\lceil N/2\rceil$ times. Thus $f_i\le\lambda/2$ in the limit. Allow the same prop to return immediately and this bound fails. One hand could release and recatch A indefinitely while the other holds B.

In the unrestricted timing model for $n\ge3$ these inequalities, nonnegativity and the sum identities suffice for limiting rates when $\lambda>0$. This includes limiting rates of zero. It imposes no uniform bound on how long an individual waits.

1. Normalize the prop shares to sum to one. Lay consecutive arcs of those lengths on a unit circle. Pair the label at $x$ with the one at $x+1/2$ modulo one. They differ because every arc has length at most half a circle. With $x$ uniform each endpoint has the requested shares. Cutting at the finitely many endpoints and their translates decomposes the shares into a mixture of equal splits on distinct pairs.
2. Split each pair's weight between hands in the requested proportions. A chosen hand can alternate that pair, leaving a third prop in the other hand. A two-release block returns the assignment. To reach any desired assignment, replace a wrong hand's occupant by the desired free prop. If the desired prop is held by the other hand, first replace it there with a free prop. Fix the second hand the same way without moving the first. Each replacement catches a previously free label.
3. At stage $m$, play $\lfloor m p\rfloor$ two-release blocks for every positive mixture weight $p$, grouping each type together. Rounding and routing cost a bounded number of releases per stage. After $M$ stages their total is $O(M)$ against order $M^2$ releases. An unfinished stage also costs only $O(M)$. Spacing releases by $1/\lambda$ and taking midpoint catches supplies the requested rates and continuous 11.

This characterizes marginal rates. It does not prescribe which hand must release a particular prop or when it must return.

## Q56. Can every pair of tempos be incommensurable?

Yes, even with bounded waits and a uniform positive catch margin. With three props the releasing hand must exchange its occupant with the old free label. Three words return the slots to A, B, C.

| Hand word | Prop word | Counts in order L, R, A, B, C |
| --- | --- | --- |
| LL | AC | 2, 0, 1, 0, 1 |
| RR | BC | 0, 2, 0, 1, 1 |
| LRLRLR | ABCABC | 3, 3, 2, 2, 2 |

After stage $m$ require cumulative word counts $m,\lfloor m\sqrt2\rfloor,\lfloor m\sqrt3\rfloor$. Play just the increments in that order. Each stage contains one or two copies of each word. After an L release wait 200 ms to the next release, after R wait $200\sqrt2$ ms. Catch halfway. Every gap has a margin of at least 100 ms to either boundary. With strict order a displacement must stay inside those boundaries.

Write $x=1,y=\sqrt2,z=\sqrt3$. The cumulative counts divided by the number of stages tend to

$$(l,r,a,b,c)=(2x+3z,2y+3z,x+2z,y+2z,x+y+2z).$$

Divide by $200(l+\sqrt2 r)$ to get rates per millisecond. Stage lengths are bounded, so the limits hold at arbitrary times. No two coefficient triples are proportional. A rational ratio would give a nonzero rational relation among $1,\sqrt2,\sqrt3$. Isolating the last radical and squaring rules this out by irrationality of $\sqrt2$ if both other coefficients are nonzero. The remaining cases would make 2, 3 or 3/2 a rational square, which their prime exponents exclude.

Thus there is no common period, even though the same grip returns repeatedly. The two gap lengths also preclude a common tick grid. Every stage includes the full six-release word, so no label is starved. Conservation still holds exactly. The five averages are pairwise incommensurable, yet jointly constrained. This construction schedules the voices together. Compatibility does not imply autonomous control.

## Q57. Does the odd-denominator law survive irregular timing?

Write $r_j$ for successive releases, $c_j$ for the intervening catch, $W_j=r_{j+1}-r_j$ and $v_j=c_j-r_j$. On a continuing mixed path with separate changes, there is exactly one catch in each gap. It fills the hand just emptied. Conversely, given legal label assignments, $0<v_j<W_j$ in every gap suffices. Other physical or contractual deadlines can narrow that interval.

The early and late margins are $v_j$ and $W_j-v_j$. The symmetric catch margin is their minimum $e_j$. It is a supremum for strict order. At equality the event ties a release and packet rules apply. This moves just a catch with fixed releases. [Q49](harmonization.md) moves entire prop rhythms, and [Q52](harmonization-experiments.md) also checks hand capacity.

In the uniform alternating model the hand cycle is two beats, $D=2-v$ and $F=n-D$ for equal flight lengths with every prop cycling. This agrees with the uniform formula $(F+D)/(V+D)=n/2$ in [Ortiz-Zuazaga's statement of Shannon's theorem](https://ccom.uprrp.edu/~humberto/shannons-juggling-theorem.html), with $V=v$. Strict interleaving gives $1<D<2$. At $D=3/2$ the window is one beat, the margin is half a beat and its fraction of flight is $1/(2n-3)$. Fixing the physical flight time instead gives an absolute margin of $F/(2n-3)$ in the same time units.

### A counting proof without a beat

Across any $N$ complete gaps let $T=\sum W_j$, $V=\sum v_j$ and $E=\sum e_j$. Let $U$ be the sum of all prop-free durations clipped to that observation interval. Each gap has $n-1$ free for $v_j$ and $n-2$ for the remainder. Therefore

$$U=(n-2)T+V,\qquad E\le\min(V,T-V).$$

Consequently

$$\frac E U\le\frac{\min(V/T,1-V/T)}{n-2+V/T}\le\frac1{2n-3}.$$

The middle expression increases up to $V/T=1/2$ and decreases thereafter. Equality in the final bound requires $E=T/2$. Every $e_j\le W_j/2$, so equality holds precisely when every catch is at its own midpoint. The release gaps may vary arbitrarily. This finite identity needs no long-run limit.

On a closed labelled cycle in which every free spell ends, the full free intervals ending at catches sum to $U$, counting seam crossings. The same limiting averages follow on long records with bounded free spells, since only a bounded amount at the cuts changes. A permanently free prop contributes to exposure without ever landing. In that case dividing by catch count need not give a mean completed flight.

At release rate $\lambda=N/T$ the free exposure per release is $(n-2+V/T)/\lambda$. At fixed $\lambda$ **adding a prop forces this average upward** even if the vacancy fraction changes, since it is strictly between zero and one on each finite record. At equal vacancy fractions the increment is exactly $1/\lambda$. No particular label need wait longer. For example, start with A and B in the hands. Repeat the hand word `LLRR` with unit gaps and midpoint catches. With three props catch `CACB`. With four catch `CADB`. Both assignments close and everyone returns. A and B each stay free for 1.5 beats in both scores. In the first, C makes two flights of 1.5 beats. In the second, C and D each make one flight of 3.5 beats. The hands have identical booking times.

[Real exposure sums](frontier.md#exposure) give the exact loss at each off-centre catch and an unequal-gap construction for every inventory of four or more.

### Averages can conceal the weakest exchange

At three props without immediate recatches, the prop caught in gap $j$ was released one gap earlier. Its free duration is $F_j=W_{j-1}+v_j$. Repeat widths 2 and 6 with midpoint waits 1 and 3. The two free durations are 7 and 5. The ratio of totals is $1/3$, the ordinary mean of the two ratios is $13/35$ and the smaller ratio is $1/7$. Repeat the two-gap timing as many times as needed for the labels to return.

For any closed score with complete flights, the pooled ratio is a flight-duration-weighted mean of $e_j/F_j$. Hence the worst ratio cannot exceed $1/(2n-3)$. At three props attaining $1/3$ at every catch forces midpoint catches and $W_j=W_{j-1}$ by substitution. Uneven release timing can attain the pooled optimum while making the weakest ratio arbitrarily small. For a fixed number of gaps and total time, the absolute minimum margin is at most $T/(2N)$, attained only by equal gaps with midpoint catches.
