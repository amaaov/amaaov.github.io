# Siteswap and Holding Topology in Lean

This library formalizes periodic schedules, labelled retention, and deadlines for returning to contact. It accompanies [Holding Topology](../../../20260819100800_grip_algebra.md) and [the analytic derivations](../FORMAL_DERIVATIONS.md). The core library covers the finite model below and general statements about admissible histories.

[Coordination](Juggling/Coordination.lean) connects a three-object edit to the times when the other two disagree. For any positive inventory the independent-choice test for the mixed sign requires a persistent label of each kind. The remaining theorems use integer counts and durations. They include the pooled margin bound with its equality case, the two-slot reduction and the budget inequalities for a cascade, release displacement and cyclic runs. The [theory map](../studies/verification.md) distinguishes those proofs from the continuous-time arguments and [remaining work](../studies/backlog.md).

[CatchAge](Juggling/CatchAge.lean) represents one exchange by adding a release of age zero, removing one interval and incrementing all survivors. It proves finite identities for the mean, the second moment and the entire tail distribution, including the boundary corrections when ages do not close. [The study](../studies/return-order.md) gives the release-to-catch interpretation, the counting argument and the separate limits of finite evidence.

[CatchDeadline](Juggling/CatchDeadline.lean) proves persistence of impossibility under prefix extension, the observation criterion, relational composition and invariance under an independent passive holder. The [separate Mathlib checks](../studies/checks/CatchDeadline.lean) cover the real inequalities and a boundary in vertical speed. See the [proof scope and commands](../studies/catch-deadline.md#proof-scope-and-reproduction).

## Check the proofs

Use Lean 4.19.0 and its bundled Lake. There are no external Lean packages. From this directory run

```sh
lake build
ruby check_protocols.rb
```

The first command builds [Juggling.lean](Juggling.lean) and [Checks.lean](Checks.lean). The second uses Ruby with CSV support. It turns the [protocol rows](../siteswap_protocols.csv) into temporary Lean examples, checks the labelled routes, computes the occupancy histogram at exact tick resolution, and compares it with both saved [Ruby](../results/siteswap_hypotheses_ruby.csv) and [Julia](../results/siteswap_hypotheses_julia.csv) results. It does not regenerate those files.

For a first experiment, save the following as Example.lean here and run `lake env lean Example.lean`.

```lean
import Juggling
open Siteswap HoldingTopology

#eval residues [5,3,1]
#eval decide (Vanilla [2,1,0])
#eval enumerate 2 2
#check Siteswap.vanillaAverage
#check shortestInside
#check Tour.deadlineBound
#print axioms Five.optimalDeadline
```

The residues are [2,1,0]. The second word has integer mean 1 but sends all three slots to residue 2, so the validity test returns false.

## Check the live simulators

After `lake build`, run `node check_simulators.mjs` with Node 22 and a C11 compiler. On macOS, if the default compiler cannot find the correct SDK, use `SDKROOT=$(xcrun --sdk macosx --show-sdk-path) node check_simulators.mjs`. The [validation notes](validation/README.md) describe both directions of the comparison and the timing differences.

For independent implementations, see [Juggling Lab and gswap](validation/external/README.md). The external check separates parser acceptance, route balance, reproduction of the written heights and contact timing. `Realization.replays` compares the height at every beat over the least common multiple of the two periods, allowing rotation. [Checks.lean](Checks.lean) gives a balanced two-object route that fails to replay `13`.

## What is assumed

The rules of a model are explicit arguments or fields of structures. There are no juggling axioms. The build checks the imported theorem dependencies against Lean's propext, Classical.choice and Quot.sound. It rejects proofs that rely on sorryAx, native evaluation as an axiom, or custom assumptions outside that list. Its declaration count includes compiler-generated lemmas. A definition of type Prop names a statement. A theorem supplies its proof.

## 1. Siteswap

[Schedule](Juggling/Siteswap.lean) uses a positive period and a list of throws. A slot is a beat and a lane. A lane can identify a hand or a performer and hand together. Every arrival slot must occur as often as it departs. Repeated slots support multiplexing. Balance implies that all departure beats are in range. The empty schedule is possible for a positive period. The empty vanilla word is invalid.

For a throw at beat i of height h, the destination beat is (i+h) mod p. Its contribution to the number of objects is the number of period cuts crossed, floor((i+h)/p). Summing the division identities and cancelling the permuted beat sums proves `average`. The lane-aware theorem includes multiplex schedules. In a vanilla word, zero occupies its own slot with zero contribution. An empty multiplex beat is an empty list. In the queue model an empty beat means there is no action due.

[Transformations](Juggling/Transformations.lean) proves the vanilla permutation test, collision freedom, phase translation, legal destination exchange, raising a height by a period, and projection to a single lane. The last implication is one-way. [Periods](Juggling/Periods.lean) proves the one-landing criterion and the equivalence between a bijection of residues and the corresponding lift to signed period numbers. The time map advances by the throw height.

[Two heights](Juggling/TwoHeights.lean) characterizes a bijective landing map for a word using heights a and a+d by invariance of the marked positions under translation by d. It proves preservation by every natural multiplier. [Holding Numerology](../../../../demo/holding_numerology/README.md#two-heights) derives the count of such words and tests the decimal cases.

[Landings](Juggling/Landings.lean) represents the state by offsets until future actions. One beat consumes every zero and counts down positive offsets. A height h schedules a new offset h-1. The next queue is specified up to permutation. The model permits repeated offsets. Vanilla use requires distinct offsets. Object conservation and the sum of remaining times give a second proof of the average law for a closed run. Primitive means no earlier return to the selected starting queue. A prime cycle would forbid every repeated state.

[Enumeration](Juggling/Enumeration.lean) proves the one- and two-beat classifications and the membership specification for the bounded search. It spends at most p times the object bound in total height. The search is exponential and intended for small cases. Membership alone does not establish a cardinality formula.

[Chung and Graham](https://fanchung.ucsd.edu/wp/pjs.pdf), sections 1–3, describe the state graph and primitive sequences. [Juggling Lab](https://jugglinglab.org/html/ssnotation.html) describes holds, crossing and multiplex notation. This library accepts numeric words and already routed throws. It leaves string parsing, synchronous spacers and hand expansion to the caller. A 2 can be marked held or thrown. Include hand and object identity in the routing period, which may exceed the written period.

## 2. Retention and paths

[Readings](Juggling/Readings.lean) proves recovery of the three integer dwell bins and uniqueness of the five neighbour counts from two weighted readings. It assumes the bin formulas and counting bounds. The [derivation and counterexamples](../../../../demo/holding_numerology/README.md#two-readings) specify the contact assumptions and the timing information lost in the totals.

[Separation](Juggling/Separation.lean) checks conditional lower bounds on the maximum bin difference through 15, 25 and 35 beats. Two interval covers check the rational arithmetic of the upper bounds. The [precision study](../../../../demo/holding_numerology/PRECISION.md) proves the counting inequalities and supplies the finite word witnesses used by the bounds.

[Retention](Juggling/Retention.lean) models a fixed domain of n labelled objects as Fin n → Bool. Weight counts retained objects. The empty domain has neither existence flag and takes the sign ∅. Mixedness requires both a held and an unheld object. Concatenating disjoint domains joins their two existence flags. [Signs](Juggling/Signs.lean) projects weight to those flags and proves that total pairwise disagreement is twice mixed duration for three labels on any integer-weighted trace. The [unrestricted parity proof](../studies/signs.md) uses the known not-all-equal expansion. `cyclicBalance` proves the signed packet identity for a closed trace of parity flags. The [order and error bounds](../studies/closed_observations.md) use additional written arguments. [ScheduledShares](Juggling/ScheduledShares.lean) checks two pairs of labelled schedules, timing, per-hand capacity and joint counts. The [general order and minimal period proofs](../studies/scheduled_shares.md) are written arguments.

[Cube](Juggling/Cube.lean), [Paths](Juggling/Paths.lean) and [Events](Juggling/Events.lean) prove the following results for elementary one-object changes.

- Occupancy change equals captures minus releases. A closed path has even length.
- A state withstands every sequence of at most s changes while staying mixed exactly when s < q and q+s < n. Such states exist exactly for n ≥ 2s+2.
- The induced interior is nonempty and connected exactly for n ≥ 2s+3. At equality with 2s+2 every vertex is isolated.
- Whenever the interior is connected, any two vertices admit an internal path of Hamming length. Every path has at least that length. The proof corrects one differing label at a time in a direction that preserves the occupancy bounds.

For a packet in which each changed label switches once, every intermediate corner remains mixed exactly when one label stays held and one stays free. [Continuation](Juggling/Continuation.lean) derives the admissible face dimensions, separates single changes from sensitive blocks, and defines finite-horizon viability and recovery at a specified step. An atomic exchange need not admit an internal sequential ordering.

## 3. From schedule to observation

[Realization](Juggling/Realization.lean) requires each labelled route to balance and cross exactly one period cut. A non-hold action starts a half-open flight of height times beat length minus dwell. Dwell here is the time before the next release. A hold stays on its lane. The explicit three-object witness gives two different occupancies at the same tick of the same schedule. No function of that schedule alone can recover occupancy for all compatible realizations.

[Timing](Juggling/Timing.lean) uses integer ticks for circular overlap, cascade shares, a cross-multiplied Shannon relation under two time budgets, the second factorial moment, and a finite nonnegative load bound under an impulse budget. [Statistics](Juggling/Statistics.lean) counts mixed bit vectors and solves the scaled first-hit recurrence at three and five objects. The recurrence assumes uniformly chosen single-bit flips. Neither a probability model for human motion nor a continuous force law follows from the count.

[Dwell windows](Juggling/DwellWindows.lean) proves the adjacent-sum ambiguity and its anchor and odd-period cases. It checks labelled schedules at two dwells and the overlap criterion for a double release. The [study](../studies/dwell.md) gives the continuous timing argument and the source comparison.

[Contact order](validation/contact-order.md) studies when changing the clock and dwell preserves the sequence of labelled states. It includes a proved sufficient condition, an open boundary criterion and an executable comparison with Juggling Lab.

[Digit order and repetition](validation/word-structure.md) gives the local exchange criterion, a height bound, a census of shortest cyclic spellings and a separate simulator comparison.

[Short flights and time reversal](validation/short-flights.md) includes ones, compares two timing rules, and tests six more external packages.

## 4. The geometry of return

[Returns](Juggling/Returns.lean) defines a periodic walk through every allowed state. Repetition is permitted. A deadline d requires each unheld object to be held again within the next d elementary changes. Holds have no upper duration bound. This clock counts events, not seconds or siteswap beats.

[Deadline](Juggling/Deadline.lean) proves that d ≥ n for every such covering walk. Let U count distinct labels seen held from a starting state through k more changes. Then

    2 U ≤ q(start) + q(end) + k.

A release cannot add a label. A capture adds at most one. Choose a starting state with q = s+1, guaranteed by coverage. After d steps every label has been seen held. The final state holds at most n-s-1 labels. Substitution gives 2n ≤ n+d.

[Five](Juggling/Five.lean) and [Certificates](Juggling/Certificates.lean) give two witnesses for n = 5 and s = 1. The 20-step tour visits all 20 states with deadline 7. The 26-step walk covers them with deadline 5. The latter requires different next catches from the same held set {4,5}. The certificates check wraparound as well as internal transitions. Together with the general bound, `Five.optimalDeadline` proves that a covering walk of some period exists exactly for d ≥ 5.

[Short-flight thresholds](validation/clocks.md) gives the two timing conditions, a test with independently timed hands and the scope of the Lean inequalities.

## 5. Proof obligations and hypotheses

[Questions](Juggling/Questions.lean) keeps these statements separate from theorems.

- Known results to formalize include the [central levels theorem](https://arxiv.org/abs/1912.01566) for odd cubes with the parity obstruction for even cubes, and the written-word counting formula in [Tou, slide 18](https://faculty.washington.edu/etou/documents/TouE-AdvancedJugglingTalk.pdf#page=27). The latter is `Siteswap.CountingLaw`. Rotations and repetitions count separately.
- [ClosedQueue](Juggling/ClosedQueue.lean) proves `Questions.ClosedQueueCharacterization`. For a nonempty vanilla word a closed run alone suffices. Every prefix queue is collision-free, and `Siteswap.uniqueClosedQueue` identifies the starting multiset at a fixed phase.
- [Excursion](Juggling/Excursion.lean) proves `Questions.ReturnTime` and uniqueness for the scaled recurrence. The [study notes](../studies/README.md) give the probabilistic argument and the separate Mathlib catalogue.
- [Switching](Juggling/Switching.lean) proves that a common dwell preserves next-event agreement and bounds the empty-hand time difference for Hands and Objects. Its `Recorded` predicate restricts the more permissive `Fits` relation to the recorded flight and hold policy.
- [Hybrid](Juggling/Hybrid.lean) checks both affine permutation conditions, the multiplier determined by two heights, the normalized three-position congruence, additivity from the full pair identity and phase exclusion at one third. The [counting and continuous-time arguments](../studies/hybrids.md) specify the extra steps outside Lean.
- [MatchedRhythms](Juggling/MatchedRhythms.lean) checks two sixteen-slot rhythms that agree on pair counts and four-slot words but have different five-slot peaks.
- [Reconstruction](validation/reconstruction.md) gives the Lean observation criterion, complete overlap counts for five and seven labels and two unrestricted completion searches on the nine-label reference.
- [Missing catches](validation/observations.md) covers the Lean erasure bound, prefix and sparse observations, even-ball searches, simultaneous arrivals and measured proximity.
- [Reconstructing a siteswap](validation/recovery.md) gives a sufficient prefix for bounded heights, sharp observation and error thresholds for 883 words, and examples with and without a marked cut.
- [Covering walks](validation/coverings.md) settles `FiveDeadline`, `SevenExclusion` and `SevenOptimum 80` by a combination of proofs and exhaustive finite exclusions. Lean verifies the witnesses, the lower bound on wait and the odd-even deadline equivalence. The minimal-period exclusions remain to be formalized. The [symmetry search](validation/symmetry.md) also counts the seven-label optima. `HoldingTopology.Nine.optimum` proves a minimum period of 252 for every deadline at least nine. The general `TightTour` question remains open here.
- `PacketRisk` is a proposed ordering test on matched observations. It can hold vacuously without comparable pairs. Testing it requires defining exposure, matching and failure and collecting data. It cannot establish causation.

Further work includes the full enumeration of prime and multiplex cycles, general stochastic laws, continuous mechanics and formalizing the [explicit homeomorphism](../studies/README.md#a-filled-square-changes-the-question) of the unrestricted mixed cubical space to a sphere.

[Pair.lean](Juggling/Pair.lean) proves five results for two holders, including the adaptive inspection budget with one known list. See the [observation model and proof scope](../studies/poi.md).

[Observer](Juggling/Observer.lean) proves when two distinct bounded binary queues agree on all legal strings through a specified depth. It also proves local uniqueness of the launch time from its mark and nominal landing, the arithmetic for exchanging two equal-mark arrivals and the endpoint identity. The [study](../studies/observer.md) supplies the queue reduction, cardinalities, periodic witnesses, timing bounds and grid proof separately.
