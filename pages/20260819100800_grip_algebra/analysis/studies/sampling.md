# The same grips can hide a collision

Open [Gravilator](../../../../demo/gravilator/index.html), select Cascade and press Closest approach. Repeat with Fixed hands. In each loop A, B and C leave the same hands at the same times. The hands receive the same balls in the same order. Yet two ball centres coincide in the second scene.

## What the contact record loses

A throw leaves every 0.40 seconds. Each label returns to the throwing order after 1.20 seconds, spends 1 second in flight and 0.20 seconds in a hand. Count a flight from release up to but excluding catch. The three holds are disjoint in each 1.20 seconds. The sign alternates between all free (α) and mixed (ακ) every 0.20 seconds. Both have half the time. The labelled hands repeat after 2.40 seconds.

Take two successive mirror throws at the same height in one vertical plane. The first leaves horizontal coordinate a and lands at −b. The second leaves −a at time d and lands at b. Both last T, with 0 < d < T, under constant downward acceleration g > 0. Set vT = a + b. At a shared time t the two positions relative to release height are

$$
(x(t),y(t)),\quad (-x(t-d),y(t-d)),\qquad
x(t)=a-vt,\quad y(t)=gt(T-t)/2.
$$

The height difference is gd(T + d − 2t)/2. At its only zero, the horizontal difference is a − b. Thus the centres coincide during the overlap exactly when a = b, at t = (T + d)/2. This applies the [equal-acceleration calculation H043](proofs/Motion.lean) to a staggered pair.

For Fixed hands, a = b = 0.48 m. The throws starting at 0 and 0.40 s meet at 0.70 s. For Cascade, a = 0.22 m and b = 0.48 m. With g = 9.81 m/s², the distance between adjacent airborne centres stays strictly above 0.24 m throughout the overlap. This last bound needs more than checking horizontal separation at equal height. The squared distance has its minimum at a different time.

[Gravilator.crossing and Gravilator.clearance](checks/Gravilator.lean) prove the equivalence and the strict bound over real time. Reflection leaves the distance unchanged. The bound concerns successive free flights only. The browser searches all pairs of centres at 0.01 s intervals, including held props. It prescribes the paths through a collision and assumes catches succeed. Neither calculation establishes reach, hand clearance or a safe physical routine.

## When does a camera recover every share?

At intervals of 0.40 s starting at zero, every snapshot says α. Delay the first one by 0.20 s and every snapshot says ακ. In contrast, a 0.20 s interval recovers both shares at every integer tick offset. This is a question about a whole histogram. [L102](limits/Simulation.lean) concerns whether a single interval contains a sample.

Take an arbitrary cyclic trace of N = nh ticks, with n and h positive integers. Mark the ticks of one chosen sign by f(t) = 1, all others by 0. Use f(N) = f(0). For each offset p from 0 to h − 1, let C(p) count the marked samples at p, p+h, …, p+(n−1)h. Among these same ticks count entries E(p) and exits X(p) from the current tick to the next tick. A simultaneous change of held identities with unchanged sign counts as neither.

$$C(p+1)-C(p)=E(p)-X(p).$$

Sum the one-tick differences to get this identity. The seam gives C(h) = C(0). Consequently every offset has exactly the full-loop share if and only if E(p) = X(p) at each offset. Indeed, balance makes all columns equal, and the columns partition the ticks. Conversely, exact shares make neighbouring columns equal. Apply this criterion separately to each sign. The [Lean proof](../lean/Juggling/Sampling.lean) establishes the count identity, partition and equivalence for any Boolean mark, using multiplication to compare counts.

Divisibility of the total by h alone can fail. The cyclic trace 1010 at step two has two marked ticks but column counts two and zero. Conversely, a pair of one-tick marks in 1001 gives one hit at each offset. A long individual hold is unnecessary for an exact aggregate.

## A held handle with zero tension

Compare Hanging weight and Inverted drop in [Gravilator](../../../../demo/gravilator/index.html). The same hand retains the entire poi throughout both scenes. With one prop the sign stays κ. In the first scene the cord supports the resting head. In the second the head initially falls freely. Neither the grip trace nor the instantaneous tension alone determines the other in general. In particular zero pull is consistent with both a retained slack handle and a completely released prop.

Take a point head of mass $m>0$ with position $r$ relative to a prescribed grip $H$, relative velocity $v$ and a massless inextensible cord of length $L>0$. Use $a=g-H''-cv$ for the unconstrained relative acceleration, with vector gravity $g$ and linear damping coefficient $c\ge0$. At full reach with tangential velocity, the constrained acceleration is $a-qr/L$, where $mq$ is the tension. Differentiating $r\cdot r=L^2$ twice gives

$$r\cdot a-Lq=-v\cdot v.$$

A nonnegative pull can maintain that constraint exactly when $r\cdot a+v\cdot v\ge0$, with $q=(r\cdot a+v\cdot v)/L$. Otherwise the head moves inward without tension. At an outward crossing let $n=r/L$ and $w=v\cdot n>0$. A perfectly inelastic radial catch gives $v'=v-wn$. Then $v'\cdot n=0$ and $|v'|^2+w^2=|v|^2$. The lost kinetic energy in the grip frame is $mw^2/2$. A moving grip can do work in the world frame.

[Gravilator.tension and Gravilator.recapture](checks/Gravilator.lean) check the algebra after imposing the radial constraint and the unit-direction hypothesis respectively. The differentiation, choice of impact law and [numerical integration](../../../../demo/gravilator/pendulum.mjs) are separate. [Tests](../../../../demo/gravilator/tests/pendulum.test.mjs) compare gravity dependence, equilibrium force, energy, a conical orbit, slack free fall and moving-grip motion. They do not prove a global integration error bound or calibrate a real tether.

## Reproduction and limits

The [independent count check](checks/gravilator.mjs) compares the demo's transition criterion with direct sample counts on every binary word of lengths one through twelve and each divisor of its length. It independently computes the hand of each ball in the two cascade scores. The [saved results](gravilator.json) include both grids and the sampled distances. These are finite checks of the implementation. The proofs above do not verify the JavaScript parser, floating-point arithmetic, physical apparatus or camera observations.

Run the following from the repository root with Lean 4.19.0 on PATH. Set M to the built Mathlib 4.19.0 checkout used by the [physical limits supplement](limits/README.md).

```sh
G=pages/20260819100800_grip_algebra/analysis
(cd "$G/lean" && lake build && ruby check_protocols.rb)
export LEAN_PATH="$M/.lake/build/lib/lean"
for pkg in "$M"/.lake/packages/*; do export LEAN_PATH="$LEAN_PATH:$pkg/.lake/build/lib/lean"; done
lean -DwarningAsError=true "$G/studies/checks/Gravilator.lean"
node "$G/studies/checks/gravilator.mjs" | cmp - "$G/studies/gravilator.json"
```
