# What can be recovered from a partial rhythm?

[Foundations](foundations.md) · [Scheduled shares](scheduled_shares.md) · [Open work](backlog.md)

## Q19. A longer observation can still miss a peak

Keep five hits on a circular binary clock. Match every four-slot word count and the entire cyclic autocorrelation, then require different maximum loads over five slots. [Enumeration](checks/longer.py) gives the following unordered pair counts. A hit and a rest keep their meanings.

| Length | 16 | 18 | 20 | 22 | 24 | 26 | 28 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Modulo independent rotations | 4 | 8 | 25 | 20 | 35 | 24 | 24 |
| Also identify each word with its reversal | 1 | 2 | 7 | 5 | 10 | 6 | 6 |

Every odd length from 17 through 27 gives zero here. The [Julia search](checks/odd_peaks.jl) extends the odd exclusion through 81. A larger peak must reach at least three, since an equal autocorrelation preserves the existence of a pair within four steps. Three hits in five slots put a pair at distance at most two in both records by the same correlation argument. Rotate that pair to the front. The search compares the ten folded distances with multiplicities and counts each nonempty four-block at its first hit. The remaining empty count follows from the length. This leaves odd lengths from 83 open. The second row identifies reversals **after** matching the oriented histograms.

For any positive integer $L$, replace each slot of the [sixteen-slot pair](checks/compare.py) by its symbol followed by $L-1$ rests. Only lags divisible by $L$ have nonzero correlation, reproducing the original values there. At each starting phase a window of length $4L$ reads four original symbols and fixed rests. Their histograms still agree. At $4L+1$ an aligned window sees five, and the maximum loads differ, two versus three. A third-order statistic already separates this pair, the sum of triple coincidences in these windows. This defeats any fixed local width with an arbitrarily large minimum spacing. A fixed maximum spacing or a flight law may exclude this construction.

## Q25–Q27 and Q30. How close to saturation can a row come?

Use the [marked inventory and trade equations](hybrids.md). At period 63 the product construction gives 861 changes. The following argument gives **at most 1037**. It is a written bound for arbitrary rows.

Work modulo 63. Both $h$ and $L(i)=i+h(i)$ are permutations. Call $(i,j)$ successful if $k=L(j)-h(i)$ satisfies $h(k)=L(i)-j$. Diagonals succeed and each other success belongs to a cycle of three successful pairs. For degree $D$ there are $E=63+3D$ successes.

1. Suppose $D\ge1038$. At most 792 ordered pairs fail. Write $e_i$ for the failures at first index $i$. For a displacement $t$, pair row $i$ with the unique row $i'$ satisfying $h(i)-h(i')=t$. The mean of $e_i+e_{i'}$ is at most $1584/63<26$. Some pair shares at least 38 successful columns. Subtract their equations to get $h(x+t)-h(x)=L(i')-L(i)$ for at least 38 distinct $x=L(j)-h(i)$. Call this unique majority value $c(t)$. In fact **every** pair with $e_i+e_{i'}<38$ gives that same value. Its common columns supply at least 26 arguments and the majority misses at most 25.
2. For any $s,t$ take three rows whose heights are $y,y-s,y-s-t$. As $y$ varies the mean of their total failures, counting repetitions, is at most $2376/63<38$. For one triple every pair therefore gives its majority. The three differences of $L$ telescope, proving $c(s+t)=c(s)+c(t)$ and hence $c(t)=at$.
3. Group the 63 indices by $h(x)-ax$. The sum of squared class sizes counts ordered pairs in the same class. It is at least $63\cdot38$ by the derivative count for each displacement. The largest class has size $z\ge38$. If $z\le45$ the sum is at most $z^2+(63-z)^2\le2349<2394$. At least 46 indices therefore satisfy $h(i)=ai+b$ for one $b$.
4. Choose a row of minimum loss $r$. At most 20 rows can have $e_i+r\ge38$. Otherwise 21 such rows and the remaining 42 give at least $21(38-r)+42r>792$ failures. Comparing each of the other rows to the minimum row makes $L(i)+a h(i)$ constant on at least 43 indices. At least 26 of these belong to the affine class. Substituting its formula makes $(a^2+a+1)i$ constant on the intersection. Modulo nine the coefficient is never divisible by nine, so all these indices must coincide modulo three. Only 21 can do so.

[Lean](../lean/Juggling/TradeBound.lean) checks the numerical cutoffs, class bound, intersection size and modular obstruction. The averaging, pair correspondence and additivity arguments are written proofs. The exact maximum remains open.

**Erasures.** With the exact distinct inventory, a changed triple counts once as an ambiguous support even if both cyclic reassignments work. The [two-orientation criterion](hybrids.md#q30-what-do-three-missing-heights-hide) gives $D$ minus one for each order-three coset on which $h(i)-i$ is constant. Without an inventory, assign the missing landing residues bijectively to the erased beats. At beat $i$ assigned residue $j$, the possible heights are $r+np$ with $r=(j-i)\bmod n$, $p\ge0$. Intersect with the allowed list. Multiply the list sizes for each bijection and sum, provided there are no other constraints. For a known total replace each list by $\sum_h z^h$ and extract the coefficient of the missing sum after multiplication. For a partial inventory mark known heights with additional variables and impose their multiplicities. Even one erasure may have several lifts when the height bound reaches $n$. When the complete residue inventory is prescribed the remaining residues are already determined by subtraction.

## Q28–Q29. Finite clocks with unknown phases

The [phase envelope and rational bias](hybrids.md) concern limiting areas and exact periods. [Lean](checks/Reductions.lean) verifies monotonicity of the folded density on the half-circle and the strict positive bias bound through $1/(8pq)$ given positive rates and admissible fractional parts that are not both zero. The integration and orbit decomposition remain written arguments. A finite alternative uses an indexed stream of $N+1$ timestamps with absolute error at most $e$, no missing events, constant period $T$ and free start. Intersect the intervals $[x_i-iT-e,x_i-iT+e]$. A nonempty intersection is exactly the set of possible starts.

Two proposed periods $T,U$ admit the same data exactly when $N|T-U|\le4e$. Endpoint subtraction gives necessity. Center the two straight lines to agree halfway through the run and record their midpoint for sufficiency. [Lean](checks/Reductions.lean) proves both directions including equality. Thus the guaranteed distinguishing count is $\lfloor4e/|T-U|\rfloor+2$ timestamps for different periods. With separate free phases one disjoint track suffices. For a coupled sum phase, convert feasible starts to phase intervals in turns and check whether their signed sum intersects the required offset modulo one.

Nearest-grid timing with step $h$ contributes at most $h/2$ to the error budget. The bound is conservative for an exact quantizer. Unknown constant rate error gives a period interval per model. Substitute the distance between closed intervals for a worst-case guarantee. Intersecting intervals permit indefinite ambiguity. Unknown missed indices require additional candidate assignments.

## Q31. Four labels with crossings

Use a periodic alternating two-hand schedule. Capacity is two per hand. A release at $i$ contributes the grip $[i-d,i)$ with $1<d<2$. Consecutive releases of a label are four through $H$ beats apart. A gap of five sends the label to the opposite hand. Observe exact joint time shares by label without a hand partition. Assume $H\ge5$.

| Maximum run of rests | Least sufficient joint order |
|---|---|
| Zero | 0 |
| One | 3 for rational $d$, 2 for irrational $d$ |
| Two or more | 4 |

For isolated rests let $R,D,A$ count rests, doubles and individual releases in $P$ beats. Then $A=P-R+D$. Adjacent doubles use all four labels and force two rests afterwards. Hence all-held time vanishes and mixed share is $1-(2-d)R/P$. With no rests this is constant.

Write $S_j$ for the sum of all order-$j$ joint shares. Singles give $A/P=S_1/d$. If $B$ counts incidences of a double next to an occupied beat, then $PS_3=(d-1)B$. There are $P-2R$ occupied adjacencies. Thus

$$P(S_2-S_3)=dD+(d-1)(P-2R).$$

Substitution gives a nonzero coefficient $2-d$ for $D$, proving sufficiency of triples. When $d$ is irrational, $S_2=dD/P+(d-1)(P-2R+B)/P$ uniquely separates its two rational coefficients. Singles alone fail by the [height-four example](scheduled_shares.md#one-empty-beat-or-two). Extracting rational coefficients this way depends on exact readings.

For rational $d$, write $u/v=1/(2-d)$ with positive integers. Concatenate blocks of length 18. A releases at 0,4,8,13 and B at 1,5,9,14. C releases at 2 and the three listed beats. D releases at 3,7, the listed beat and 16. Use the positive multiplicities in one word and absolute negative multiplicities in the other.

| Other C beats | D beat | Signed multiplicity |
|---|---:|---:|
| 6,10,15 | 11 | $-u$ |
| 6,10,15 | 12 | $u$ |
| 6,11,15 | 11 | $u+v$ |
| 6,11,15 | 12 | $-u$ |
| 7,11,15 | 11 | $-2v$ |
| 7,12,16 | 11 | $v$ |

Every gap is four or five, including joins. All individual counts agree. For pairs other than CD both same-beat and adjacent counts agree. For CD the differences are $u-v$ and $v-2u$, cancelling since $d(u-v)+(d-1)(v-2u)=0$. Rest counts differ by $u-v>0$. At $d=3/2$ the two mixed shares are $199/216$ and $25/27$.

For two allowed rests take nine-beat blocks. A and B have a fixed release at 4 and choose independently between $-1,0$. C and D have a fixed release at 6 and choose between $1,2$. Assign the bit one to the option nearer the interval $[1-d,0)$. Use all eight even subsets of the four bits versus all eight odd subsets. The minus-one beat belongs to the preceding block on the circle. Each label has gaps four and five, every packet fits and no three consecutive beats are empty. Within each variable region every proper subset sees the same choices by parity cancellation. All four decisions can affect occupancy together only on $[1-d,0)$. The even schedule has two pure configurations there, the odd one has none. The mixed shares differ by $2(d-1)/72$. [Integer-tick checks](checks/test_recognition.py) include the seam and all fifteen joint shares. This is a scheduling result. Reach and collisions are separate.

## Q32. Successive observations

For each holder and object, mark first touch, retention onset, retention loss and last touch separately. Apply the holding rule to the two inner events. With known order intervals a strict order is forced when the latest possible earlier event precedes the earliest possible later event. A shared endpoint can admit a tie. For two ideal changes separated by $\Delta$ and sampling step $h$ with uniform starting offset, the intervening half-open state is sampled with probability $\min(1,\Delta/h)$. This follows by reducing the interval modulo $h$. A short unseen transfer remains compatible with several orders.

Extend the [two-holder count](poi.md) to a sequence by keeping all pairs of held sets matching the current totals, capacities and inspections. At the next frame retain only pairs reachable by an allowed transition from the preceding set of candidates. A backward pass removes prefixes that cannot reach the last frame. An answer is identified exactly if constant on the surviving candidates. For an optimal inspection tree, branch on every allowed unread label query and minimize one plus the larger remaining cost over queries splitting the candidates. Stop at a constant answer. This finite recursion needs a specified transition law and observation budget before a numerical minimum has meaning.

## Q42–Q43. Multiplex bookings

Require exactly $c$ launches and landings each beat, unordered packets, heights $m$ through $H$, $D=H-m$, inventory $b=cm+k$. The first $m$ slots are full. A tail $s$ has $D$ entries between zero and $c$ summing to $k$. Every tail is realized by repeating $D$ packets with $s_i$ high throws $H$ and $c-s_i$ low throws $m$. Count tails by $\left[z^k\right] (1+\cdots+z^c)^D$. Equal parity of the extreme heights preserves crossing counts too. When $D=0$ only one queue exists.

At each step $c-s_0$ throws refill the compulsory slot. Allocate $s_0$ throws to the remaining slots, including the new slot at the end. For $0\le r\le D$ two tails allow the same tests through length $r$ exactly when

1. their first $r$ entries agree, and
2. at every differing index $j\ge r$, $\max(s_j,t_j)+\sum_{i<r}s_i\le c$.

For necessity, sending every available throw to the fresh last slot exposes the first unequal entry by its required number of short throws. With equal prefixes, aim as many as possible at a differing future slot and send the rest to fresh slots. If the inequality fails, one queue fills earlier and a distinguishing action exists. Conversely a common history adds identical bookings. Until a difference is reached, the initial prefix supplies at most its total mass to any later target, even when rethrown several times. Both capacities therefore admit the same actions. Every resulting queue admits continuation by the periodic construction.

For $D\ge2$ and $0<k<cD$, the sharp separation depth is $\min(D-1,D-\lfloor k/c\rfloor)$. Indeed at least two entries must differ. If the prefix mass is $a$, two differing entries together hold at most $2(c-a)-1$ in either tail. Thus $k\le c(D-r)-a-1$. Conversely whenever $D-r\ge2$ and $0<k<c(D-r)$ there are two distinct tails with that mass after $r$ zeros. All other cases have one state. [The independent check](checks/test_recognition.py) refines classes by actual packet menus and successor classes.

## Q44–Q45. What a mark or a crossing can identify

At a single landing the possible launch times are $D+1$ consecutive beats. For aligned repeated observations with at most $e$ wrong marks and $s$ known erasures, assign codewords to launch residues modulo $D+1$. The exact condition for separate decoding of this landing is minimum Hamming distance at least $2e+s+1$. Erase up to $s$ disagreements and split up to $2e$ remaining disagreements between two proposed sources to see necessity. The triangle inequality gives sufficiency. Repeating each binary digit $2e+s+1$ times is one upper bound. With no errors and arbitrary binary questions, an adaptive decision tree still needs at least $\lceil\log_2(D+1)\rceil$ answers in the worst case for this local task. The [whole periodic record](observer.md) can couple answers across landings. Optimal adaptive recovery there is a separate question.

At order nine the [explicit counterexample](checks/test_cut.py) is a Latin square whose rows all have distinct landing residues. The first two rows differ at every entry but agree in parity at every column. Swapping them preserves the entire crossing matrix and every row test. This disproves injectivity beyond the additive family for a fixed origin with legal rows. It imposes neither a column landing test nor Sudoku boxes.
