# How late can the performer choose?

At 3.34 s the cue asks the performer either to stop C or to return the left hand to rest at its current position. Can the performer prepare once and still do either? This extends the [catch deadline](catch-deadline.md) with a second request. Both hands are empty at the cue.

**In this point model the first whole microsecond budget that keeps both choices open is 13,188 µs.** A shorter rest budget of 13,187 µs rules out every common preparation. Either task alone is still possible. The budget measures time available to return to rest after the cue. It does not measure perception, reaction time or the duration of a catch.

## One preparation for two requests

Fix the left hand position H at the cue and the same incoming ball C, depth restriction, shoulder, reach, acceleration bound of 16 m/s² per axis and stop deadline of 4.95 s as in the catch study. Let u be vertical speed at the cue, positive upward, and D the rest budget in seconds. Permit immediate branching on the cue.

- **Match** asks for first coincidence with C on descent and equal velocity. There is no retention requirement.
- **Stop** adds continued contact and a stop in reach. No particular lateral braking path is prescribed.
- **Rest** leaves C alone. The hand must be back at H with zero velocity by D. It may wait there.

If the performer knows the task before preparing, each request can have its own initial velocity. If the task is revealed at the cue, one prefix must support every request. In symbols, for a response relation R, the distinction is

    for every request g there exists a preparation p with R(p,g)
    there exists a preparation p such that for every request g, R(p,g).

The first assertion holds even with zero time to return. Take u = 0 for rest and u = 0.1 m/s for stopping. The second fails at 13,187 µs. Joining transitions on grip and position alone would incorrectly give the performer knowledge of the cue before it arrives.

## The continuous exclusion

Put v = |u|. Reflect the vertical coordinate so that initial velocity is v. To stop at H, the velocity at time r must be at least both v − ar and −a(D−r), where a = 16. The lines meet at h = (D+v/a)/2. A stop requires v ≤ aD. Integrating their maximum gives the minimum possible displacement

    (v² + 2aDv − a²D²) / (4a).

It must be nonpositive, so D ≥ (1+√2)v/a. Equality is attained in this coordinate by braking at −a until h and then accelerating at +a. For longer deadlines one may wait at rest. Additional constraints can only remove solutions.

The previous stop exclusion requires u > 0.087400 m/s. Even that lower bound requires more than 13,187 µs to return. This applies to every admissible preparation at H, including nonvertical velocities. The [Lean proof](checks/CatchDeadline.lean) combines the reflected displacement bound and the stop obstruction. It assumes the same integrated bounds as the catch study. It does not require the five-mode discretization below.

The [SMT-LIB file](checks/choice.smt2) independently asks for real s and u satisfying the approach, braking and rest conditions together. The three named groups form an inclusion-minimal conflict under the fixed time and descent constraints. Removing any one group gives a satisfiable relaxation. This is a diagnostic about those groups. It does not establish a physical path for any deletion. The positive control fixes the same u and meeting time as the constructive example.

## A shared prefix that works

Use u = 0.087402 m/s with no horizontal or depth velocity. Start at rest at H at 3.30 s. Apply vertical accelerations −25u per second then 75u per second for 20 ms each. At 3.34 s the hand is back at H moving upward. From that exact state the [rational path checker](checks/choice.rb) verifies three continuations.

- Match C at 4.037872 s.
- Meet C at 3.958486 s and stop with it.
- Return to H at rest in 13,188 µs without meeting C.

This also tightens the earlier sufficient speed of 0.087405 m/s. The lower exclusion at 0.087400 remains unchanged. The real-valued threshold need not occur at an integer microsecond. The control allows instantaneous changes of acceleration. A jerk limit could change even the first feasible integer budget.

## Which observations preserve the remaining choices?

The [TLA+ model](checks/Choice.tla) follows C from the right hand through release, preparation, cue, request and outcome. A and B have no active roles. A lost request has a terminal self-loop, so failure remains distinguishable from a deadlock. The model checks safety and possible finite responses. It makes no claim that a scheduler eventually delivers a cue.

Consider just five vertical velocities at H. Two modes are equivalent at a fixed budget if they can meet exactly the same requests. Match is always possible. These are the remaining responses. A dash means only Match.

| Velocity (m/s) | 13,187 µs | 13,188 µs | 15,089 µs |
| ---: | --- | --- | --- |
| −0.100000 | — | — | Rest |
| 0 | Rest | Rest | Rest |
| 0.087400 | — | Rest | Rest |
| 0.087402 | Stop | Stop and Rest | Stop and Rest |
| 0.100000 | Stop | Stop | Stop and Rest |
| Distinct response sets | 3 | 4 | 2 |

Increasing the budget only adds responses to each row. Nevertheless the number of distinct rows first grows and then shrinks. Every pair of modes differs in at least one column. A fixed encoding chosen before the budget is known therefore needs **five distinct values** to answer all three queries. The modes themselves suffice. Lean proves pair separation for this table. This is a one-request language. Longer words, other preparations and the required precision of a physical sensor remain open.

## Verification and limits

The [Ruby checker](checks/choice.rb) compares every reachable state and labelled transition with the independently constructed motion responses at four budgets, including 15,088 µs. It requires the invariant that no single preparation covers both requests to fail exactly where a common preparation exists. It also requires a counterexample to the claim that every preparation handles every cue. A solver error cannot count as a counterexample. [Julia](checks/choice.jl) recomputes the rest thresholds by integer square root and compares the possible response sets using its continuous meeting relaxation. The [recorded output](choice.txt) summarizes the four graphs and gives speeds in µm/s.

The direct squared-speed expression overflowed the bounded integer arithmetic of the tested checker. The specification uses exact whole-microsecond thresholds on its listed speeds. Ruby checks the polynomial with arbitrary precision and Julia recomputes the thresholds. The TLA+ table alone supplies no independent evidence for the kinematics.

This experiment follows the distinction between spurious and concrete traces in [Clarke et al., Counterexample-Guided Abstraction Refinement, section 1](https://www.cs.cmu.edu/~emc/papers/Papers%20In%20Refereed%20Journals/Counterexample-guided%20abstraction%20refinement.pdf). The [Z3 guide](https://microsoft.github.io/z3guide/docs/logic/propositional-logic/#unsatisfiable-cores) describes named constraints. The deletion tests establish minimality here.

From the analysis directory, use [tlx 0.4.0](https://github.com/tlaplus-x/tlx/releases/tag/v0.4.0) on PATH. The checker uses its Rust interpreter. No JVM is involved. Keep the Mathlib checkout and Lean toolchain from the catch study.

    ruby studies/checks/choice.rb | cmp - studies/choice.txt
    julia --startup-file=no --check-bounds=yes studies/checks/choice.jl
    z3 studies/checks/choice.smt2
    bundle exec ruby studies/check_proofs.rb /path/to/mathlib
