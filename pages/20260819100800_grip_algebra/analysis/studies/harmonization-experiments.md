# Q52–Q53. Which timing relationship is being preserved?

[Windows and phase bounds](harmonization.md) · [Measured model cases](harmonization.json) · [Questions](questions.csv)

## Q52. When does a hand change the optimum?

Consider a uniform odd cascade of height $n\ge3$ with one release per beat, alternating hands and one hold of duration $D$ per object every $n$ beats. The hand cycle lasts two beats. Its dwell ratio $D/2$ differs from an object's held fraction $D/n$. Translate a label's whole schedule, keeping its assigned hands. These are perturbations of the nominal score. A perturbed throw need no longer fall on an integer beat.

For $1\le D\le2$, starts are spaced one beat apart before translation. By Q49 the radius for staying mixed is

$$R_1=\tfrac12\min(D-1,n-D-1).$$

At three objects both terms matter. At five or more only the first limits this range. At $D=2$ five objects give half a beat of tolerance in the sign alone. But the next catch in each hand is already touching its preceding release.

Now allow at most one object per hand and require at least $g$ empty beats between bookings of that hand, $0\le g\le1$. Consecutive bookings start two beats apart and involve different labels because their release indices differ by two modulo odd $n$. Moving one later and the next earlier consumes twice the phase budget. All gaps survive precisely when $2e\le2-D-g$. Adjacent inequalities suffice around the whole cycle. Above the bound choose opposite shifts just large enough to break one gap.

Combining requirements, the joint radius on $1\le D\le2-g$ is

$$R_{\rm joint}=\tfrac12\min(D-1,2-D-g).$$

The two terms meet at the unique optimum

$$D^*=(3-g)/2,\qquad D^*/2=(3-g)/4,\qquad R_{\rm joint}^*=(1-g)/4.$$

With no required gap this predicts a hand ratio of 3/4. Requiring a half beat empty moves it to 5/8. These choices maximize a worst-case margin in a specified task. They permit a catch and release to coincide at the limiting value when $g=0$. They impose no trajectory, force, reach, perceptual or learning constraints.

[The schedule check](checks/harmonization-cascade.mjs) reads labelled contacts from the site's [schedule](../../schedule.js) and hand assignments from the [siteswap compiler](../../siteswap.js). It checks the complete routing cycle at heights 3, 5, 7 and 9 with holds of 1 through 2 beats in quarter-beat steps. All nominal boundaries lie on that grid. It compares Q49 with the trace and the hand bound with the actual same-hand neighbours. A null hand result means the unshifted score already violates the required gap.

### Evidence and alternatives

- P. J. Beek and M. T. Turvey, [Temporal Patterning in Cascade Juggling](https://research.vu.nl/en/publications/temporal-patterning-in-cascade-juggling/) (1992, abstract). They measured dwell relative to a hand cycle. They report 3/4 for five and seven balls and several ratios for three, including 2/3 and 5/8. Their discussion includes frequency locking. Inferring an unmeasured gap from each reported ratio would fit the observations by construction.
- A. A. Post, A. Daffertshofer and P. J. Beek, [Principal components in three-ball cascade juggling](https://research.vu.nl/ws/files/1657703/126943.pdf) (2000, Fig. 16 and discussion). Consecutive same-hand catch intervals showed negative lag-one correlation. The authors discuss several mechanisms. Independent bounded phase choices describe a stress test. Actual timing errors may compensate or move together.
- K. Yamamoto, S. Tsutsui and Y. Yamamoto, [Constrained paths based on the Farey sequence in learning to juggle](https://pubmed.ncbi.nlm.nih.gov/26340275/) (2015, abstract). The learning study reports stable patterns near 0.83 as well as 0.75. No nonnegative value of $g$ in this optimum predicts 0.83. A universal account of preferred ratios would fail this comparison.

These studies motivate the variable and limit its interpretation. None measures the independent phase radius defined here.

### Discriminating prediction

First replay the same labelled record under common and opposite phase shifts. A common shift preserves all gaps. Opposite shifts at the limiting pair should expose the first violation just beyond the predicted radius. Track loss of mixed time and hand overlap separately. Five objects at $D=2$ separate those outcomes.

In a rehearsal study, specify the minimum empty interval in advance with timed cues. Compare several gap requirements in randomized order within performer at fixed tempo and object count. Record actual hand contacts, missed cues, throws and drops separately. Keep every attempt and mark uncertain boundaries. Measure preferred dwell independently of the imposed lower bound on empty time. Under the hypothesis that performers maximize this margin, the preferred hand ratio should fall by one quarter of each extra beat of required gap. Stable preferred fractions across conditions where both remain feasible would count against that mechanism. The equation alone predicts no preference.

## Q53. Could a rest be the coordinated event?

The target can be a timed passage of 10 or 01. On a given phrase record the sign, onset relative to a cue, duration, labels changing together, and the number of labelled changes while the sign persists. Record isolated-event displacement and independent phase tolerance separately. A common translation leaves durations and relative phases intact while moving the phrase against an external cue.

Three hypotheses can fail separately.

1. Performers place a requested all-free interval relative to a cue more tightly than expected from the separate rhythms. Compare onset scatter, length scatter and absent rests with independent circular rotations of each recorded label. Repeat with a control preserving hand bookings. If that control accounts for the effect, the first comparison alone does not isolate a cue response.
2. Observers detect the difference between the two [four-object scores](harmonization.md#q51-where-does-recovery-fail) after perturbation. First present the identical count sequences alone as a control. Then show named tracks, keeping tempo and individual durations fixed. Compare adversarial shifts with common shifts of the same size. A larger guaranteed radius predicts a difference in worst-case sign loss. It does not specify the probability of detection under random shifts.
3. Perceived harmony depends on the requested phrase. Compare a sustained mixed passage, a cued rest and a collective catch. Randomize order and collect timing judgments separately from preference. Compare repeat judgments within listener. A preference for one sign across all cues would weaken the task-dependent account.

Report timestamp resolution and uncertainty before inferring ties. If unresolved event orders change a conclusion, retain the range across compatible orders. No performance data or listener judgments were collected here.

## Which hold does an observer follow?

Use the [five-beat reversal](criteria.md#two-rhythms-exchange-places) as a paired test. An object follows G G F J F. A second object follows the same cycle one or two beats ahead. Present G as a grip, J as jet support and F as free motion. Keep both mechanisms visible in both versions. Label any schematic display as such. A diagram can test how people read a score. A performance study requires separate evidence that the depicted motions are feasible.

First collect an uncued harmony judgment for each version, allowing a tie. Then ask which version spends longer with exactly one object held. Ask once about grip alone and once about grip or jet support. Counterbalance clip order and instruction order, randomize the common starting beat, and repeat with the labels exchanged. Keep the two clips identical across instructions. A grip-only comparison predicts the two-beat advance. Including jet support predicts the one-beat advance.

Use a separate block with a cue to sustain the mixed state. Ask for a harmony judgment under each instruction. Record perception of the jet, mixed-time answers and harmony choices separately. Each observer contributes a paired response. Report reversals in each direction, stable choices, ties and missing responses separately. Compare the direction of the cued change with the timing answers and report the uncued judgments independently. A correct timing reversal alongside a stable preference would challenge the hypothesis that longer mixed time alone determines perceived harmony.

As a control let the jet meet the stated criterion for half of its beat. Both versions then have three mixed beats. A preference can persist at the tie. This protocol has no participant data.
