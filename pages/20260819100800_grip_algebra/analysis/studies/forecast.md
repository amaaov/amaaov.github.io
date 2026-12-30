# Where will the ball be?

[Measurements](forecast_breaks.txt) · [Forecasts](forecast.txt) · [Time reversal](forecast_direction.txt) · [Open work](backlog.md#observations-sources-and-implementations)

Imagine writing a tracker without a theory of juggling. It sees five consecutive positions of a ball. Where should it look for that ball five frames later? Give it the hands next. Finally let it see how far the other two balls are from their nearest hands. Which information earns its place?

On the longer clips, a fitted model of the ball alone had the smallest average error at five frames among the primary models. Looking twenty frames ahead in a follow-up, the other tracks helped. They also helped when the clips ran backwards. The biggest discovery came from asking why a few predictions were so bad. A convention for choosing a hand had turned breaks in the recording into an apparent preference for the left hand.

This is a reconstruction of a research route. The [earlier proximity study](../lean/validation/observations.md#what-does-the-distance-test-measure) and [challenge to the load hypothesis](empty-hands.md) were already known. The outcome and first predictors can be defined without a hold, an empty interval or a sign. The comparison against binary cues deliberately returns to the earlier work. No experiment here establishes what someone would have discovered historically.

## Start with the coordinates

The [JuggleMoves source page](https://www.benjaminoutram.com/writing/juggling-motion-tracking-data-free-download/) describes OptiTrack positions of three balls and two hands, with segments used for animation. The [archive reader](../lean/validation/proximity.py) checks the pinned digest and reads axes by header. There are 68 clips with 7,847 frames. Use file units and frames. No conversion to seconds, independent contact labels or performer sample is assumed.

In 16 clips there are 42 runs totalling 140 frames where **all fifteen coordinates are zero**. Of 38,895 within-clip steps of individual tracks, 396 exceed 0.1 file units. Every one touches an all-zero frame. This cutoff describes the jumps seen during investigation. The exclusion rule uses only the exact joint zero, so it leaves large genuine motions eligible. A single ball passing through the origin does not trigger it. The source does not establish why these rows exist.

### Which hand caught more?

The old rule picks the nearer hand for each ball, left on ties. A ball-hand pair enters when it is below the radius and was absent in the preceding frame. Frame one only initializes the set. At a joint zero, all three balls are at distance zero from both hands. The rule assigns all three to the left. Reverse the tie preference without changing any coordinates.

| Radius | Left first, L / R | Right first, L / R | Restart after every break, L / R |
| ---: | ---: | ---: | ---: |
| 0.11 | 245 / 142 | 125 / 254 | 121 / 133 |
| 0.14 | 312 / 235 | 236 / 299 | 210 / 202 |
| 0.17 | 219 / 179 | 175 / 223 | 133 / 137 |

At 0.14 the difference moves from +77 to −63. The original 547 entries include 102 on the way into a zero run and 33 on the way out. Restarting on the first usable frame leaves 412. Both tie rules now give the same counts in each uninterrupted segment. Skipping rows and comparing across the hole would invent an adjacency.

This identifies a bias of the instrument. No count in the table establishes a catch, a drop or handedness. The older observation that the count varies with radius survives. The [boundary audit](checks/forecast_input.py) keeps the original totals and accounts for every removed entry.

## Can one clip predict another?

The split and primary task were chosen after inspecting the archive description and lengths, before computing forecast errors. Use the 50 clips of at most 140 frames for development. Leave one length out at a time. Reserve the 18 longer clips together for transfer. This is a length split within one archive. Clips and windows can repeat. The later break filter, extended horizons and reversal checks were prompted by the results and reuse that split.

For each frame sort the ten pairwise distances among the five points and round each to five decimals. This ignores labels, translations, rotations and reflections up to rounding. Equality is a warning about reuse. It cannot prove a common recording, and a slight edit can hide a copy.

At the five-frame horizon there are 3,278 possible five-frame histories in the long clips, counted before filtering or choosing a ball. Of those, 3,258 have a match in another clip of the same length and **1,021 have a match in a short clip**. These sets can overlap. In development the corresponding counts are 3,330 and 1,308 out of 3,957, with the latter count taken against other short lengths.

For each test set remove any training window sharing even one rounded frame signature with any frame of that set. Check the entire training interval from the first input through the target. For transfer this reduces 11,871 training predictions to 8,739 at five frames. The test geometry is used for exclusion only. This is an offline comparison. A new performance remains necessary for independent validation.

### A signal that changed after inspecting the errors

Use every ball and every complete window within a clip. Predict displacement from the current point. Score Euclidean position error, average within each frame-count group, then weight groups equally. There are 24 short and eight long groups. The [full output](forecast.txt) also reports a pooled mean, pooled 90th percentile and group comparisons. Adjacent forecasts overlap. Their number is not a sample size for inference about people.

| Five frames ahead, long clips | All windows | Uninterrupted windows |
| --- | ---: | ---: |
| Number of predictions | 9,834 | 9,318 |
| Constant velocity | 0.04169249 | 0.02128675 |
| Constant acceleration | 0.10200326 | 0.02012830 |
| Fitted ball history | 0.04547595 | 0.01180085 |
| Ball and nearest hand | 0.04254349 | 0.01210264 |
| Continuous scene | 0.04313803 | 0.01236996 |
| Scene with both binary cues | 0.04339007 | 0.01226832 |

The uninterrupted comparison excludes any window touching a joint zero from either training or scoring. Both columns use the overlap exclusion. Constant velocity wins on the original rows. Once the breaks are isolated, the fitted ball history wins. This comparison changes the cases being scored. It does not measure an improvement on a fixed population.

At radius 0.14 the binary cues improve the continuous scene in six of eight long groups after filtering. Their mean still loses to ball history alone. In the shorter clips they raise balanced error from 0.01391709 to 0.01404925. The small gain on long clips changes sign at radii 0.11 and 0.17. With a stronger penalty of 0.01 the nearest-hand model edges out ball history on long clips. Which model wins depends on the horizon, training rule and comparison.

### Change direction before inferring anticipation

Keep the same 7,116 ball-centres in both directions. Each has twenty uninterrupted frames on either side. Refit separately in each direction on 6,657 eligible short-clip predictions with a full twenty-frame target range. Compare the ball model with the scene, then give both all pairwise products of the ball inputs, including squares. The last column also adds the two 0.14 cues. These are exploratory tests on the same archive.

| Direction and horizon | Ball | Scene | Expanded ball | Expanded scene | Expanded scene with cues |
| --- | ---: | ---: | ---: | ---: | ---: |
| Forward 5 | 0.01191248 | 0.01252018 | 0.01130373 | 0.01217341 | 0.01208150 |
| Forward 20 | 0.08230239 | 0.07457626 | 0.07526056 | 0.07350909 | 0.07393934 |
| Reverse 5 | 0.01174835 | 0.01231897 | 0.01073059 | 0.01144951 | 0.01137839 |
| Reverse 20 | 0.08472297 | 0.07639653 | 0.07185517 | 0.06819113 | 0.06825824 |

At twenty frames forward, including the scene reduces mean error by 9.39% against the simple fitted ball model. With the stronger ball control the reduction is 2.33% and holds in seven of eight length groups. In reverse it is 5.10%. A scene can locate a moment in a repeating movement in either direction. A forward gain alone would be weak evidence of a preparation for the future. The binary cues recover a little at five frames inside the expanded scene, but the expanded ball model does better there. At twenty frames the cues worsen both expanded scene averages.

## What should a tracker keep?

Keep the positions, labels, frame order, original gaps and reasons for excluding intervals. For this task the geometry of the rest of the scene becomes worth testing as the prediction horizon grows. The short forecast gives no stable reason to require binary proximity. These cues are deterministic functions of the distances and can help a limited regression approximate a nonlinear response. The test cannot say what independently measured contact would add.

A different request would recover part of the old theory. To ask whether two props can arrive together one must distinguish their identities, the available hands and the order of events. To ask whether a movement can finish before the next catch one needs an interval and a deadline. Neither task requires a claim that the performer represents an entire graph. The [two equal-duration schedules](empty-hands.md#a-control-for-the-next-experiment) give a separate experiment on that distinction.

For the next test freeze the five- and twenty-frame comparisons on new uncut recordings at a specified sampling rate. Separate performers and sessions before constructing windows. Mark occlusions independently. Collect synchronized contact or force annotations, compare an actual contact channel against continuous distances and the two proxies, and score the same centres. Include failed attempts. Repeat backwards and stratify by time to an independently marked release or catch. A forward advantage localized before the event would motivate a randomized cue experiment. An advantage in both directions would still be useful for filling missing tracks.

## Model and reproduction

[Forecast inputs](checks/forecast.jl) use the current 3D position and four consecutive displacements of the target ball. The velocity control uses the four-frame secant. The quadratic goes through the first, middle and last samples. The nearest hand is chosen at the current frame. Add its offset, relative four-frame displacement and products of distance and distance squared with a constant and the two displacement vectors (ball and hand relative to ball). The scene adds the two sorted nearest-hand distances of the other balls multiplied by the same seven components.

The target cue says that this ball is strictly within the radius. The second says that all three balls are outside or exactly on their respective boundaries. Multiply each cue by the same seven components. The [scorer](checks/forecast_score.jl) fits a linear regression on training-standardized columns, minimizing mean squared vector error plus 0.0001 times the sum of squared slopes. The intercept is unpenalized. The [direction check](checks/forecast_direction.jl) keeps the same penalty. No identity or zero-run indicator enters the fit.

From this directory use Python 3.12 and Julia 1.12 with the [pinned archive](../lean/validation/observations.md#what-does-the-distance-test-measure) at the indicated local path. Set the path to the downloaded archive if needed. No coordinates are stored in the reports.

~~~sh
set -eo pipefail
archive=../../../../tmp/holding-observations/moves.zip
python3.12 -B -m unittest discover -s checks -p test_forecast_input.py
python3.12 -B checks/forecast_input.py --audit "$archive" | cmp - forecast_breaks.txt
julia --startup-file=no --check-bounds=yes checks/forecast_test.jl
julia --startup-file=no --check-bounds=yes checks/forecast_score.jl "$archive" | cmp - forecast.txt
julia --startup-file=no --check-bounds=yes checks/forecast_direction.jl "$archive" | cmp - forecast_direction.txt
~~~

The [Julia tests](checks/forecast_test.jl) compare the fit to augmented least squares and check causal inputs, overlap exclusion and valid windows. The [reader tests](checks/test_forecast_input.py) check reflection, hand exchange and breaks. The separate commands above need the archive only for generating the three reports.
