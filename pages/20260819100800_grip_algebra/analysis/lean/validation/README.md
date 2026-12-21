# Comparing Lean and the simulators

Run [the comparison](../check_simulators.mjs) from the [Lean project](../README.md#check-the-live-simulators). A failed assertion, rejected route or unexpected difference fails the command. The JSON summary counts cycles per implementation. The same pattern may occur in multiple implementations or with different hold settings.

## From Lean to the engines

[Simulator.lean](Simulator.lean) enumerates all 1,554 nonempty words of length up to four over heights 0 through 5. Lean computes validity and object count directly from each word. The browser and FM-1 parsers require a playable pattern, so the four valid all-zero words have a separate expected outcome. For accepted words the comparison checks heights, departures and hand changes. It also compares all 511 labelled holding states through eight objects with the browser signs, checks mixed counts and applies the connectivity threshold with zero reserve.

The extra synchronous, multiplex and hybrid strings have explicit expected counts or rejections. Lean does not parse these strings. [Checks.lean](../Checks.lean) supplies a separate hand-written route for `(2x,2x)`. Its two objects change hands, so neither throw can be a hold. At four ticks per beat and two ticks of dwell, both objects fly from tick 0 through tick 5, return to contact at tick 6 and leave again at tick 8. This case detects treating every height two as a hold.

## From the engines to Lean

[The adapters](engines.mjs) read one complete labelled cycle from the solo browser engine, FM-1, the passing presets and, when present, the Transition Value draft. That draft participates in the asynchronous cases. The solo article and standalone animator share an engine. The [C probe](firmware.c) compiles the firmware court on the host and reads the snapshot used by the renderer. It does not exercise device hardware.

Each row contains the prop, release beat, height, source lane, target lane and hold flag. Lean checks [Fits](../Juggling/Realization.lean), including balance and one object per labelled route. A missing event, a reassigned prop and a cross-hand hold must each fail. Lean then recomputes object count and per-prop contact every quarter beat through the repeated endpoint. The histogram excludes that endpoint. The solo metrics, calculator and passing distributions are compared within 1e-10 after reversing the calculator's unheld-count order.

## Timing limits

For four ticks per beat the integer dwell is eight times the simulator ratio r. The main comparison uses r = 1/4, with additional trials on `3`. It separately tests three cases of `1` where the solo court enforces half a beat of visible flight.

- At r = 3/8, Lean and the measurements give a quarter beat of flight. At that instant the animation still shows flight.
- At r = 1/2, Lean and the metrics give zero flight. The calculator gives 0.05 beat.
- At r = 3/4, Lean rejects the route and the metrics signal infeasible timing. The calculator still gives 0.05 beat.

These differences are asserted explicitly. A passing run establishes agreement on the sampled contract. It leaves continuous trajectories, physical feasibility, finite episodes, the full notation grammar and arbitrary inputs open.
