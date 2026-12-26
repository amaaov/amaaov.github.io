# When a released object can come back

A ball can spend its entire release on the floor. Another can hover clear of every surface while a controlled jet keeps steering it. Height and contact alone would classify both badly. The deciding questions are who is acting on which object, whether the task still provides a way back, and what the returning hand can accept.

This research supplement (2026-12-23) adds [120 conditional results](catalogue.md) to the earlier [holding studies](../README.md). [Model assumptions and falsification tests](claims.md), [sources](sources.md), [contrary cases](query-log.md), [experimental and rendering requirements](experiments.md) and [computed scenarios](results.json) have separate roles. The Lean results concern mathematical models. No new physical experiments were performed.

## What counts as a release?

Choose the task, active labels, actuator boundary, time resolution and permitted next actions first. This study chooses direct retention as its hold criterion. [Other criteria](../criteria.md) can include an actuator in the held set. Record three separate flags per label.

- `held` means direct retention, the existing bit in the holding cube. A shared object stays held until the last retaining point lets go.
- `guided` means another ongoing manipulation by a designated actor. It includes a controlled field, stream or linkage currently directing this object, even without feedback or skin contact. An ambient force field belongs to the environment. Declare the distinction before a trial.
- `floor` means environmental support. The floor is never a hand. Model a separately commanded paddle as an actuator even if installed flush with the floor.

The new intervention flag is `held || guided`. Keep the old mixed sign on the original bits. An untouched object and a deliberately released object can have identical bits. The [first ten proofs](Lease.lean) separate the two questions. In particular L007 uses the existing mixed-corner theorem, L008 the packet margin and L009 finite viability. The singleton example L006 shows why a mixed state is unnecessary for a release.

A lease opens after an intervention when the same active label spends positive time without either kind of manipulation and the task retains a feasible, intended continuation. In a branching model this requires at least one admissible future path to an accepted intervention. A live booking can subsequently fail. A discard has no booking. Closing the video while a booking is still open censors the observation. It does not resolve it.

[Bookings](Bookings.lean) specializes the existing `Continuation.Reaches` to a given path. Tick zero is the first free frame. A return must occur at some tick k from 1 through the booked deadline. Every earlier tick must be free. Test the first new intervention against its own acceptance condition. A strike can qualify without sustained grip. A failed strike followed by a save needs a new segment. The path assumes identity and an admissible prefix supplied by the experiment. A deadline is a convenience for a bounded test. For an untimed episode take existence over finite deadlines. This construction checks a witness. Predicting viability from observations alone would require a calibrated transition relation.

## Functional cases

| Task | Interval to examine | What would decide it |
| --- | --- | --- |
| Roll a ball, let it stop, collect it | Release to pickup, including the rest | Same label in reach by the appointment |
| Alternate two tools between a bench and a fixture | Each set-down to the scheduled next operation | A repeated, feasible retrieval plan for the active tools |
| Table tennis rally or robot paddle | Strike to strike, including table rebound | A legal next strike by a designated participant |
| Diabolo toss or tethered poi | Last effective string intervention to renewal | A free diabolo can qualify. Continuous tension under active guidance fails the free interval |
| Conveyor sorting | Departure to machine pickup | A separately steering actuator interrupts the release. Passive transport can preserve it |
| Cotton, drop or bubble | Uncontrolled transit to re-interception | Fix the ancestry and capture rules before splitting or mixing |

One such interval witnesses release structure. Use repeated intervals to describe ongoing functional juggling. This test makes no cultural classification. A hand-to-hand transfer with uninterrupted retention has no free interval. A flash with no held object can still have multiple viable leases.

## What goes wrong in simpler tests

The [grip examples](../../../../20260819100800_grip_algebra.md) distinguish a planned bounce from a drop. Floor contact alone leaves the continuation unresolved. In a booked floor pickup, the same observation is expected on every successful run (L002, L112). Changing only support leaves the verdict invariant (L001). A bounce or slide can change the physical path, so the acceptance test must still use the resulting position and speed.

Three other shortcuts lose information. A safe state can persist forever without a reachable return (L010). Two transfers can each retain a majority while leaving only 36% of the original material (L077). A recording can skip the entire free interval between two exact held samples (L101). These are defects in the proposed shortcuts. The binary holding theorems make none of those inferences.

## The physical boundary

For alternating three-ball catches b seconds apart with common dwell d, a hand returns every 2b and a label every 3b. The empty-hand time is 2b − d and the flight time is 3b − d. Let c be minimum dwell, r minimum empty-hand time and [lo, hi] the permitted flight interval. L117 gives the entire acceptable dwell interval

```text
max(c, 3b - hi) <= d <= min(2b - r, 3b - lo).
```

At an endpoint there is no tolerance on that side. A symmetric dwell error e consumes e at each end. Slowing the score can break it. For b greater than hi − r there is no way to keep the empty-hand window and the maximum flight simultaneously (L118). For zero gravity or a floor task, replace the flight law. The retention test survives.

### Comparing unlike hands and objects

For positive denominators the following ratios have a common boundary at one. Use the full inequalities if a denominator vanishes. Evaluate all rows on the same candidate trajectory. A different best trajectory for every row can give a false positive.

| Demand divided by capacity | What a value above one excludes |
| --- | --- |
| (projected width + twice centre error) / usable aperture | Centred entry in the one-axis model (L011) |
| (reaction + travel distance / speed cap) / empty time | Timely repositioning even at maximum speed (L031) |
| relative momentum to remove / available net impulse | Stopping before the next release (L045) |
| load moment / joint moment capacity | Static support in the chosen posture (L050) |
| (phase speed × timing error) / half-width of the handle sector | Guaranteed handle orientation at both timing extremes (L026) |
| (apparent weight × gap²) / (coil coefficient × maximum current²) | Static magnetic support (L082) |
| (absolute return gain × error radius + disturbance bound) / error radius | Invariance of a scalar return window (L108) |

Zero gravity removes weight from a stop but leaves relative momentum. In a vacuum the density term in L061 vanishes for bounded drag area, and the ideal gas jet has no momentum flux at zero gas density. Under neutral buoyancy a vertical weight bias disappears while viscous resistance can persist. With no restoring force, even a slow horizontal drift can leave the pickup region. At the opposite extreme a ball resting on the floor needs no passive return trajectory if the next hand can travel to it.

### One reproducible scenario

[Sweep](sweep.py) starts from the [J experiment](sources.md) ball and ten target catch intervals. The following limits are invented apparatus settings for sensitivity analysis. They are separate from the human measurements. Assume a point centre, equal heights, g = 10 m/s², 0.8 m of rise, a stationary catch reference, 6.5 N maximum upward force for 100 ms of braking, at least 400 ms in flight, at least 230 ms of dwell and 200 ms to reset. The choice of 230 ms illustrates scale only. Finger closure crosses impact in C and cannot estimate dwell.

For a 130 g ball the two upper bounds coincide at 800 ms. The rise is gT²/8 (H042), and stopping requires (F − mg)t ≥ mgT/2 (H041 and L045). At 580 ms beat spacing the dwell range is 940–960 ms. At the extra 600 ms boundary probe it collapses to 1000 ms. At 620 ms it is empty. A 1 ms uncertainty already excludes the equality case. No claim is made about success in the source experiment.

The [720 cases](results.json) vary tempo, reset time, gravity, mass and dwell error on a millisecond grid. At g = 10 the 130 g case has an interval in 27 of 30 tempo/reset pairs without jitter. For 185 g the count falls to 6, then to 3 with ±10 ms error. This mass substitution isolates braking. It does not model a larger bag's aperture. At a centre error of 2 mm the three nominal bags also need spans of 66, 71 and 80 mm. A person's hand width alone cannot decide that test.

These are filters. Position, orientation, continuous collision clearance, joint loading, history and label survival still have to hold together. A controller holding one equilibrium need not reach it from release. A scalar contraction need not stabilize spin or lateral motion. An event visible to the integrator can disappear from a rendered frame.

## Reproduce

Use the parent Lean 4.19.0 toolchain, a built Mathlib 4.19.0 checkout with its packages, Ruby and Python 3.10 or later. Set `M` to the absolute Mathlib directory. From this directory run

```sh
(cd ../../lean && lake build && ruby check_protocols.rb)
ruby check.rb "$M" > "$TMPDIR/limits-catalogue.md" && cmp catalogue.md "$TMPDIR/limits-catalogue.md"
python3.13 -B test_limits.py
python3.13 -B sweep.py | cmp results.json -
```

The checker rebuilds the imported study proofs in a temporary directory, compiles all twelve groups with warnings treated as errors and inspects every registered theorem. Only `propext`, `Classical.choice` and `Quot.sound` are allowed. The numeric checks enumerate dwell and compare with independently solved inequalities. Finite tests cover the named cases only. Review and regenerate the catalogue and results from their producers when assumptions change.
