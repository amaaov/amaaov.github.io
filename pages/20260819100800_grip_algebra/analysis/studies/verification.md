# Holding Topology and Grip Algebra from state to timing

[Interactive research atlas](atlas/index.html) · [Verification scope and database](atlas/README.md)

[All questions and follow-ups](backlog.md) · [Question register](questions.csv) · [Formal catalogue](catalogue.csv) · [Physical limits](limits/catalogue.md) · [Which results overlap?](overlap.md)

A grip tells us what is held now. The same grip can leave different balls due next, and the same sequence of held counts can leave different room to move a catch. To ask whether several rhythms fit together, specify the collective condition, the changes allowed and the information available before each change.

[Foundations](foundations.md) separates the first-step, sphere and queue proofs from finite searches. [Recognition](recognition.md) gives the finite clock criterion, the degree bound and the observation orders with crossings. The [eight-label calculation](../lean/validation/observations.md) attains 144 changes at deadline seven and gives a 156-change witness at deadline nine.

[Research by question](open-results.md) links the latest proofs, finite tests and outstanding measurements.

[What if holding explains nothing?](empty-hands.md) gives a clock-only explanation for empty time, two reversals and a test of frame uncertainty. The load and prediction questions require separate observations.

## Model assumptions

1. Choose a fixed domain of labelled objects and a [criterion for holding](criteria.md). The grip examples use direct retention. Each object contributes one bit, even with several holders. A shared object's last release changes that bit. A transfer may change the holder without changing the bit. Record missing observations separately. Keep guidance, environmental support and a requirement to return separately available when a task distinguishes them.
2. Count the held bits to obtain q. The first flag says that some object is free, the second that some object is held. For a nonempty domain the signs are 10 (all free), 11 (mixed) and 01 (all held). An empty domain gives 00. Labelled grips determine counts, counts determine signs, and the reverse implications generally fail.
3. For an isolated event change one bit. For a packet specify the whole simultaneous change. Use half-open holds from catch through the instant before release. On a continuous clock require locally finite events. State explicitly whether the seam closes, which identities may be renamed and whether hands, routes and deadlines constrain a move.
4. Occupancy shares weight duration. Event frequencies count changes. Phase moves a whole trace. An edit may change a duration. A prescribed rest and continuous mixing are both admissible coordination targets. Calling a result harmonious is an interpretation requiring separate evidence.

The [drop study](drop-zero.md) also projects the same inventory onto a changing active set. A retired prop contributes to neither flag of that projection. The [Lean development](../lean/Juggling/DropZero.lean) checks entry to zero and the sharp threshold for recovering the number of failed returns from complete episode signs.

[DropSpread.lean](../lean/Juggling/DropSpread.lean) bounds the difference in drop totals with and without active counts. It also checks held parity and the rule for deliberate exits without live returns. The [constructions and census](drop-spread.md) separate attainability from frequency.

[RescueClock.lean](../lean/Juggling/RescueClock.lean) checks how much a single decision costs when eligibility is fixed. [Subset counts and explicit assignments](rescue-clock.md#verification) independently compute the attainable counts and latest starts.

[RecoveryPhase.lean](../lean/Juggling/RecoveryPhase.lean) checks recurrence and divisibility steps for one periodic gap. [Two censuses and a listening control](recovery-phase.md#verification) distinguish the original events from feedback echoes.

[RestartClock.lean](../lean/Juggling/RestartClock.lean) proves the one-catch prefix bound, the pause rule and the family attaining the synchronization deadline. The [restart study](restart-clock.md) compares residual states, catch calendars and rates.

[ContactRhythm.lean](../lean/Juggling/ContactRhythm.lean) checks cyclic span bounds, timing class separation and two-label contact totals. [Four contacts in sixteen ticks](contact-rhythm.md#verification) compares the movement windows, labelled data and finite optima.

[RestCost.lean](../lean/Juggling/RestCost.lean) checks cycle and rounding inequalities, the phase-five obstruction and an odd-cycle construction step. [The rest study](rest-cost.md#verification) separates these lemmas from the written optimality proofs and independent computations.

These are definitions and model choices. [Lean's dependency check](../lean/Checks.lean) separately permits only propext, Classical.choice and Quot.sound. A proposition declared as a question carries no proof merely because its file compiles.

## What follows, in order

### States, paths and time

For n positive there are 2^n − 2 mixed labelled states. With one flip per step they first exist at two, become connected at three and first admit a one-event buffer at four. Let depth k require k ≤ q ≤ n−k. The guaranteed number of arbitrary flips is min(q,n−q)−k inside this band. Repeatedly move toward the nearer boundary to see why it cannot be larger. A balanced even inventory 2k reaches the band at a single rank. At 2k+1 a path can alternate between two ranks.

Fix k held and k free witnesses. The remaining n−2k labels can each change once in any order, giving (n−2k)! orders for that set. No larger set works because some order would exhaust one kind. For h differing labels, h! counts shortest isolated paths in the full cube. Ordered partitions count histories with the fewest flips when grouping is allowed. At h = 3 there are 1, 6 and 6 histories of one, two and three packets. Only one uses a single event. See [retention](../lean/Juggling/Retention.lean), [signs](signs.md) and [the mixed complex](README.md#a-filled-square-changes-the-question).

Independent one-bit choices with fixed positive probabilities give an expected 2^(n−1) flips for a complete excursion including entry. At five labels this is sixteen, with fifteen remaining after the first flip. The [four derivations](../FORMAL_DERIVATIONS.md) distinguish this process from independent stationary snapshots, a deterministic circular phase law and Gaussian landing error.

### Schedules, observations and interventions

[Landing queues](../lean/README.md) keep pending obligations. The vanilla criterion is equivalent to a closed collision-free queue at a fixed cut. Declared holds, simultaneous throws, crossing, passing and assignment to hands add constraints. The period of a notation can be shorter than the return of the labelled assignment. The [passing analysis](../../../20260824170700_holding_topology_passing/analysis/results/occupancy_julia.csv) also distinguishes one person's occupancy from the whole group's.

[Release grips](grip-modes.md) add a finite mode to each labelled contact. With a prescribed permutation per throw, the fixed modes of each route determine whether the grips return with the labels. Two scores can agree on the height counts of each club and give different answers. [Replay limits](grip-access.md) determine how many release modes an observer must inspect to recover a minimum-change assignment. A separate finite search admits per-step restrictions.

A tour that visits every allowed grip need not meet a tight deadline. At deadlines equal to inventory the minimum periods for 3, 5, 7 and 9 labels are respectively 6, 26, 80 and 252 single changes in the [covering model](../lean/validation/coverings.md). Five and seven rely partly on exhaustive exclusion. At nine, two [completion searches](../lean/validation/reconstruction.md) give the reference up to renaming and cover 14 of its 36 label pairs by symmetry. For the remaining 22 pairs a fully visible stretch of 15 or 19 catches suffices alongside both complete schedules. Pair-only identification there remains open.

[Sign shares](scheduled_shares.md), [contact order](../lean/validation/contact-order.md), [dwell changes](dwell.md), [hybrid rows and clocks](hybrids.md) and [observation](observer.md) ask different inverse questions. A known noninteger dwell and beat grid can reveal launch counts while leaving the hands ambiguous. Even identical crossing flags can conceal different queues. For one live throw per beat with maximum height H and interior inventory b, H−b beats is the sharp worst distinguishing horizon without rests. The [two-holder problem](poi.md) counts inspections when labels can be shared.

A legal cut must preserve the obligations that the next task needs. At seven dwell settings the [switching calculation](results.json) compares 3,600 pairs of cuts each. Among [T01–T12](interventions.md), T01, T02, T04 and T05 have counterexamples. T03, T06, T08, T09, T11 and T12 have conditional witnesses. T10 specifies the target. T07 is empirical. Feasible rescues can compete for the same resource.

### Independent phases and a sharp minimum-duration law

For three objects the safe instants for changing A are exactly the symmetric difference of B's and C's held times. To edit an existing mixed score every instant where the old and new A differ must fit. At depth k the other labels must supply at least k held and k free. The same test applied to all independent phase choices requires k of each kind fixed throughout each sampling interval of radius e.

With one hold of length D per period T and maximum cyclic k-start gap G, the independent radius is (min(D,T−D)−G)/2 when this is nonnegative. At fixed T the optimum for equal durations is T(n−2k)/(4n). In the six-beat example one trace can move a beat, or all independently half a beat. At four labels two scores share the count 23232121 and every separate rhythm up to phase but tolerate half a beat and a beat respectively.

At the deepest odd band, isolated changes let us recover twice the radius from the shortest adjacent gap between different labels. With every label active and each hold and free spell at least u, the exact optimum for 0 < u ≤ T/2 is

    max(T/(4n), (T−(n−1)u)/(2(n+1))).

The two terms meet at u = T/(2n). A shorter minimum helps only when individual durations may vary. [Q47–Q51 and Q61](harmonization.md) give the proofs and witnesses. [Q52–Q53](harmonization-experiments.md) add a minimum hand vacancy and the common core of a rest.

### Two hands without a common clock

Limit each hand to one distinct prop. With three or more props the mixed counts are one and two. Isolated releases and catches must alternate. Excluding immediate recatches leaves n−2 candidates. In 2.4 seconds the hand word LLRRLLRRLL releases ACBCACBCAC, giving rates 150, 100, 75, 50 and 125 per minute for left, right, A, B and C. These rates are distinct and commensurable.

The sum of hand rates equals the sum of prop rates. Without immediate recatches no prop can exceed half the limiting total. With unrestricted waits those conditions and nonnegativity suffice for positive total rate. A separate [three-word construction](polytempo.md) gives five pairwise incommensurable limiting rates and a margin of at least 100 ms. The two hands still share a free object.

Between releases let v be the time before the catch and l the time after it. The margin is min(v,l). Sum these margins over complete gaps to obtain E. Clipped free exposure U sums (n−1)v + (n−2)l. Then E/U ≤ 1/(2n−3), with equality exactly at every midpoint. Adding a prop at fixed release rate increases mean exposure per release on finite records. It need not lengthen any particular prop's flight.

[Rigid release clocks](polytempo-clocks.md) at 400 and 400√3 ms with the specified half-period offset admit midpoint catches that preserve 11 everywhere with infimum margin zero. A fixed vacancy of 60 ms instead leaves both hands empty about 1.30% of the time. For midpoint catches about 21.96% of exchanges have less than 60 ms margin. The denominators differ. Retiming those releases by at most 60 ms can guarantee 120 ms spacing. This assumes advance knowledge. It does not show that a performer can react in that time.

### Return order at a fixed hand clock

Count other catches strictly inside each absence. For separate alternating events with two held after each catch and a closed age list, the mean is n−2. For ties use the [packet balance](poi-windows.md). For a finite cut add the initial total age and subtract the final total age from (n−2) times the catch count to obtain the sum over completed catches. Eventual return alone need not give a limiting mean. [Q62–Q67](return-order.md) give the permutation test, exact counts, sharp variance bound and three matched five-prop examples. Each label averages 1,050 ms free on the chosen irregular clock, yet the variances in catch counts are 0, 6 and 16.

The [deadline extension](return-spread.md) corrects the endpoint bound for a nonzero remainder and counts all maximizing words. At a fixed period, variance determines the total distance of all overtakes in release indices and in catch indices. The number of overtakes can still vary.

[CatchAge](../lean/Juggling/CatchAge.lean) proves the finite accounting identities and their closed forms. The pooled number of appearances of age d after catches gives the number of waits reaching d on a closed cycle. Successive differences recover the full waiting histogram. The extension brought the imported declaration audit to 911. The [census](return_order.json) compares two enumerations over 5,264 accepted words across the tested domains.

### What the physical and statistical models add

A routed score does not determine clearance, forces or effort. [Gravilator and sampling](sampling.md) supply a collision counterexample and a condition for offset-independent samples. [Contact and guidance](limits/README.md) distinguish direct retention, active steering and passive support. [Assemblies](assemblies.md) and [Toss Ornament](ornament.md) track additional motion and return constraints.

In the [matched-flight calculations](../results/assessment.md) identical modeled flight duration can leave different all-free exposure and force bounds. Landing probability follows from a declared noise law. Numerical viability depends on resolution and control choices.

The [weak-signal test](../../../20261223095701_the_observability_of_juggling/weak-signals.md) compares a trace with copies delayed by one and two beats. Write V for half the integrated squared difference at each delay. With identical nonnegative pulses of positive energy supported within two beats, 3V₂ − 5V₁ is positive for 55500 and negative for 50505. A background repeating every beat cancels. In 2,000 simulated late starts of 50505 over 160 cycles, a fixed template chose the wrong word 1,767 times. The two-delay test was correct 1,530 times and left 470 open. An added disturbance shaped exactly like the target can still fool it. See the [seeded outcomes](../../../20261223095701_the_observability_of_juggling/weak-results.json).

Positions from 68 tracking files produced different candidate contact counts at three distance thresholds. The [forecast study](forecast.md) isolates 140 all-zero frames. At radius 0.14 the raw 547 entries include 135 across their boundaries. The remaining 412 are proximity entries. The [phase comparison](phase.md) uses ball acceleration alone to predict differences in hand-relative motion. Joint phase counts depend on the sampling interval. No independent contact labels are available. The human analysis has no observations. Fatigue, perceived harmony, actual recovery, and all seven experimental siteswap predictions remain unmeasured here.

## Rethrow verification, 28 December 2026

[The rethrow study](rethrow.md) adds four named Lean results, bringing the extended audit to 205. Three pairs of trajectories attain the bound. The rational checks cover continuous position, velocity, acceleration, jerk limits and the prescribed workspace. The Lean reduction assumes integrated velocity bounds. The measured examples are simulated, and the receiving hand is outside scope.

## Shared preparation verification, 28 December 2026

[Choosing after preparation](choice.md) adds three Lean results. The extended audit now checks 201 named results. The [replay](choice.txt) compares every labelled transition at four budgets and records the three-group SMT conflict. The continuous upper and lower bounds apply to the point model. The number of response classes applies only to the five listed preparations.

## Catch deadline verification, 28 December 2026

The [catch study](catch-deadline.md) adds five core theorems and eleven results in the extended Lean audit. The build checked dependencies of 1,362 imported theorem declarations. The extended audit checked 125 catalogue results and 73 additional named results. All 295 [formal comparisons](../results/formal_derivation_crosscheck.csv) matched, including nine exact catch measurements. The analysis suites passed 61 Ruby tests with 2,943 assertions and 768 Julia checks. The score check compared the original flight at 101 ticks. The alternative paths and proof assumptions are specified in the study.

## Verification record, 25 December 2026

- The [extended audit](check_proofs.rb) also checks 50 named results across eight files. Eight [Lean standard library proofs](checks/Cascades.lean) check 13 labelled schedules for the [66 cascade scores](../../../../demo/gravilator/README.md#cascades) and the repeated low label in all four [sprung routes](../../../../demo/gravilator/README.md#sprung-cascades). They also check waits, spin sequences, distances and minimum windows for the [poi comparison](poi-windows.md). Four [general results](checks/Poi.lean) cover packet accounting, agreement across rules and uniqueness after one error. The six Mathlib files include twelve [guided release and clearance proofs](checks/Launch.lean) and 16 [spin proofs](checks/Spin.lean) for the [controlled motion model](../../../../demo/gravilator/README.md#spins-and-controlled-poi). For [body turns](../../../../demo/gravilator/README.md#body-turns), Lean checks the two crossing schedules, the all-free flash windows and the four body-relative views of one room-fixed spin plane. [Foundations](foundations.md) identifies which reductions still need proofs. The [seven-label program](checks/Windows.lean) runs separately. The study checks now include [rank codes](checks/test_cut.py), [boundary ranks and rhythms](checks/test_foundations.py) and [multiplex and crossing tests](checks/test_recognition.py).

- A clean Lean 4.19 build audited 887 imported theorem declarations including auxiliary declarations. This count cannot be added to the study catalogues as independent findings. [Coordination](../lean/Juggling/Coordination.lean) proves the three-bit edit equivalence, the mixed-sign independent-choice criterion and the two-slot reduction. It checks integer budget steps for Q52, Q57, Q59 and Q61. It proves the summed inequality and equality criterion for arbitrary finite tick lists. The full phase geometry, irrational limits, routing constructions and optimization arguments have written proofs.
- [H001–H100 and R001–R025](catalogue.csv) include 95 parameterized statements, five finite certificates and 25 challenges with witnesses. [L001–L120](limits/catalogue.md) are conditional physical model results. Both Lean catalogues passed their dependency audits. [Gravilator](checks/Gravilator.lean), Observation, WeakSignal and Radio were also checked separately. H and R reproduced 525,200 and 147 numerical cases respectively. Enumeration does not extend quantifiers.
- The Ruby and Julia [comparison](../results/formal_derivation_crosscheck.csv) matched 277 rational rows exactly and nine Gaussian rows within 1e−10. Seven labelled siteswap schedules matched the Lean and JavaScript checks. The main Ruby suite ran 60 tests with 2,934 assertions and Julia ran 497 checks in the original comparison. The [labelled return extension](foundations.md#a-closed-form-for-each-starting-grip) adds 262 checks, bringing the rerun to 759. The passing suite also ran separately. The shared simulator check compared 1,554 words and 511 states, rejected three mutations and reported zero failures under its [declared comparisons](../lean/validation/README.md).
- The [external run](../lean/validation/short-flights-run.md) reproduced known disagreements. Of 112 scores, all six engines agreed on replay for 67 and on contact histories for 39. The unmodified gswap validator accepted 37 invalid decimal words and two invalid synchronous pairs. The unmodified siteswap package produced 20 catalogue discrepancies. The comparison copy with quantity-sensitive period reduction matched. Keep these failures visible when interpreting a successful reproduction.
- The [register](questions.csv) and [backlog](backlog.md) cover the same identifiers. The study verifier checks that correspondence, catalogue pointers, recorded counts and independently regenerated results. Use the [study commands](README.md), [Ruby and Julia instructions](../README.md), [Lean setup](../lean/README.md) and [physical limits checks](limits/README.md). External packages, tracking data and Mathlib require the specified separate inputs.
