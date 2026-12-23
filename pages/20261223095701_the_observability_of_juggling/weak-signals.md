# Singing Under the Noise

How to hear a weak rhythm and test whether the player made it

**Author:** amaaov

**Prepared:** 23 December 2026

**Status:** Informational supplement · Draft · Simulated contact signals

**Related paper:** [The Observability of Juggling](../20261223095701_the_observability_of_juggling.html)

**HTML:** [Compare the recordings](weak-signals.html)

---

Keep the receivers on for a take with nobody juggling. If the instrument can play a convincing five-beat phrase on its own, making it more sensitive could turn a small nuisance into the loudest voice in the room.

## Abstract

A shared pulse on three balls can leave a recognisable pattern in their summed contact readings. For 55500 and 50505, comparing the signal with copies delayed by one and two beats separates the two ideal scores without knowing the precise pulse shape or the start of the cycle. When the start is known, comparison with a calibrated waveform gives more correct calls in short runs. An error in the starting time can reverse its answer. We test a search over possible starts and a way of changing the start deliberately to expose interference.

## What reaches the recorder

The [main paper](../20261223095701_the_observability_of_juggling.html) leaves holes open. Here every input is present. We use the analogue response to contact after reception, before a threshold turns it into a hold decision. A trace with a lost channel, invalid samples or a missing block falls outside this test. Increasing the gain on the entire recording scales its noise too.

Imagine each ball giving the same small pulse as it sits in the hand. Add the three lines without clipping. A pair of overlapping holds contributes twice where the pulses agree. In each five-beat round, the release positions are 0, 1, 2 for 55500 and 0, 2, 4 for 50505. Either score gives the same total area. The shape of the pulse can be rounded, narrow or uneven, provided it repeats unchanged on each ball. The numerical model places each pulse at the release slot. A shared shift moves it back into the hand interval without changing the delay measurements. A fixed reference must follow that shift too.

## Two delays

Call the sum x. Slide a copy of it one beat round the circle. Subtract the copy, square the difference at every instant, integrate over the five beats and divide by two. Call the result V₁. Make the same measurement with a two-beat delay to get V₂. The quantity to read is

**Q = 3V₂ − 5V₁.**

In the model below a positive value identifies 55500 and a negative one identifies 50505. Moving the origin of the entire trace leaves both integrals unchanged. A steady offset or any background that repeats every beat disappears in both subtractions. An arbitrary five-beat disturbance can pass straight through.

Let f be the common nonnegative pulse with positive energy, supported inside a window at most two beats long. Work on the five-beat circle. Write R for the integral of f squared and S for the integral of f times its one-beat translate. The two-beat overlap vanishes, ignoring single endpoints. Split the support into two successive one-beat pieces. Pair corresponding values u and v. Since 2uv ≤ u² + v², integration gives 0 ≤ 2S ≤ R.

Write Cₖ for the integral of x times a copy delayed by k beats. Expanding the square gives Vₖ = C₀ − Cₖ. To compute Cₖ, count ordered pairs of release positions at each circular difference from zero to four. Their counts are (3, 2, 1, 1, 2) and (3, 1, 2, 2, 1). The count at k multiplies R, and the two neighbouring counts multiply S. All other terms vanish.

| Score | C₀ | C₁ | C₂ |
| --- | --- | --- | --- |
| 55500 | 3R + 4S | 2R + 4S | R + 3S |
| 50505 | 3R + 2S | R + 5S | 2R + 3S |

Substitution gives **Q = R + 3S ≥ R** for 55500 and **Q = −7R + 12S ≤ −R** for 50505. We can also account for the five in the formula. Keep the coefficient of V₂ at three and write k for the coefficient subtracted on V₁. A pulse one beat wide gives a signed margin of 6 − k in units of R for 55500. A flat two-beat pulse gives k − 3 for 50505 after reversing the sign. Their minimum cannot exceed one. The two margins reach one together at k = 5. The inequalities above show that this choice guarantees at least one for every permitted shape. This is a worst-case bound for clean pulses under the chosen normalisation. A noisy trace introduces an additional term.

## A quiet input still has energy

Squaring a noisy difference includes the noise itself. With independent noise of variance one per sample, a five-beat integral gives an expected noise contribution of five to each V. The direct calculation of Q on a blank would average −10. It would favour the second score even in an empty room.

Divide the repeated takes into two independent groups of equal size. Align and average each group separately. For each delay, multiply the difference from the first average by the corresponding difference from the second. Integrate and halve as before. If each group contains the same signal plus zero-mean noise independent across groups, the expected product at every instant is the square of the signal difference. This removes the bias. An individual estimate can still have either sign.

[Rubiola and Vernotte](https://arxiv.org/abs/1003.0113) describe a related use of two instruments in cross-spectrum measurements. [Nelson, Hati and Howe](https://www.nist.gov/publications/collapse-cross-spectral-function) show how another process can spoil such measurements under particular phase and amplitude conditions. Our calculation uses products in time across repeated takes. Anything that repeats in both groups deserves its own control.

## When the shape is known

For the second method, record or calculate a reference for each score. Remove from each trace the average across the five beats at every position within a beat. Scale each reference to unit Euclidean length. Subtract the second reference from the first and scale the result to unit length. Take its dot product with the similarly background-corrected average recording, leaving the recording at its original amplitude. This **fixed template** assumes the correct starting time and polarity.

A third method lets each reference slide. For each unit reference separately, find the largest dot product over all twenty circular shifts of the corrected recording. Subtract the second maximum from the first. This **phase search** tolerates a common shift on the sample grid. Searching gives noise more opportunities to resemble a phrase, so the blank recordings go through the full search too.

## A weak signal in numbers

Use four samples per beat, a rectangular hold of 1.5 beats and an amplitude of 0.25 per ball. A single contact therefore rises by one quarter of the standard deviation of the added noise on the sum. Noise samples are independent standard Gaussians. For m cycles in each group the simulation draws the mean noise directly, with standard deviation 1/√m. The full take therefore contains 2m cycles. Both methods that use a reference take the mean of the two groups. Each trial uses the same underlying noise for the three methods and for the alternative conditions.

For each method take the 990th smallest absolute statistic from 999 separate white-noise blanks. A value strictly above the positive cutoff selects 55500. A value below its negative selects 50505. Leave the rest open. Under exchangeable continuous blank scores, the rank of one fresh blank among a thousand is uniform. Ten ranks trigger a call. This gives a nominal 1% false call rate per method averaged over calibrations. It does not cover choosing whichever method speaks first. Calibrate once at m = 1. Divide the cutoff by m for the product and by √m for the linear and maximum scores, which scale with amplitude under positive rescaling.

<!-- trials -->

Each row below uses 160 cycles in all. Counts give the answer in 2,000 trials of **50505**, first on time and then a beat late against the reference clock. The same timing error affects every cycle of a late take.

| Method | Correct | Open | Wrong |
| --- | ---: | ---: | ---: |
| Two delays | 1,567 | 433 | 0 |
| Fixed template | 1,957 | 43 | 0 |
| Phase search | 1,913 | 87 | 0 |
| Two delays, late | 1,530 | 470 | 0 |
| Fixed template, late | 0 | 233 | 1,767 |
| Phase search, late | 1,875 | 125 | 0 |

With a correct clock the fixed template earns its keep. With a late start it can become more persuasive as it goes further astray. At 640 cycles it gave the wrong word in all 2,000 late takes. The two-delay rule is invariant to shifting an entire trace. Shifting the signal under a fixed noise realisation changes the particular errors, which explains why its two rows need not coincide.

## Move the player against the clock

As a deliberately severe test, give the equipment an additive disturbance shaped exactly like 50505 at the same amplitude. With no player present this is indistinguishable from that score on the fixed clock. At 640 cycles the two-delay comparison called the blank 50505 in all 2,000 trials. Add a real 55500 to that background and the same method still called 50505 in all 2,000.

Start five separate takes at offsets of zero through four beats against a continuing equipment clock. After shifting the recordings back to the player's start, the five copies of the music coincide. At time t the average contribution from a stable, five-beat periodic disturbance b is

**[b(t) + b(t+1) + b(t+2) + b(t+3) + b(t+4)] / 5.**

Advancing t by a beat permutes the terms. Both delays remove that average exactly. Both template methods remove it in their initial subtraction. Use equal numbers of each offset inside each group. Simply rotating five copies of one file would move the music and the disturbance together.

The two-delay comparison at 640 cycles shows why the empty take matters. Each row includes the same five-beat disturbance and independent sample noise. For a blank, either word is a false call.

| Input and starts | 55500 | Open | 50505 |
| --- | ---: | ---: | ---: |
| Blank, fixed | 0 | 0 | 2,000 |
| Blank, five starts | 8 | 1,981 | 11 |
| 55500, fixed | 0 | 0 | 2,000 |
| 55500, five starts | 2,000 | 0 | 0 |

With five starts the method recognised all 2,000 simulated takes of 55500 and made 19 false calls on the corresponding blanks. The cancellation applies to the repeating background. The independent noise remains. A sound made by the hand itself, or a disturbance that changes with each start, can defeat the test.

## Limits and the next take

A missing middle pulse in 55500 can leave pulses at zero and two. For a one-beat rectangular pulse that gives a negative Q. An extra beat of delay on a single channel can also change the sign. Even a strong output cannot certify the identity of a ball or tell a live grip from a hand brushing an electrode. The formulas assume the same pulse on every ball, stable timing, independent noise between groups and a choice between just two scores.

For a bench trial, play a known contact waveform through each path in turn and check its sign, gain and timing. Record independent blanks with the reference clock running. Reserve some for testing after choosing one method. Alternate the order of the five starts across blocks and undo the recorded offsets. Keep an untouched recording of the individual channels. A five-beat word exchanges hands on repetition, so compare the two hand assignments separately before pooling. Measure whether the background follows the equipment, the score or the hand. That last distinction is still open.

## Reproducing the study

[The numerical record](weak-results.json) gives the seed, thresholds and every outcome in the order 55500, open, 50505. Rows marked fixed or rotated use the added disturbance. The late condition has a one-beat offset and no extra disturbance. The [simulation](weak_trials.py) uses the [signal calculations](weak_signal.py) from the Python standard-library implementation. The [tests](test_weak_signal.py) include unequal channels, interference tied to the score and all 728 nonzero six-sample pulses with levels 0, 1 and 2 at three samples per beat. The [formal check](WeakSignal.lean) covers the algebra of the bounds in common integer units and the cyclic sum. The integral derivation, pulse assumptions and statistical argument are separate.

Run these commands in the directory containing the supplement. The reference run used Python 3.9 and Lean 4.19.

~~~sh
python3 -B -m unittest test_weak_signal
python3 -B weak_trials.py | cmp - weak-results.json
lean WeakSignal.lean
~~~
