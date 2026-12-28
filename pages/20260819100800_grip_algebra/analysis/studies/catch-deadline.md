# A deadline inside one grip state

At 3.34 s in Gravilator's *Stand then cascade*, a left hand that has waited at rest can still meet C and match its velocity. It can no longer bring C to rest in the prescribed workspace. A hand returning to the same point with upward speed 0.10 m/s can do all three. A return at the same speed downward cannot. The original grip sign remains α throughout the wait.

## Which histories remain available?

Fix an admissible set of histories, absolute deadlines and a goal G. A prefix p admits G if at least one complete history extending p satisfies G. Extending p only removes possible completions. A lost goal cannot return under these conditions. A decision based on an observation alone exists exactly when every pair of prefixes with equal observations agrees about feasibility.

The [core Lean proofs](../lean/Juggling/CatchDeadline.lean) also show how to compose events. To execute e followed by f the endpoint of e must be a possible start of f. Two separate existential tests on a projected grip can use different intermediate states. Adding one independent passive holder preserves feasibility by projection and extension. This last result requires that the new holder impose no constraints on the active hand.

The deadline is the supremum of times through which one can keep the original prefix and still complete G. The calculation brackets that supremum without assuming that it is attained.

## The model and the measured quantities

The [scene check](checks/catch-deadline.test.mjs) compares the formula below to 101 samples of the original ball C and checks the stationary hand, shoulder and sign through 4.95 s. Write s for seconds since release at 3.20 s. The position and vertical velocity are

    B(s) = (0.10 − 0.165s, 1.18 + 3.781s − 4.905s², −0.45 + 0.07s)
    w(s) = 3.781 − 9.81s.

The alternative hand path starts at H = (−0.42, 1.02, −0.24) m. It stays within 0.70 m of the fixed shoulder (−0.189, 1.465, 0) and at z ≤ −0.24 m. Velocity is absolutely continuous, with acceleration at most a in magnitude on each axis almost everywhere. Meeting is the first point coincidence on descent, including the apex and the landing endpoint s = 1. For a stop the hand and ball move together from the velocity match until rest by 4.95 s.

These point kinematics omit fingers, force, jerk, the other props, collision geometry and balance. The assumed acceleration bounds are illustrative. This calculation cannot establish that a performer can retain the ball or complete a cascade.

The [comparison rows](../results/formal_derivation_crosscheck.csv) give the feasible end of each bracket. For departures add 0.00001 s for the excluded end. The meeting times below specify the constructive paths. The exclusion allows every real meeting time on descent.

| Goal | a (m/s² per axis) | Feasible departure (s) | Witness meeting (s) |
| --- | ---: | ---: | ---: |
| Match and slow linearly along the incoming velocity | 16 | 3.32097 | 3.941875 |
| Match and stop with turns allowed | 16 | 3.33461 | 3.958486 |
| Match position and velocity | 16 | 3.40684 | 4.037872 |
| Meet at one point | 16 | 3.81942 | 4.037872 |
| Match and stop with turns allowed | 14 | 3.24859 | 3.948752 |
| Same | 18 | 3.40473 | 3.966622 |
| Same | 20 | 3.46309 | 3.973528 |
| Same | 24 | 3.55485 | 3.984631 |

Julia also excludes the flexible stop at a = 12 even from release. The prescribed linear stop lasts −w/a. It represents one specific straight braking policy.

## How the two calculations meet

[Ruby](../ruby/catch_deadline.rb) constructs a path at each candidate start for a fixed meeting. For an axis going from (p,u) to (q,w) over duration T, choose a velocity knot h. The intermediate velocity is

    m = (2(q−p) − uh − w(T−h)) / T.

The two trapezoidal displacements sum to q−p. All axes split at the union of their knots. The code checks accelerations, exact final position and velocity, then the quadratic Bézier control hull of each segment. It subdivides ambiguous hulls. Depth stays strictly greater than the ball's until coincidence. A regression test rejects a meeting at 4.037873 s outside reach. The Ruby search needs only a valid witness. Its failure at another start would not prove impossibility.

[Julia](../julia/catch_deadline.jl) starts with the entire descent. On a time interval it bounds reach using the monotone coordinates. From rest it requires x−Hx ≤ aT²/2. For a match, split the approach at fraction f of T. Integrating a forward velocity bound up to the split and a backward one thereafter gives

    y−Hy ≤ (u f + w(1−f)) T + a(f²+(1−f)²) T²/2.

Here u can also be an upper bound on initial vertical velocity. For a fixed f the right side increases with w and is convex in T. The larger endpoint value at the largest w bounds the whole interval. The code chooses a useful f separately in each interval. For free braking, after −w/a seconds the height can be at most y−w²/(2a). For prescribed braking the endpoint is B + B′(−w/(2a)). A box is discarded only if a necessary constraint fails throughout. Otherwise the code subdivides or finds a point satisfying the relaxation. Exhausting the depth budget is an error. A point satisfying the relaxation alone cannot certify a catch.

An excluded start also excludes later starts because waiting from rest is permitted. The two programs agree when the last grid time admitted by Julia's relaxation has a Ruby witness. All comparisons use exact rational numbers. The bracket width measures numerical resolution under the assumptions.

## A boundary without a grip change

Fix the comparison time at 3.34 s and vary the direction of a planar velocity d of magnitude 0.10 m/s. Starting from H at rest at 3.30 s, accelerate at −25d per second for 20 ms, then at 75d per second for 20 ms. The two mean velocities are −d/4 and d/4. The hand returns to H with velocity d. Its speed never exceeds 0.10 m/s, so even a 4 mm bound on the excursion keeps it within reach. Its depth is constant and separated from C.

For the flexible stop, the ninth row gives a sufficient vertical speed of 0.087405 m/s. Ruby certifies the four corners of the velocity rectangle [−0.10, 0.10] × [0.087405, 0.10] with the same meeting time, final velocity and brake. Convex combinations preserve the workspace, acceleration bounds and strict depth separation before the meeting. Julia excludes every initial vertical speed at or below 0.087400 m/s, allowing arbitrary initial horizontal velocity. The [shared preparation study](choice.md) subsequently verified the vertical example at 0.087402 m/s. The full rectangle checked here uses the earlier sufficient threshold.

On either semicircle, vertical speed parametrizes direction. The infimum of feasible speeds is in the closed interval [0.087400, 0.087405]. There are feasible and infeasible speeds arbitrarily close to it. Excluding the lower endpoint as a feasible speed does not exclude it as the infimum. This argument makes no uniqueness claim.

## Proof scope and reproduction

[Lean with Mathlib](checks/CatchDeadline.lean) checks the split algebra, the optimal split identity, all four exclusions at a = 16, the slow-preparation exclusion, the two-part return and the conditional boundary theorem. The inequalities for displacement and braking are hypotheses derived above from the acceleration model. Lean does not integrate an arbitrary acceleration history or execute the Ruby and Julia algorithms. The boundary theorem assumes the endpoint feasibility and exclusion facts. Ruby supplies the positive cases. The other acceleration settings rely on the two executable checks.

From the analysis directory with the project's Lean toolchain on PATH and the compiled Mathlib checkout supplied as the last argument, run

    ruby run_all.rb
    (cd lean && lake build && ruby check_protocols.rb)
    bundle exec ruby studies/check_proofs.rb /path/to/mathlib
    node --test studies/checks/catch-deadline.test.mjs
