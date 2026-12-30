# Grip Algebra studies

[Interactive research atlas](atlas/index.html) · [Verification scope and database](atlas/README.md)

[Theory and verification record](verification.md) · [Single research backlog](backlog.md) · [Question register](questions.csv)

[Results across the 99 questions](open-results.md) · [Proofs and experiments on deadlines, phases and return order](frontier.md)

[Do the balls take turns?](phase.md) finds a relation to hand motion from the ball alone. Independent shifts and a smooth predictor test whether the signal needs discrete states.

[Where will the ball be?](forecast.md) starts from missing coordinates and a forecasting task. It finds a hand bias in the measurement rule and tests when the other tracks help.

[What if holding explains nothing?](empty-hands.md) tests release timing against grip, reverses a force ranking and checks the only joint gap in a filmed sequence.

[The last choice while holding C](rethrow.md) gives a sharp time for choosing between retaining and rethrowing the same ball under three jerk limits.

[How late can the performer choose?](choice.md) tests whether the same preparation supports two different responses to a cue. It combines a TLA+ state graph, SMT-LIB constraints, rational paths and Lean proofs.

[A deadline inside one grip state](catch-deadline.md) separates reaching the ball, matching its velocity and stopping within reach. The same grip, hand position and speed can leave different continuations open.

[When the last return is lost](drop-zero.md) follows the active set through a drop, separates empty hands from an empty episode and finds the first number of props for which complete sign observations can hide a difference in drop count.

[How many drops can the same signs hide?](drop-spread.md) gives sharp bounds, compares two sampling laws and links scoring rules, experiments and empty landing schedules to the measurement problem.

[When does a miss become unavoidable?](rescue-clock.md) distinguishes a lost opportunity to save everyone from the loss of a particular return. It gives the last start for each target number of catches.

[One missing catch opportunity](recovery-phase.md) tests delayed recovery, shifts a single gap and compares the resulting patterns with a feedback artifact.

[Does zero reset the clock?](restart-clock.md) separates a pause from a change of readiness and tests when two restarts give the same future catches.

[Four contacts in sixteen ticks](contact-rhythm.md) connects maximal evenness, Morse timing, authenticated records, gait diagrams and a bounded movement to the same contact traces.

[The cost of one uninterrupted opening](rest-cost.md) gives exact bounds for unequal hold lengths and explains why an odd number of paired contacts changes the cost of a long rest.

[Returns under a deadline](return-spread.md) gives the exact maximum variance, counts the orders that attain it and shows why two identical wait histograms can hide different numbers of overtakes.

[When does the grip come back?](grip-modes.md) compares two three-club scores with the same throw counts per club. It gives the minimum number of grip changes needed to close the loop and the cost of locating them in a recording. [How much replay?](grip-access.md) gives the exact observation cost under a pass limit or a rolling window.

[One missing flight](one-missing-flight.md) determines where to record the number held before a flight distance goes missing. It tests joint requests for empty hands and measures how long an observer needs to watch a Gravilator loop without a start cue.

[Where can you clap?](signed-events.md) recovers a score from flight lengths counted in events. Two empty intervals can be certain even when neither has a known place. A separate experiment finds the fewest samples that preserve the distinctions in a Gravilator catalogue.

[When does the hold end?](criteria.md) follows a ball from hand to air. Changing the rule for holding reverses the order of two rhythms. The same study gives the continuous comparison of 55500 and 50505.

[What can five throws tell us?](poi-windows.md) compares spin sequences on the same hand schedule and counts catches inside a flight when two props land together.

Explore [66 cascade scores](../../../../demo/gravilator/README.md#cascades) and their [13 labelled schedules](checks/Cascades.lean).

Try [the rhythm game](../../../../demo/grip_game/index.html). Two people can play the same release counts with very different waits for the next ball. The question here is which information about one performance is enough to continue it as another.

[What is still possible at the next catch?](continuation.md) follows the same ball through a change of hands, computes the length of an opening and tests whether two rescues fit. [Twelve transition hypotheses](interventions.md) separate counterexamples, measurements and open questions Q32–Q38.

[What survives a change of dwell?](dwell.md) compares a tutorial, practice records and a siteswap list. Q39–Q41 ask when a change of timing separates identical signs, whether a count trace predicts the change and which observations survive across the three sources.

[Which throw can follow the same grip?](observer.md) takes Q42–Q46 from the games. Two loops agree even on every hand change and still admit different second throws. A timed cue can reveal the missing pairing. A whole Sudoku grid can distinguish rows that look alike in isolation.

[How far can one hold move?](harmonization.md) follows Q47–Q51 from one catch to independent phase shifts. Q61 gives the optimal radius when individual holds and free intervals have a minimum duration. Two four-object scores agree at every count and on each separate rhythm, yet one allows twice the shift. [Hands and perceived coordination](harmonization-experiments.md) takes Q52–Q53 to a cascade and a timed rest.

[Five release rates in two hands](polytempo.md) covers Q54–Q57. The odd denominators persist as a bound on total catch margin even when release gaps vary. [Two rigid clocks](polytempo-clocks.md) takes Q58–Q60 from arbitrarily close releases to the least adjustment needed for a positive margin.

[How many catches fit inside one absence?](return-order.md) takes Q62–Q67 from the three-prop threshold to an exact return-order test. The mean is fixed on a complete circulation, while the spread can change even at matched individual mean free durations.

## What has been checked

The [physical limits supplement](limits/README.md) studies releases with passive floor support, guided objects, hand and prop constraints, and simulation error. Its [L001–L120 catalogue](limits/catalogue.md) has a separate Lean audit and [measurement plan](limits/experiments.md).

The [catalogue](catalogue.csv) points to a Lean declaration, its hypotheses, the number of numerical checks and the axiom audit for each entry. H001 through H100 consist of 95 parameterized statements and five finite certificates. R001 through R025 identify rejected assertions. Read an R title as the conjecture being challenged and the adjacent claim as the witness. The formal statement in the linked source controls the scope. Some witnesses check an example used in an argument. Physical interpretations require the additional model assumptions.

| Range | Subject | Formal source |
| --- | --- | --- |
| H001-H020 | Grip, observation, routing and packet capacity | [Holding](proofs/Holding.lean) |
| H021-H040 | Spacing, phrase generation and failure models | [Rhythm](proofs/Rhythm.lean) |
| H041-H060 | Flight, impulse and power | [Motion](proofs/Motion.lean) |
| H061-H080 | Tethers, memory, rebound and limits | [Material](proofs/Material.lean) |
| H081-H100 | Radiation, system boundaries, clocks and work | [Light](proofs/Light.lean) |
| R001-R025 | Counterexamples | [Rejected](proofs/Rejected.lean) |

The [99 questions](questions.csv) distinguish local results, unfinished Lean goals, experimental questions and literature leads. The [34 families](families.csv) and [16 foundations](foundations.csv) connect the identifiers to model assumptions. The [bibliography](bibliography.csv) preserves 91 discovery records from the supplied literature collection. Their presence does not establish priority, applicability or the current status of an open problem. The [finite results](results.json) are reproducible separately from Lean. Only the numerical checks for H057 and H067 use floating-point comparisons in the H/R catalogue.

[Return times and filled faces](foundations.md) gives the biased-choice theorem, the reverse queue count, the sphere proof and the scope of the window searches. [Partial rhythms](recognition.md) covers the length-63 bound, crossing schedules, timestamps and multiplex tests. The [eight-label witnesses](../lean/validation/observations.md) distinguish the two choices of central layers.

## Same grips, different paths

[Toss Ornament and the patch bay](ornament.md) separate queue return, labelled return and hand phase. The swing study distinguishes a late forecast from a change in free time and recovers double holds from the free share and the mean count when at most two are held.

[Gravilator](../../../../demo/gravilator/index.html) compares two cascades with the same labelled hand contacts. In one, successive throws collide. [The study](sampling.md) gives the real-time encounter criterion and an independent discrete result. Periodic sampling recovers the full sign shares at every offset exactly when entries and exits balance in each offset class. Both statements have Lean proofs. The [poi comparison](sampling.md#a-held-handle-with-zero-tension) shows how the same continuous grip can accompany a loaded cord or a slack fall. It includes the tension and radial impulse identities.

[Parts, persistent holds and invisible rethrows](assemblies.md) compares a ball fixed to a ring with one kept in a separate grip. The two additions change the mixed complex differently. With three varying grips and a fourth always held, identical pair statistics can hide exactly a quarter of the observation time. The same study counts the schedules behind a complete labelled trace.

## Which results overlap?

The [comparison of claims](overlap.md) identifies reused proofs, special cases, counterexamples and earlier literature. Q01 and H001 are the same proposition. Q26 and Q30 coincide on some periods and separate in opposite directions at nine and fifteen. H004 now has a nonempty starting domain, with zero mixed probability defined separately for no objects.

## Counting from the original signs

[Q31 and the counting proof](signs.md) starts with the two existence flags, separates labelled sets, episodes and time shares, and counts simultaneous changes by their number of flipped bits. For arbitrary binary traces the least group size needed to recover mixed time from all joint time shares up to that size is the largest even number at most the number of active labels. The three-object identity is checked in Lean. The parity bound is a written proof with [enumeration](signs.csv) through ten objects.

[Closed observations](closed_observations.md) continues Q31 under a different timing assumption. Four unconstrained balls can require all four labels to determine mixed time. On a closed walk with one change per equally weighted step the six pairs suffice. Capacity and simultaneous changes have separate effects.

[Scheduled contacts](scheduled_shares.md) answers the realization question for a common dwell, two hands with a per-hand capacity and optional rests. The time-weighted threshold changes at one beat for alternating flights. The two twelve-beat multiplex words agree on all proper groups of four balls. The hand partition matters to the proof of minimal period.

## Hybrids and extremes

[Three changes and three clocks](hybrids.md) covers Q25 through Q30. The fixed-inventory search counts all normalized rows through length thirteen. An infinite construction improves on every affine row at certain composite lengths. The clock study compares three-contact limits with exact finite sweeps and establishes the minimum and maximum shared time at each duty fraction.

## A return to either boundary

Choose one of $n \ge 2$ coordinates uniformly and independently on each move and flip it. Stop at either the all-free or all-held configuration. Starting from a boundary, count the first move too. At any mixed state a prescribed sequence of at most $n$ flips can reach a boundary with probability at least $n^{-n}$. This gives a geometric tail bound by blocks, hence a finite expectation. First-step conditioning gives the [recurrence](../FORMAL_DERIVATIONS.md). Its finite linear system has rational coefficients. Uniqueness follows by applying the maximum principle to the difference of two solutions, since any interior extremum propagates to a boundary. This also gives rationality by elimination.

[Excursion](../lean/Juggling/Excursion.lean) starts at the integer-scaled recurrence. For any positive common scale $d$ and any solution $e$, it proves

$$d + e(1) = d\,2^{n-1}.$$

The sum over all labelled states of a one-flip neighbour sum equals $n$ times the original sum. Complement symmetry gives equal boundary terms, so summing the recurrence cancels every interior contribution. The proof also gives uniqueness on the entire interval $0,\ldots,n$. At five objects the first flip costs one and the remaining wait averages fifteen. This solves `Questions.ReturnTime`. [Passage](checks/ReturnTime.lean) separately proves boundedness and the limiting recurrence from finite-horizon first steps, including unequal positive weights.

As an independent check, the finite cube walk is irreducible and uniform stationarity follows by counting incoming edges. The stationary mass of the two opposite vertices is $2/2^n$. Applying [the return formula in Lemma 10](https://utstat.utoronto.ca/craiu/Papers/adversarial_final1.pdf#page=15) with the stationary law conditioned on that pair gives the same answer. Complement symmetry makes either starting vertex equivalent. A player making deliberate choices generally has a different law.

## The queue at a cut

For Q04, put one counter at offset zero for a ball due now. Other offsets count beats to landing. An empty beat slides the counters. A positive height $h$ consumes one due counter and inserts a new one at offset $h-1$ after the slide. Before the five in 531, the sorted offsets are (0,1,2), then (0,1,4), then (0,2,3) and finally (0,1,2) again.

[ClosedQueue](../lean/Juggling/ClosedQueue.lean) proves the equivalence in both directions. The useful invariant is a multiset identity for a length-$p$ segment with initial queue $Q$ and final queue $R$.

$$Q \uplus [i+h_i]_{0\le i<p} = [0,\ldots,p-1] \uplus [p+r]_{r\in R}.$$

A zero contributes its own index on both sides. For a nonempty segment the identity suffices to realize the run. Comparing counts at zero forces the first move. Decrement the remaining positive offsets and repeat. At the final step the list may be reordered.

If the queue closes, reduction modulo $p$ cancels both copies of the queue, giving the permutation test. In the other direction, for each target $x=i+h_i$ subtract $p$ repeatedly, adding each nonnegative result to the initial queue. The resulting chains telescope to the identity above. To see uniqueness, compare two closed runs at successive offsets. Below $p$ no shifted queue contributes. At $k\ge p$ the difference is the difference at $k-p$, already zero. This fixes the multiset at a marked cut. It does not assign physical names to the balls. Any repeated offset would count down to two arrivals at a single beat, so even the intermediate queues under arbitrary reordering have distinct entries. The separate [enumeration](checks/route_checks.py) covers 19,607 words of lengths one through five with heights zero through six. It accepts 1,041.

## How many changes disappear at a beat?

For Q05 take the full labelled period in [contactBoundary](../lean/Juggling/ContactOrder.lean). Assume the route fits at dwell 3/2 beats. For each prop, mark half-open arcs from every scheduled start to its scheduled destination, including holds. Count each lap. The number covering a point is constant since starts and ends balance at every beat. Their total length is one period by [returnPeriod](../lean/Juggling/Realization.lean), so each point is covered once. Every height is at least two under this dwell assumption.

At beat $t$ let $R_t$ contain the props released into flight and $C_t$ the flying props with scheduled destination $t+1$. Holds cause no change. A prop in $C_t$ is inside its nominal arc at $t$, so it cannot also start an arc there. Thus the sets are disjoint. At dwell 1/2 the catches in $C_t$ occur half a beat after the releases in $R_t$. At 3/2 they occur half a beat before them. At one beat they coincide. Count transitions of the labelled state including the seam. Each coincident pair of nonempty sets contributes one change in place of two, even in a multiplex.

$$N(1/2)=N(3/2)=N(1)+\#\{t:R_t\ne\varnothing,\ C_t\ne\varnothing\}.$$

This is a written proof under the stated schedule assumptions. The finite check covers 184,691 pairs of tracks through period ten, including 109,014 with a positive loss. Formalizing the arc-coverage argument and connecting the count to the Lean trace remain open. Equality of counts does not specify cyclic order.

## What survives a change of score

[Hands and Objects](../../../../demo/grip_game/composition.mjs) each contain ten releases over sixty ticks. The score is cyclic. A cut includes all events at its tick. A held ball stays with its hand until its scheduled release. An airborne ball keeps its next receiver and catch time. Future throws may change freely. One hand can hold at most one ball. The experiment restricts the common dwell to zero through six ticks. Seven would double-book a hand in O.

With a fixed assignment of ball names, let a booking be the next release hand and wait $w>0$. At common dwell $d$, the next event is a release in $w$ if $w\le d$ and a catch in $w-d$ otherwise. Recover the booking by adding $d$ only to catch waits. [Switching.fixedDwell](../lean/Juggling/Switching.lean) proves that equal pending events are equivalent to equal bookings. The same inverse works for any common admissible dwell and for every fixed renaming. If the two sides use different dwells, a catch one tick away could precede a release in two or three ticks. That counterexample is in the same file.

The [independent phase comparison](checks/transition_check.py) and the [interactive implementation](../../../20261221163750_the_mathematics_of_juggling/experiments/switching_clocks/switching.mjs) agree on all 25,200 tick pairs across the seven integer dwell choices. At four ticks of dwell:

| Observation | Matching pairs out of 3,600 |
| --- | ---: |
| Same sign α, ακ or κ | 1,792 |
| Number held | 1,376 |
| Same set of held labels, ignoring hand | 1,120 |
| Each named ball's current hand or absence | 1,024 |
| Next event, hand and wait after one fixed renaming | 12 |
| Same commitments with original names | 2 |
| Original names plus vertical arrival speeds of airborne balls | 0 |

At this dwell the counts in order α, ακ, κ are (28,32,0) in H and (32,28,0) in O. Their dot product $28\cdot32+32\cdot28=1792$ counts all matching signs. The renaming test and the current labelled grip test use different equivalences. The two labelled cuts are (48,24) and (49,25). Swapping A and C adds (20,26) through (29,35). At (49,25) the next release of B is one tick away. In H its next flight would last 21 ticks to the right, in O 16 ticks to the left. Ball A already has seven ticks left in flight, with total durations eleven and eight. In uniform gravity at equal release and catch heights the vertical arrival speed is $gF/2$ for total flight time $F$. At 30 ticks per second the required speeds differ by 0.4905 m/s for $g=9.81$ m/s². Position, reach, effort, air drag and collision avoidance would need further constraints.

## When the hands are empty

The mean number held is $10d/60$ in both scores. Count the union of the ten dwell intervals to find the time with both hands empty. Since intervals on a given hand have disjoint interiors, there are no triple overlaps. A cross-hand pair at circular distance $r$ contributes $\max(0,d-r)$ to the correction. In H the distances below six are 0, 0, 5, 5, 5, 5. In O they are 0, 0, 2, 2. Thus

$$E_H=60-8d+4\max(0,d-5),\qquad E_O=60-8d+2\max(0,d-2).$$

The difference $E_O-E_H$ vanishes through two ticks, grows with slope two to five ticks and falls with slope minus two up to six. Its unique maximum is six ticks at dwell five. This is 0.2 s in a two-second bar. [Switching.maximumGap](../lean/Juggling/Switching.lean) verifies the distance lists and arithmetic at every positive integer scale, covering rational dwell. The interval argument supplies the link to time and also applies between rational samples.

## A filled square changes the question

In the first of the [six studies](../../../20261221163750_the_mathematics_of_juggling/studies.webm), keep the mixed vertices of the four-cube. The connected graph has 14 vertices, 24 edges and eleven independent cycles. Fill all 12 allowed squares. In any dimension the unbuffered filled set consists of points with minimum zero and maximum one. Subtract the coordinate mean and normalize to unit length. The inverse on the unit sphere in the zero-sum hyperplane subtracts the minimum and divides by the range. Both maps are continuous, with nonzero denominators. In dimension four the resulting surface is a two-sphere.

For buffer $s$ keep precisely ranks $s+1$ through $n-s-1$. Triangulating each face by chains gives the order complex of those ranks. Any permitted chain lies in the face between its extremes. [Wachs, Example 3.4.3](https://arxiv.org/pdf/math/0602226#page=63) gives a wedge of spheres of dimension $n-2s-2$, one per permutation with exactly those descent positions. [The finite check](checks/holding_topology.py) independently compares mod-two boundary ranks and descent counts for two through nine labels. At nine labels and buffer three it finds 379 independent graph cycles. The homology calculation alone would not prove the homotopy type.

## Which measurements distinguish the rhythms?

In the film at 00:06, twenty grips form a closed walk. At 00:11 the two voices pulse five and seven times in five seconds. At 00:16 the rings play X = {0,1,5,8,10} and Y = {0,1,4,9,11} in a sixteen-slot loop. The [audio event table](onsets.csv) uses local times for each shot. [MatchedRhythms](../lean/Juggling/MatchedRhythms.lean) checks identical four-slot histograms and pair counts at every cyclic offset, the [interval-count observation](https://atiam.ircam.fr/Archives/Stages0809/Mandereau.pdf#page=15). The five-slot maxima are two and three. The sums of squared window counts both equal 45, while the sums of cubes are 85 and 91. This concerns the binary triggers. The two instrumental sounds differ.

[Enumeration](checks/compare.py) fixes five hits and identifies rotations, retaining reflections. Among lengths five through sixteen the first qualifying length is sixteen, with four qualifying pairs among 273 rotation classes. The six-hit restriction would give a different answer. A twelve-slot witness is included. [Phrase generation](checks/phrases.py) distinguishes a bridge conditioned on return from an unconditioned failure experiment.

At 00:20 gravity and a reflecting wall give different returns, even from the same launch speed. At 00:24 two light pulses of equal energy change relative direction. Their total energy stays fixed while the invariant mass of the pair changes. The model statements and their limits are indexed under H041-H060 and H081-H090.

## What to measure next

- For Q20, match release counts, exposure, pattern and performer. Mark catch and release intervals, uncertain ordering, simultaneous packets, recovery and actual drops separately. Keep the two sides of an interruption. Check whether a model using pending events improves prediction on held-out trials over a model using current grips alone.
- For Q21, apply the X and Y patterns to the same instrumented elastic sample with matched impulse per strike. Randomize trial order, allow residual motion to decay between runs and compare pre-strike displacement and peak force. The mathematical peaks do not predict the sign of a fatigue effect.
- For timing, [generate the reference MIDI](checks/rhythm-walk.py) or a Euclidean pattern and compare paced, drifting and interrupted runs. Keep musical errors separate from missed contacts. A recording of total catches and elapsed time alone cannot identify the release history.

## Reproduce

From this directory use Python 3.12, Node 22.14 or newer and Ruby with CSV support. The core Lean project uses Lean 4.19.0 and its standard library. The separate H/R suite and the four [additional studies](foundations.md), [spin geometry](checks/Spin.lean) and [guided releases](checks/Launch.lean) also need an existing Mathlib v4.19.0 checkout with compiled dependencies. Pass its root to the last command. No Mathlib dependency is added to the core build.

```sh
python3 -B checks/signs.py > /tmp/grip-signs.csv
diff -u signs.csv /tmp/grip-signs.csv
node checks/signs.mjs
python3 -B checks/packet_phases.py
node checks/scheduled_shares.mjs > /tmp/scheduled-shares.csv
diff -u scheduled_shares.csv /tmp/scheduled-shares.csv
python3 -B checks/observation_order.py > /tmp/observation-order.csv
diff -u observation_order.csv /tmp/observation-order.csv
python3 -B checks/trade_overlap.py > /tmp/trade-overlap.csv
diff -u trade_overlap.csv /tmp/trade-overlap.csv
python3 -B checks/verify.py > /tmp/grip-results.json
diff -u results.json /tmp/grip-results.json
node checks/grip-clocks.mjs --test
node --test checks/catch-deadline.test.mjs
python3 -B checks/transition_check.py
(cd ../lean && lake build && ruby check_protocols.rb)
bundle exec ruby check_proofs.rb /path/to/mathlib
```

To run the seven-label computation separately, run `lean --run checks/Windows.lean` with the compiled Mathlib and its packages on `LEAN_PATH`. The Ruby audit checks the theorems without executing that enumeration. Run `python3 -B checks/longer.py` for the five-hit counts.

The [audit](proofs/Audit.lean) prints all 125 dependency lists. The verifier rejects unlisted axioms. The [clock solver](checks/grip-clocks.mjs) uses hard event deadlines. The [separate clocks calculation](checks/clocks.py) checks score capacity, multiplex packets and tempo variation. [Queue and contact checks](checks/route_checks.py) cover bounded samples. The general `contactBoundary` proof remains a Lean goal. The unrestricted nine-label symmetry question remains open.

The [two-holder study](poi.md) gives exact inspection costs for counting distinct props and deciding the group sign. It includes the poi workshop checks.
