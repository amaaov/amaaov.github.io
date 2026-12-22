# Transition Value. Game rules and corrections

[English](../20260819120100_transition_value.html) · [Русский](../20260819120100_transition_value_ru.html) · [Holding Topology](../20260819100800_grip_algebra.md)

The essay treats the author's experience of changing direction as testimony. The [recording](../20261118_poi_workshops/grip-frames/held-pendulum.webm) is a rendered pendulum from the poi workshops. It shows a direction reversal with one retained poi. It does not reconstruct the author's three-poi switch.

## Comparing the frames

The example has 24 images per second. Inspect frames 8 and 24 counting from zero, then frame 16 between them. The viewer seeks a quarter of a frame into each image to avoid timestamp rounding at the boundary. The end positions are close. Neighbouring frames show the horizontal motion has opposite signs. The excursion takes 16/24 of a second between the selected images. With one held object the sign remains κ. Sampling grip more frequently cannot recover the turn.

For a personal recording, mark the last repetition before the change and the first one after it. Scrub the interval once for the prop and once for the hand. Change either mark to include an earlier step or a later correction. Marks must be at least 0.1 seconds apart. The times are playback positions, not frame-accurate measurements or automatic tracking. The clip stays local. A recorded correction shows one solution. An unsuccessful attempt cannot establish the loss of all reachable catches.

## What a score leaves open

Freeze three labelled props, counting each poi as a unit. The held subset H keeps identity. Its size q loses the names. The sign records whether any prop is unheld and whether any is held, in that order. On a nonempty domain the signs are α for none held, κ for all held and ακ otherwise. The empty domain has its own sign ∅.

With siteswap 3 the same object is thrown again three beats later. Under [constant two-hand timing, section II-A](https://arxiv.org/html/2410.19591v1) its flight takes 3 − 2r beats. Catches are one beat apart. Hold intervals include the catch and exclude the release. At a simultaneous event read the state after the whole packet. For 0 ≤ r ≤ 1 and phase 0 ≤ s < 1 after a release, the hand due to throw at the next beat holds its prop when s ≥ 1 − 2r. The other hand can supply the overlap. In particular

- Below half dwell, the all-unheld gap per beat has length 1 − 2r.
- At half dwell there is exactly one retained prop throughout.
- Above half dwell the overlap has length 2r − 1. At most two are held.

The [independent score comparison](../20260819100800_grip_algebra/analysis/studies/README.md) uses different clocks. At four ticks of dwell, 1,792 of 3,600 phase pairs match the sign, 1,376 the number held, 1,120 the labelled set and 1,024 the hand assignment. Two match the next event, receiver and wait with fixed names. Allow one consistent renaming and there are twelve. The fixed-name pairs (48,24) and (49,25) belong to one window. For both, A's total flights differ by three ticks. With equal heights, gravity g, no drag and flight time F, the magnitude of the downward arrival velocity is gF/2. At 30 ticks per second and g = 9.81 m/s², the difference is 0.4905 m/s. Neither pair preserves all airborne vertical arrival velocities. Matching speeds alone would still leave reach and collisions open.

## Limits of the comparison

The [object relation](../20260819100800_grip_algebra/object_relation.js) distinguishes a held object from an unheld one with a return still due. Inferring the loss of a lease needs both the intended return and a model of what continuations remain possible. A single observed path cannot establish this boundary. See [Aubin, section 5.3](https://www.di.ens.fr/users/longo/Philo-Math/Aubin7-2-11.pdf#page=38) and the [earlier control estimates](../20260819100800_grip_algebra/analysis/results/assessment.md) for the distinction between staying within limits and reaching a target.

## Defects found in the previous draft and supporting code

- Both cascadeStaysMixed helpers sampled every 0.02 beat and accepted a share above 98 percent. At r = 0.49999 this returned true despite a gap of 0.00002 beat per beat. The [research simulator](../20260819100800_grip_algebra/schedule.js) and [draft simulator](schedule.js) now compare dwell to the exact one-beat spacing. This corrects the implementation and leaves the research result intact.
- [Transition labels](transition.js) formerly inferred an internal exchange from two mixed signs and full recovery from α followed by κ. The labels now report only the observed sign relation. To infer a particular event keep its label or the intervening changes in H.
- [The earlier flight diagnostic](continuation.js) used the next sampled speed and reported a catch whenever its horizon expired above the floor. A flight starting at height 3 with velocity 1 after a single 0.02 step illustrates the false positive. It now tests the descending crossing analytically and returns pending when neither outcome has occurred.
- [The old feedback example](viability.js) accepted a smaller final lean despite an intermediate exit. From (0.5, 2) the first direct step of length 0.05 already reaches 0.6, beyond 0.55. It now checks every sampled state. One policy's trace cannot establish that every other policy fails.
- The retired direction puzzle changed labels independently of motion. Its catch and ride puzzles rewarded invented deadlines and control rules. None established a physical route through a poi switch. The replacement compares actual frames and leaves the timing of a correction open to observation.

## Reproduction

From the checkout root, with Node 22 and Python 3.12, run

```sh
node --test pages/20260819120100_transition_value/tests/*.test.js pages/20260819100800_grip_algebra/tests/*.test.js pages/shared/holding/tests/*.test.mjs
python3.12 -B pages/20260819100800_grip_algebra/analysis/studies/checks/transition_check.py
python3.12 -B pages/20260819100800_grip_algebra/analysis/studies/checks/verify.py
node --test --test-name-pattern='Transition Value' scripts/playwright/tests/article_html.test.mjs
```

The last check uses Playwright with Chromium. The [Lean checks](../20260819100800_grip_algebra/analysis/lean/README.md#check-the-live-simulators) compare the asynchronous simulator's sampled contacts with the formal schedule. They do not prove the artistic interpretation or the timing of a human correction.
