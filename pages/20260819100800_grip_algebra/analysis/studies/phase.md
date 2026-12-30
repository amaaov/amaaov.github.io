# Do the balls take turns?

[Ball and hand measurements](phase.txt) · [All relative rotations](phase_counts.txt) · [Earlier forecasts](forecast.md)

Hide the hands and follow one ball for five frames. When its acceleration departs far from a common reference, the ball usually moves more closely with a hand. When the three balls are put back together, they take turns making these departures more often than their separate rhythms would suggest.

Two cautions change the interpretation. At large distances from the hand the first comparison reverses. A smooth change of predictor works at least as well as splitting the data into two classes in the main forward comparison. The movement contains a useful signal. It does not identify a moment of contact.

## Start with one track

Use the [previously explored archive and split](forecast.md#can-one-clip-predict-another). Remove windows crossing the joint zero rows. The forward fit uses 6,657 ball windows from clips of at most 140 frames after removing windows sharing a rounded frame signature with any longer clip. The long clips contribute 7,116 windows at 2,372 common times in 22 uninterrupted stretches. Each centre has twenty available frames on either side. The [window code](checks/forecast_direction.jl) is shared with the earlier experiment.

At the last available frame t, let m = t − 2. On each ball compute the vector

    a = (position[m−s] − 2 position[m] + position[m+s]) / s².

Use s = 2 first. Estimate a reference vector by taking the median of each component across the training windows. Take the base-ten logarithm of the Euclidean distance from that reference, with machine epsilon as a floor. A uniform change of position or velocity cancels in the second difference. The reference describes the recording in file units per frame squared. It has no assumed physical calibration.

Sort the training scores and try every distinct boundary. Choose the split with the lowest sum of squared deviations from the two group means. Use the midpoint between adjacent scores there. The [Julia calculation](checks/phase.jl) and [Python reconstruction](checks/phase_counts.py) agree on the forward log cutoff of −3.12332809. Call deviations above about 0.000752787 high. Neither the score nor its fit uses a hand coordinate, a contact label or a future outcome. The earlier overlap exclusions use whole-scene geometry.

The split forces two groups. Look at the distributions before interpreting them. In [the report](phase.txt) each histogram gives the count below the first edge, then bins 0.2 log units wide and a final overflow count. Shifting the origin by half a bin preserves two concentrations with appreciable counts between them. The 3,882 high samples form 474 runs, including 120 singletons. The 3,234 low samples form 466 runs, including 168 singletons. Clip and measurement breaks end runs. Overlapping windows share points.

Changing to the inner three frames (s = 1) and refitting changes the cutoff to about 0.001120651. The two classifications agree on 6,102 of 7,116 samples. Median high-run length falls from four frames to two. The two coordinates of interest here are the size of the departure and its persistence. A sharp transition time remains uncertain.

## Reveal the hands

At the midpoint choose the nearer hand. Keep that hand's identity fixed and take the length of the change in the ball-to-hand offset from m−2 to m+2. Lower values mean closer agreement of the two displacement vectors. All distances below use file units.

| Midpoint distance | Low samples | High samples | Median relative movement, low | High |
| --- | ---: | ---: | ---: | ---: |
| Below 0.11 | 234 | 336 | 0.034988 | 0.022570 |
| 0.11 to below 0.14 | 384 | 1,530 | 0.043738 | 0.022675 |
| 0.14 to below 0.17 | 584 | 1,410 | 0.049170 | 0.025891 |
| At least 0.17 | 2,032 | 606 | 0.077428 | 0.087213 |

Overall the median falls from 0.067268 to 0.028655. All eight clip-length groups have the same ordering. Substituting either other ball at the same time reverses the pooled comparison. Moving the measurement sixteen frames earlier or later weakens the contrast. The bands reuse the three radii from the [proximity audit](forecast.md#which-hand-caught-more). They were examined after the overall result. The reversal in the far band also appears at s = 1.

Hand position was withheld from the score. The comparison still shares ball measurements with the score. Proximity, tracking errors and a change of direction can all affect this statistic. In particular, classifying every high window as a catch would assign 606 of them to the far band alone. No reference labels establish which are catches.

## Put the three tracks back together

Keep each ball's binary trace in each uninterrupted stretch. Independently rotate the second and third traces relative to the first, allowing every offset including zero. This preserves counts and circular run structure. It can change the seam and need not produce a feasible juggling pattern. It tests how the recorded tracks line up.

| Number high | Observed times | Average after rotation |
| ---: | ---: | ---: |
| 0 | 58 | 238.987 |
| 1 | 1,024 | 793.805 |
| 2 | 1,012 | 929.428 |
| 3 | 278 | 409.780 |

All three agree 336 times against an average of 648.767. The difference has the same sign in all eight length groups. Collapsing identical triples of binary traces up to ball renaming leaves eleven distinct stretches, with 168 agreements in 1,186 times against 324.384 expected. The rows are repeated views of one archive. They do not give independent performer trials.

For a stretch of n times, write hᵢ for the high count of ball i. The expected number of times with k high is the coefficient of xᵏ in

    ∏ᵢ ((n−hᵢ) + hᵢ x) / n².

Each choice of one index per ball occurs once across the n² relative rotations and n observation times. This gives the average without generating new trajectories.

### How much better could the alignment be?

For binary labels, three equal labels have three agreeing pairs. Every other triple has exactly one. If A, B and C count pair agreements over the stretch at the chosen relative lags, the total number of unanimous times is exactly

    (A + B + C − n) / 2.

This identity matters for interpretation. The total deficit of unanimity can be explained entirely by pair relationships. A claim of a distinct three-ball mechanism needs a different statistic. The separate counts of all high and all low contain a distinction lost in their sum.

Precompute each pair's agreements for every lag. For offsets b and c the third lag is c−b modulo n. Exhausting the n² possibilities independently in every stretch gives a combined minimum of **168** against the observed **336**. Four of the 22 recorded stretches attain their own minimum. This is a lower bound for the rotation exercise only. It gives no instruction to change the juggling pattern. The [direct enumeration tests](checks/test_phase_counts.py) check small instances against the pair calculation.

### Remove the binary boundary

Sum the three log scores at each time. Within each stretch subtract the mean of this sum and accumulate squared deviations. Divide the total by the sum of the three individual within-stretch scatters pooled over stretches. Independent rotations give expected ratio one because each centred cross product averages to zero. A smaller value means that some departures compensate for others.

The observed ratio is **0.690929** at s = 2 and **0.903388** at s = 1. At the finer spacing only seven of eight groups show the binary deficit. The 266-frame group changes from 102 unanimous times against 123.478 expected to 134 against 113.124. Two distinct 193-frame examples also warrant separate inspection. At s = 2 their continuous ratios are 0.32582 and 1.06713 despite equal lengths. The pooled result hides real disagreement.

In the first 193-frame example, all three are high at zero of the 153 centres. In the second this occurs at 51. The first has seven high observations at least 0.17 from both hands, in runs of at most two. The second has 110, with a run of seventeen. At s = 1 the longest runs are two and twelve. Each example occurs twice in the archive by its binary traces. Their marginal high counts also differ (197 and 327 out of 459 ball windows). Equal length alone cannot isolate a timing effect.

Moving the primary log cutoff by −0.1 and +0.1 gives 426 against 704.735 and 302 against 630.754 respectively. Both preserve the direction in all eight groups. These are sensitivity checks, not independent replications.

## Does a tracker need the boundary?

Return to the [expanded controls](forecast.md#change-direction-before-inferring-anticipation). Add four terms to each model. Multiply a constant and the three components of the ball's four-frame displacement by one cue. For the log score z after subtracting the fitted cutoff compare the indicator z > 0, z itself and the smooth function 1/(1 + exp(−z/0.1)). The smooth alternative was added after the initial comparison. Its width is illustrative. All three cues reuse information already present in the input positions.

| Forward mean position error | Baseline | Binary | Continuous log | Smooth |
| --- | ---: | ---: | ---: | ---: |
| Ball, 5 frames | 0.01130373 | 0.01112827 | 0.01120387 | 0.01109143 |
| Ball, 20 frames | 0.07526056 | 0.07431865 | 0.07457101 | 0.07408151 |
| Scene, 5 frames | 0.01217341 | 0.01206551 | 0.01209794 | 0.01205049 |
| Scene, 20 frames | 0.07350909 | 0.07316428 | 0.07325872 | 0.07306310 |

Use the same ridge penalty and equal weighting of the eight length groups as before. At twenty frames the smooth ball cue improves on its baseline in all eight. Its advantage over the binary encoding is small. In reverse, the continuous log model alone reduces the twenty-frame ball error from 0.07185517 to 0.06793147. This is consistent with a nonlinear summary helping to reconstruct motion in either direction. A causal response by the performer remains untested.

## Next observation

Locate the long departure in the second 193-frame example in an independently annotated recording. Check for a turn, an occlusion or a timing edit. On new uncut trials reserve whole performers and compare hands marked independently of the ball tracks. Record frame timing and match the differentiation interval in seconds. Freeze the reference and transformations after calibration. Ask whether the binary cue predicts a measured contact better than a smooth predictor on the same samples. Keep errors in the far band separate.

## Reproduce

Use the archive and environment in the [forecast instructions](forecast.md#model-and-reproduction). Run from this directory. The old direction report must remain byte-identical after sharing the window selection.

~~~sh
set -eo pipefail
archive=../../../../tmp/holding-observations/moves.zip
python3.12 -B -m unittest discover -s checks -p test_phase_counts.py
python3.12 -B checks/phase_counts.py "$archive" | cmp - phase_counts.txt
julia --startup-file=no --check-bounds=yes checks/forecast_test.jl
julia --startup-file=no --check-bounds=yes checks/phase_test.jl
julia --startup-file=no --check-bounds=yes checks/phase_report.jl "$archive" | cmp - phase.txt
julia --startup-file=no --check-bounds=yes checks/forecast_direction.jl "$archive" | cmp - forecast_direction.txt
~~~

The [Julia tests](checks/phase_test.jl) cover the acceleration, boundary, runs, hand choice and smooth cue. The [report generator](checks/phase_report.jl) records both directions and sample spacings. The two languages share the coordinate reader. Neither implementation supplies independent contact evidence.
