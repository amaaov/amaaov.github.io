# What changes when a ball is attached to a ring?

Toss a ring with a bead fastened to its rim. Then remove the bead and keep it in your other hand while tossing the ring. In the first score, the two parts change together. In the second, the bead supplies a held object during every flight. The difference affects both the shape of the mixed state space (Q06) and what one must measure to recover time in it (Q31).

## What the program observes

[Holding Topology](../../../20260819100800_grip_algebra.md#retention-state) fixes the object list, body boundary, clock and direct retention rule before counting. [Gravilator](../../../../demo/gravilator/model.mjs) books a root as free from its release tick up to but excluding its catch. In Recovery this interval includes time on the floor and the initial roll. Carrying the third ball on the foot counts as retention. Every attached part inherits the root's bit. A held handle counts once for a poi. A supported diabolo counts once despite its two sticks. Hiding a prop does not remove its bit. Meshes and sources supply no bits.

Consequently, a held ring with an attached bead has one retained assembly, or two supported parts by inheritance. If a separate direct-contact study labels both parts and only the ring touches the hand, it has one held part and one unheld part. Its sign is mixed. The first two readings give κ. A grip channel, a manipulated assembly and a material part are different counting units.

## Copies, distances and the mixed complex

Let $r$ free-to-vary roots have bits $x_i$. Part $j$ copies $x_{\pi(j)}$. For every assignment, the two existence flags agree between roots and parts **if and only if** $\pi$ hits every root. A represented root contributes its value at least once. If a root is omitted, set only that root to one. The parts lose the held flag. [Lean](../lean/Juggling/Assemblies.lean) checks both directions, including empty index types.

For positive block sizes $w_i=|\pi^{-1}(i)|$, the part count is $\sum_i w_i x_i$. The Hamming distance between two legal part states is the sum of the sizes of changed blocks. Thus changing one assembly can traverse several part coordinates at once. Two two-part assemblies with one held have part occupancy two out of four. One assembly release reaches α. The [four-label buffer](../../../20260819100800_grip_algebra.md#paths-through-the-cube) still protects against one **part** flip, which is not an allowed nontrivial move here.

Assume all root assignments and single-root changes are permitted. With no fixed bits there are $2^r-2$ mixed states for $r>0$. The graph with root moves is $M_r$. If only *one part* may change per edge and every part state must respect the copying rule, every block of size greater than one is frozen along paths. A diagonal move must not be silently filled in as an edge of the part cube.

Use the [filled complex convention](README.md#a-filled-square-changes-the-question) **in root coordinates**. A face belongs when every vertex is mixed. Copying coordinates embeds this complex diagonally with a continuous inverse given by selecting one part per root.

- With no fixed bits and $r\ge2$ the space is $\{\min x=0,\max x=1\}$, homeomorphic to $S^{r-2}$ by the normalization in Q06.
- With a permanently held label and no permanently free label, the allowed faces form $\{\min x=0\}$. For $r\ge1$ this contracts to zero by $x\mapsto(1-t)x$. Exchanging held and free gives the contraction to one.
- With both fixed values the entire cube is mixed. With zero varying roots the fixed signs alone decide whether the unique vertex is mixed.

For two varying roots, adding a held prop connects the two previously isolated mixed states via 00. For three, the circle becomes a contractible union of three squares. This describes available states under the stated move rule. A single observed path need not visit them all.

## A simpler space can require more measurements

In [Q31](signs.md#which-joint-time-shares-suffice) the data of order $k$ are all fractions $u_J$ of common time when the labels of $J$ are held, for $|J|\le k$. Use arbitrary time weights and allow simultaneous events. Fix the copying rule and any constant bits in advance. Do not assume independence, hand capacity or a single-change event clock.

| Fixed labels | Mixed indicator on the varying roots | Least sufficient order in the worst case |
| --- | --- | --- |
| None, $r>0$ | $1-\prod x_i-\prod(1-x_i)$ | $2\lfloor r/2\rfloor$ |
| Only held | $1-\prod x_i$ | $r$ |
| Only free | $1-\prod(1-x_i)$ | $r$ |
| Both | $1$ | $0$ |

For $r=0$ the order is zero. Select one representative per block for the upper bounds. Products containing repeated copies simplify by $x_i^2=x_i$. Fixed labels supply a factor zero or one. Thus copies cannot improve the lower bounds either. The first row is the earlier Q31 result. In either one-sided row the missing homogeneous corner requires the full joint share. The following construction proves necessity and gives the exact maximum uncertainty.

### How much time can be hidden?

Take any two distributions on the $r\ge1$ varying bits with identical proper joint shares. By inclusion-exclusion they agree on each proper marginal table. Write $\delta(v)$ for the difference between their masses at vertex $v$. Summing out any one coordinate gives zero. Thus neighbouring differences are negatives and the entire difference is $c(-1)^{|v|}$. Each parity class has $2^{r-1}$ vertices, so $2^{r-1}|c|\le1$. Uniform distributions on opposite parity classes attain equality and have matching proper margins. A one-sided fixed bit excludes just one corner from mixed time. The sharp gap is therefore $2^{1-r}$. Without fixed bits the two corner contributions cancel for odd $r$ and add for even $r$.

For three varying roots a stronger input economy suffices for the bound. Let $S$ count held roots, $B$ count held pairs, $O$ indicate odd occupancy, and $M$ indicate mixedness **after** adding a held label. At each instant

$$4M+O+2B=4+S.$$

Therefore matching just the two pooled totals of $S$ and $B$ over equal durations limits the mixed-time gap to a quarter. [Lean](../lean/Juggling/Assemblies.lean) proves this for arbitrary lists of nonnegative integer durations and checks the sharp pair below. The general dimension and contraction arguments above are written proofs.

### Two executable scores

Each column lasts one second. A one marks a retained ring. D is either absent, attached to A, or held separately throughout. Compare the two rows **within each choice of D**.

| Score | First | Second | Third | Fourth | Mixed without D | D copies A | D held |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Even | 000 | 011 | 101 | 110 | 3/4 | 3/4 | 1 |
| Odd | 111 | 100 | 010 | 001 | 3/4 | 3/4 | 3/4 |

Each ring is held for two seconds and each pair of rings together for one. With D held, each ring is held together with D for two seconds. Only the odd score contains a second with all three rings held. With D attached the two scores still agree on every single and pair share, and D has the same two-second individual duration as A. The fixed version and copy version differ, for example, on D's individual duration.

The [score builder](checks/assembly-scores.mjs) uses fixed throwing stations and simultaneous releases. The [check](checks/assemblies.mjs) compiles all six scores, compares every tick and saves the measured singles, pairs and histograms in [assemblies.json](assemblies.json). These are achievable schedules under the editor's rule. No claim is made about simultaneous execution by one person.

### How to check an assumed attachment

The trace of a synchronous throw can equal the trace of an attachment. Joint observations can falsify the copying assumption more easily than they can establish a mechanical cause. For a proposed parent-child edge $ij$, compute $D_{ij}=u_i+u_j-2u_{ij}$. This is exactly the time share on which their bits disagree. For any proposed forest with one retained representative per component,

$$0\le P_{\mathrm{mixed,parts}}-P_{\mathrm{mixed,representatives}}
\le \min(1,\sum_{ij\ \mathrm{edge}}D_{ij}).$$

A mixed set of representatives remains mixed among all parts. If the parts alone are mixed, a path from a representative to a disagreeing part contains a disagreeing edge. Take the union bound. It is sharp when only one leaf differs during a fraction of an otherwise all-held recording. Zero disagreement gives equality almost everywhere in the recorded window. A later intervention could separate two synchronized objects.

## A complete state history can hide throws

For one fixed hand and one ball, count labelled cyclic tick schedules of period $T>0$ with prescribed free ticks. Keep the time origin. Allow positive integer flights and an immediate throw on landing. Count timings only, ignoring serialization limits, physical feasibility and rotations of the camera.

Let $F$ be the number of free ticks and $R$ the number of held-to-free edges including the seam. If $F<T$, each free run begins one flight. Each of its internal gaps can independently split a flight into two. There are $F-R$ such gaps. Thus the number of schedules with exactly $k$ flights is

$$\binom{F-R}{k-R}.$$

This includes the unique all-held schedule with no flights. If $F=T$, there is no distinguished run start. Choose a nonempty subset of the $T$ cyclic gaps as starts. There are $\binom{T}{k}$ choices for $1\le k\le T$, hence $2^T-1$ in total. The all-free word hides 255 schedules on eight ticks.

For an independent check let $z$ mark one launch. In the order held, free, the edge-weight matrix is

$$A(z)=\begin{pmatrix}1&z\\1&1+z\end{pmatrix}.$$

The schedule polynomial is $\operatorname{tr}(A(z)^T)-1$. The subtraction removes the all-free walk with no launch. The two diagonal entries of the matrix power sum the walks with the specified initial bit restored. The trace recurrence has initial terms $2,2+z$ and step $p_{j+2}=(2+z)p_{j+1}-p_j$, by direct multiplication. The [enumerator](checks/flight-cuts.mjs) instead packs disjoint circular intervals and asks Gravilator to read the word. It checks every coefficient of both formulas on periods one through eight, covering 3,562 schedules.

This loss persists with exact tick observation. A state change is observed only when a booked hold has positive duration. An immediate catch and throw at the same tick contribute a cancelling pair to event balance and no intervening held tick. The score does not supply a measured contact time.

## Library audit and mechanical control

The [frozen output](assemblies.json) covers 469 scores and 247,171 scene ticks. The check marks root flight intervals independently of the observer, expands inherited labels and compares against both the actual pose flags and the studio histogram. All root and expanded signs agree. In Orbital assembly, one held assembly gives three held parts at all 400 ticks. Two scores had declared attachments. The 292 distinct sign words retain tick order, chosen start and duration. They do not measure diversity of movement.

The [60 basic siteswaps](../../../../demo/siteswaps.mjs) give 44 distinct sign words under this convention. For example, `51` and `531` have identical signs at every tick. Each has three balls, a six-beat labelled cycle and a catch half a beat before each release. The intervening throws visit different heights. The [comparison](../../../../demo/gravilator/tests/siteswaps.test.mjs) checks the full traces and distinguishes the schedules even after changing the starting beat or exchanging hands.

[Changing the dwell](dwell.md) separates the common advance of all catches from the minimum flight time used to display a short pass. The latter distinguishes `51` and `531` at a requested dwell of three quarters of a beat.

The audit finds 10,121 scheduled root flights and 10,116 held-to-free root transitions. The difference consists of one immediate rethrow in Bubble column and two each in Thread the bore and Turning gate. This is a distinction between the release command and the change of a bit.

In Turning gate, the same labelled grip record accompanies two computed impacts at 250 degrees per second and none at 180. The all-mixed trace follows from the booking convention. [Contact response](../../../../demo/gravilator/contacts.mjs) preserves scheduled catches. This is a control for what the projection discards. It cannot establish that real strikes leave the grip schedule unchanged.

## Relation to earlier work and a physical test

The [Q31 expansion](overlap.md#what-changes-in-the-observation-problem) uses the known even degrees of the not-all-equal predicate ([Kyrillidis et al., Appendix, p. 16](https://akyrillidis.github.io/pubs/Conferences/FourierSAT.pdf#page=16)). [Natarajan, Ramachandra and Tan, §2](https://arxiv.org/pdf/2211.01596) give a related one-parameter family under independence of every proper subfamily. Here two laws agree on all proper marginals, which need not factor. The uniform parity example falls within their independence setting. Identifying equal coordinates also has precedent in [Aguiar, §2, pp. 12–13](https://arxiv.org/pdf/1706.03977#page=12). Gravilator imposes equality by declaration. An observed correlation supplies no invariant-subspace theorem. No priority claim is made.

A physical comparison could use the two ring schedules with a clipped bead, a separately held bead and a synchronized independent bead. Record direct body contacts, stable attachment intervals, throw commands and observed releases on separate channels. Predeclare how long a contact must support the object to count. [Döhring, Müller and Joch, data analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC7759571/) used force rates to locate contact endpoints in a handover experiment. Their method motivates separating touch timing from the retention rule. It does not validate this juggling protocol. An independent bead can be delayed deliberately to challenge a putative copying rule. Report the disagreement fractions and repeat the analysis at different tick widths.

## Reproduction

From the repository root use Node 22 and Lean 4.19.0 on PATH.


```sh
G=pages/20260819100800_grip_algebra/analysis
(cd "$G/lean" && lake build && ruby check_protocols.rb)
node "$G/studies/checks/assemblies.mjs" | cmp - "$G/studies/assemblies.json"
(cd demo && npm run test:gravilator)
```
