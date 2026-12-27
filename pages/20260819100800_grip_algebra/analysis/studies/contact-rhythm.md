# Four contacts in sixteen ticks

[Question register](questions.csv) · [Lean checks](../lean/Juggling/ContactRhythm.lean) · [Finite optima](contact_rhythm.txt) · [Next tests](backlog.md#rhythm-records-and-movement)

Two hands each have four one-tick contacts in a cycle of sixteen. Each hand has its own labelled prop. When a hand lets go, the prop remains active and free. The right hand copies the left with a phase delay. A movement requiring both hands free must fit in one uninterrupted opening. How much does a long opening cost if a later cue is missed?

Use half-open ticks, common origin zero and ordered gaps g from one left onset to the next, including the contact tick. The first onset is at zero. Each gap is at least two. The missing-cue score W is the largest time between surviving onsets on the left after deleting any one left onset. This is a timing sensitivity test. A deletion does not prescribe a physical drop or a subsequent trajectory. Assess the movement on the intact schedule.

~~~text
tick          0123456789012345
A left        x.x.x...x.......
A right +5    .....x.x.x...x..
B left        x.x...x.x.......
B right +5    .....x.x...x.x..
~~~

| Left gaps | W | Longest joint opening at +5 | At +7 |
|---|---:|---:|---:|
| 4,4,4,4 | 8 | 2 | 2 |
| A = 2,2,4,8 | 12 | 3 | 3 |
| B = 2,4,2,8 | 10 | 2 | 3 |
| 2,6,2,6 | 8 | 2 | 4 |

For A at +5, ticks 10, 11 and 12 are free. In B that interval is interrupted at 11. Both have eight free ticks in total. Changing only the delay to seven lets B keep its smaller W and regain a three-tick opening.

## Q93. Spacing and omissions

[Clough and Douthett, Definition 1.7](https://ehess.modelisationsavoirs.fr/atiam/biblio/Clough%26DouthettJMT-1991.pdf#page=5) characterize maximal evenness by distances spanning the same number of steps. These distances take one value or two adjacent integer values. [Toussaint](https://archive.bridgesmathart.org/2005/bridges2005-47.pdf) studies even onset distribution in cyclic rhythms. Here the points are grip onsets. The following objective concerns the longest delay between surviving cues.

Take k onsets on n integer ticks, 1 ≤ k ≤ n. Extend their ordered positions by t(i+k) = t(i)+n. For 1 ≤ j ≤ k, the k differences t(i+j)−t(i) sum to jn, since each circular gap enters j times. Hence their maximum is at least ⌈jn/k⌉. Deleting j−1 consecutive cues exposes just such a span. No deletion of j−1 cues scattered around the circle can give a larger gap.

Choose t(i) = ⌊in/k⌋. Subtracting the floors gives only ⌊jn/k⌋ or ⌈jn/k⌉, attaining the bound simultaneously for every j. This assumes interchangeable cues, unconstrained placement and no conflicts between hands. A minimum separation of b ticks is also met if n ≥ bk.

For four gaps a,b,c,d, one omission gives W = max(a+b,b+c,c+d,d+a). If W = n/2, each opposite pair of sums must reach its common bound. Thus a = c and b = d. Conversely every such alternation attains n/2. Uniform spacing is only one optimum. The uneven 2,6,2,6 example exploits this freedom.

## Q94. Boundaries in time

[ITU-R M.1677-1, Annex 1, sections 1.1.1 and 2](https://www.itu.int/dms_pubrec/itu-r/rec/m/r-rec-m.1677-1-200910-i%21%21pdf-e.pdf#page=5) specifies marks lasting one or three units, and spaces lasting one, three or seven units within a letter, between letters or between words. Apply that convention to one hand with a declared time unit. A held tick is a dot. An inter-onset gap g contains a space of g−1 ticks.

- A has spaces 1,1,3,7 and reads `SE` followed by a word boundary.
- B has spaces 1,3,1,7 and reads `II` followed by a word boundary.
- The other rooted ordering 3,1,1,7 reads `ES` followed by a word boundary.

The same marks and the same multiset of spaces can encode different groupings. A long pause in this convention does not assert that the active set is empty. With both props free the sign is α. A sensor outage would leave the observation unknown.

Assume all edges are detected and each duration d is measured in [d(1−e),d(1+e)] with the unit known and 0 ≤ e ≤ 1. Local duration classification is guaranteed for all allowed errors exactly when adjacent bands are disjoint. Marks require 1+e < 3(1−e), hence e < 1/2. Spaces also require 3(1+e) < 7(1−e), hence e < 2/5. At 40 percent, a duration of 4.2 units admits both three and seven. These are derived worst-case bounds for one duration at a time. Context may resolve a local ambiguity. Unknown tempo or missing edges need another model.

## Q95. What is preserved?

The [record test](checks/contact-rhythm.test.mjs) represents the synthetic pair by sixteen ordered pairs of Booleans serialized as compact JSON in UTF-8. Recording order is left then right. Separate associated data declares the record version, fixed domain, label order, cycle length and phase offset. This is a test fixture. It lacks real clock calibration, uncertainty and episode transitions.

A and B at shift five give identical sorted sign summaries. Their summaries therefore have identical input bytes to any deterministic digest. Their full ordered recordings differ and the computed SHA-256 digests of those recordings differ. A change detector needs the correct representation and a trusted comparison value. [NIST FIPS 180-4](https://csrc.nist.gov/pubs/fips/180-4/upd1/final) specifies the digest algorithms. For agreement on the results artifact, two runtime APIs digest the exact bytes of `contact_rhythm.txt`.

For confidential transfer between authorized researchers, [NIST SP 800-38D](https://csrc.nist.gov/pubs/sp/800/38/d/final) specifies authenticated encryption with associated data. The test encrypts a synthetic trace once under a fresh ephemeral AES-256-GCM key with a random 96-bit IV and a 128-bit tag. Web Crypto encrypts and Node's cipher API decrypts. A changed domain or changed payload fails authentication. The test releases plaintext only on successful finalization. These APIs may share an underlying library. This verifies fixture interoperability, with no deployment, persistent keys or participant data. The associated data is authenticated and remains visible. Authenticity cannot establish whether a sensor classified a grip correctly.

## Q96. Contact and phase

[Chong et al., introduction and section 2](https://crablab.gatech.edu/pages/publications/pdf/Chong_et_al_2022_B%26B.pdf) describe locomotion through limb contact sequences, duty factors and relative phase. Transfer the binary timing diagram to hands. A limb supporting weight and a hand retaining a prop have different mechanics. Here one hand may have multiple contact intervals per cycle.

Let the two hands each hold for k ticks, and let B count simultaneous holds. Inclusion and exclusion give the simultaneous free duration F = n−2k+B. On the fixed pair of active labels F counts α, B counts κ and the remaining ticks count ακ. At phase five the two example orders have duty factor 1/4 per hand, B = 0, eight α ticks and eight ακ ticks. Their longest openings nevertheless differ. Neither produces ∅.

For a prescribed left-hand set H, B at shift q is the cyclic overlap of H with H+q. To find the available movement duration, inspect the longest circular run outside their union. An overlap total at one shift loses the order of its free ticks.

## Q97. Can the motion fit?

Use one straight movement coordinate during a common opening. Start and finish at rest. Let the magnitude of acceleration be bounded by a > 0 and speed by v > 0. [Hauser's motion profiles](https://motion.cs.illinois.edu/RoboticSystems/RobotControl.html) describe triangular and trapezoidal rest-to-rest motion. In T time units speed at time t cannot exceed min(at, v, a(T−t)). Following this envelope in the desired direction attains the largest displacement. Its integral is

$$D(T)=
\begin{cases}
aT^2/4 & aT \le 2v,\\
vT-v^2/a & aT \ge 2v.
\end{cases}$$

Scaling the speed profile down realizes shorter distances. The example uses a = 4 distance units per tick squared and v = 4 distance units per tick. D(2) = 4 and D(3) = 8. A move of six units fits in three free ticks and fails in two. These illustrative units assume no reaction delay, path obstacles, jerk limit or other simultaneous demand. This is a kinematic feasibility test, without force or injury predictions.

### Joint optimization

Exclude any simultaneous holds. For each phase and required common opening, minimize W. A rooted gap tuple counts once, including rotations when they give different tuples. There are 165 tuples, by distributing eight spare ticks among four gaps of at least two. The restricted timing code has four dots, one final seven-unit space and only one- or three-unit internal spaces.

| Phase | Required opening | Feasible tuples | Best W | Feasible coded tuples | Best coded W |
|---:|---:|---:|---:|---:|---:|
| 5 | 2 | 59 | 8 | 3 | 10 |
| 5 | 3 | 36 | 10 | 2 | 12 |
| 5 | 4 | 8 | 12 | 0 | — |
| 7 | 3 | 36 | 8 | 3 | 10 |

The same 36-count total at shifts five and seven conceals a change in the best attainable delay. For the six-unit move, changing phase alone lets 2,6,2,6 attain the unrestricted lower bound of eight. Under the timing code, B at shift seven reaches ten. This is a finite design result for the specified family. Flight return constraints and human practice remain open.

[Fixed phase and unequal holds](rest-cost.md) proves the phase difference for real onset times and extends the optimization to ordered durations.

## Verification

[Lean](../lean/Juggling/ContactRhythm.lean) checks the floor construction's upper bound given an integer budget, the necessary sum bound given the span total, the four-gap equality condition, both separation inequalities for integer-scaled times and the duty identity. The cyclic counting argument and continuous motion integral are written above.

[Ruby](checks/contact_rhythm.rb) enumerates gap compositions and adjacent sums. [Julia](checks/contact_rhythm.jl) enumerates binary traces and actually removes each contact. They compare the [112 result rows](contact_rhythm.txt) across 16 phase offsets and seven required openings. Columns are phase, minimum opening, feasible count, best W, coded count and best coded W. Zero in an optimum column means no feasible tuple. [JavaScript](checks/contact-rhythm.test.mjs) checks the witness traces with the existing sign function, duration boundaries, digest and transfer checks, floor spans through 32 ticks and 324 motion cases on grids containing the exact velocity breakpoints.

~~~sh
set -eo pipefail
(cd ../lean && lake build)
ruby checks/contact_rhythm.rb | cmp - contact_rhythm.txt
julia --startup-file=no --check-bounds=yes checks/contact_rhythm.jl | cmp - contact_rhythm.txt
node --test checks/contact-rhythm.test.mjs
python3.12 -B checks/verify.py | cmp - results.json
~~~
