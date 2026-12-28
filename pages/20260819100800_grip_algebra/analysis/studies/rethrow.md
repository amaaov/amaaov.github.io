# The last choice while holding C

At 3.94 s the left hand catches C. At 4.34 s it must either be at rest holding C or release C into a specified crossing throw. At the tightest jerk limit tested, **the two hand paths must start to diverge 84.5 ms before release**. They still have the same grip. After another 10 ms their heights differ by just 0.4 mm.

This extends the [shared preparation experiment](choice.md). There the hand was empty at the cue and one request was to leave the ball alone. Here both responses catch the same ball, keep it through the decision and differ only later. The response time is optimized over paths for a fixed pair of goals.

## The question and the intervention

Use the unedited *Stand then cascade* score for two inputs. The incoming ball follows C's drop beginning at 3.20 s. The target throw repeats the earlier C flight from 2.00 to 2.80 s, including the preceding 0.40 s dwell. The [score check](checks/rethrow.test.mjs) compares all 81 target samples. The hypothetical interception and rethrow replace part of the drop. The demo itself is unchanged.

As in the [catch study](catch-deadline.md), use a point hand at depth z ≤ −0.24 m within 0.70 m of the fixed left shoulder. It waits at H until 3.34 s. At 3.94 s the two paths coincide with C in position and velocity. After contact the hand carries the ball without slip. Coordinates are in metres, velocities in m/s.

    catch position       (−0.0221, 1.291962, −0.3982)
    catch velocity       (−0.165, −3.4784, 0.07)
    release position     (−0.15, 1.18, −0.45)
    release velocity     (0.6125, 3.924, 0)
    target after 0.80 s  (0.34, 1.18, −0.45)

The stop may end anywhere in reach. Both responses must have zero **hand** acceleration at 4.34 s. This is a chosen boundary condition. The released ball then accelerates under gravity. The throw witness includes a hand follow-through ending at rest at 4.49 s. Its horizontal acceleration is negative in the interior, so the departing ball moves ahead of the hand. The target is a flight endpoint at 5.14 s. There is no receiving-hand or subsequent cascade feasibility claim.

## Why the old limit fails

The original component acceleration cap of 16 m/s² cannot support that throw from a descending catch. To end with upward speed V = 3.924, the hand needs at least V/A seconds after the last nonpositive vertical speed. Over that final interval its speed is at least V−Aτ at time τ before release. It must therefore have been at or below 1.18−V²/(2A), about 0.699 m for A = 16. The lowest permitted height is 1.465−√(0.70²−0.24²), about 0.807 m. Extending the dwell cannot resolve this conflict. This test alone requires A ≥ 20.6642 m/s² approximately. Other constraints can require more.

For the comparison below set A = 36 m/s² per axis and limit the absolute rate of change of each hand acceleration component to J. These are illustrative model choices. Acceleration is continuous and Lipschitz. Its derivative may jump. No force limits, joint torques, other props, collision geometry, perception thresholds or human calibration enter the model.

## How long can the two responses coincide?

Let r be the time left at the first possible response. The two histories share position, velocity and acceleration at that instant. Their vertical acceleration difference at elapsed time t is bounded in absolute value by each of 2Jt, 2A and 2J(r−t). The third bound follows from the equal terminal accelerations. Integrating gives the following upper bound on the final vertical velocity gap.

    h = A/J
    r ≤ 2h       gap ≤ Jr²/2
    r ≥ 2h       gap ≤ 2A(r−h)

For J ≥ 1200 and A = 36 the short regime reaches at most 2.16 m/s. The required gap is 3.924 m/s. Hence

    r ≥ 3.924/(2A) + A/J = 0.0545 + 36/J seconds.

The [Lean proof](checks/Rethrow.lean) works from the integrated component bounds on velocity increments. It cancels the shared initial acceleration without assuming its value. The [SMT checks](checks/rethrow.smt2) independently check the two regimes, equality in the algebraic bound, a relaxed endpoint and the low-cap exclusion. With unequal terminal accelerations the initial ramp alone still requires r ≥ 0.0545 + 18/J. That weaker bound has no matching path certificate here.

| J (m/s³ per axis) | Time needed | Latest divergence time | Latest signal with 50 ms delay |
| ---: | ---: | ---: | ---: |
| 1200 | 84.5 ms | 4.2555 s | 4.2055 s |
| 1440 | 79.5 ms | 4.2605 s | 4.2105 s |
| 1800 | 74.5 ms | 4.2655 s | 4.2155 s |

The delay model fixes the interval between a signal and the first allowed response. Subtract that delay from the latest divergence time. An earlier signal permits the same path by postponing the response. The alternatives split at the last possible instant for each of the three separately optimized preparations. Once past that cut, a new decision cannot preserve both options even if every grip observation is unchanged.

## Why equality is attainable

[Ruby](checks/rethrow.rb) constructs a shared approach, catch and carry. At the cut both continuations have zero acceleration and velocity (0.30625, 1.962, −1.962). Their vertical accelerations ramp in opposite directions from zero to ±36 in h seconds, remain there for r−2h, then ramp to zero in h. Each branch changes vertical speed by 1.962 m/s in magnitude. The other coordinates use smaller or equal peaks. Symmetry gives displacement equal to duration times mean endpoint velocity on each axis. This fixes the common position needed for the throw. The approach and carry solve two linear endpoint equations per axis.

For 0 ≤ t ≤ h after the split, the vertical gaps in acceleration, speed and height are 2Jt, Jt² and Jt³/3. At J = 1200 and t = 0.01 s these are 24 m/s², 0.12 m/s and 0.0004 m. Precision in one observation channel need not give the same warning time as another.

[Julia](checks/rethrow.jl) reconstructs the cubic pieces from the [exact knots](rethrow.csv), verifies state continuity, acceleration, jerk, the shared prefix, terminal conditions and the equality times. It bounds coordinates over whole intervals by subdivision. Ruby checks the cubic Bézier control hulls. One initial hull at J = 1200 crossed the depth plane. Subdivision certified the curve without changing the limit or trajectory. Both programs check strict separation in depth before the catch. A one-micrometre-per-second change to a branch's initial vertical speed failed the Julia replay.

The prior work most directly related to this question is [Elango, Sarsilmaz and Acikmese on deferred-decision trajectory optimization](https://arxiv.org/abs/2502.06623). Their framework seeks paths that keep candidate targets reachable for as long as possible. [Berscheid and Kröger](https://arxiv.org/abs/2105.04830) study jerk-limited trajectories to prescribed position, velocity and acceleration. The two-response bound and the score-specific witnesses here are independent calculations.

## Reproduce

From the analysis directory with the project's Lean toolchain and a compiled Mathlib checkout, run

    ruby studies/checks/rethrow.rb | cmp - studies/rethrow.csv
    julia --startup-file=no --check-bounds=yes studies/checks/rethrow.jl
    node --test studies/checks/rethrow.test.mjs studies/checks/catch-deadline.test.mjs
    z3 studies/checks/rethrow.smt2
    bundle exec ruby studies/check_proofs.rb /path/to/mathlib

The four SMT queries must all return unsat. The earlier finite TLA+ model has a different request set and is not evidence for the continuous bound. The next comparison should vary the required terminal acceleration and include a receiving right hand with its own pending throw.
