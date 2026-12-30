# What if holding explains nothing?

[Theory map](verification.md) · [Calculations](empty_hands.json) · [Next tests](backlog.md#measurements-that-could-change-the-conclusions)

Suppose a juggler responds to the incoming balls, the time available and the load on each hand. Whether both hands happen to be empty adds nothing to that response. Could we still see the patterns described in [Holding Topology](../../../20260819100800_grip_algebra.md#siteswap-comparison-hypotheses)?

Yes. With fixed dwell, release times alone can generate the association with empty hands. A change in the timing of force within each hold can even reverse the predicted ordering of loads. In one filmed example a simple clock for each hand recovers the only apparent gap. Its very existence depends on timing precision.

These are tests of stronger readings of two questions in the article. The article already distinguishes a force bound from fatigue. Neither the binary definition nor a count of the possible grips predicts how a person moves. The empirical null is that adding grip information available **before** an outcome fails to improve predictions on new performers over a specified mechanical and timing baseline. No performance trial here settles it.

## What survives if the state space is wrong?

Take two balls. One hand releases A just as the other catches B. The held sets {A} and {B} are both mixed. In the [one-change graph](verification.md#states-paths-and-time) there is no mixed path between them. A simultaneous packet goes directly between the two. If the release comes first by ε, the hands are empty for ε. If the catch comes first by ε, both balls are held for ε. As ε tends to zero the duration of the interruption vanishes even though the answer to “was the state always mixed?” still changes at coincidence.

This breaks an inference from disconnected states to impossible movement. To keep the graph as a physical model one must justify the event order and which simultaneous actions are excluded. Changing what counts as a hold can itself [reverse a ranking](criteria.md#two-rhythms-exchange-places). A recording compatible with all three orders cannot choose the graph.

Keep the labelled contact record, the clock and the list of returns still due. They let a second observer change the rule, reconstruct the alternatives and test a different outcome. Discarding names or merging a packet can be tested for information loss even if no performer uses the resulting states. For instance, the [shared catch](rethrow.md) permits a mechanical decision deadline before the grip changes. Its numerical value depends on the motion limits. Treating the graph as a definition of juggling or a complete theory of control would require evidence beyond these calculations.

## Can simultaneous throws buy more time with both hands empty?

Use four balls, two assigned to each hand, alternating hands, fixed beat time and a common hold of d beats immediately before each release. Each ball returns to its own hand after four or six beats measured from release to release. Fix each ball's counts of fours and sixes. Allow a hand to throw both balls together. Use a marked cycle of T beats. These are legal calendars under the [packet rules](scheduled_shares.md), without a collision or reach test.

Ignore the ball names and the sizes of nonempty packets. Between successive occupied beats separated by g beats, the next hold covers the last d beats, clipped at g. The uncovered time is max(0, g − d). Sum around the seam. This calculation needs no classification of grips.

Let z count empty beats and w count adjacent empty pairs including the seam. Of the z empty beats, z − w end a run. Thus

    0 < d ≤ 1    T Pα = T − d(T − z)
    1 ≤ d ≤ 2    T Pα = (2 − d)z + (d − 1)w.

With N releases and B doubles, z = T − N + B and the article's companion count C_R = 2B/N. At fixed T and N, more doubles **must** increase empty time for short holds. That positive association would occur even if a performer never responded to an empty interval. Above one beat, the arrangement of the rests matters. The longest gap is max(0, 1 + L₀ − d), where L₀ is the longest run of empty beats.

### A ten-beat reversal

Read each digit as a packet size, including zero. The entries for A through D give release beats from zero. The first two balls stay on one hand. Each ball makes one four and one six in both calendars.

    sizes        A    B    C    D     C_R    z   w
    1111111100   0,4  2,6  1,5  3,7    0     2   1
    2101101101   0,4  0,6  1,7  3,9    1/4   3   0

For 1 ≤ d ≤ 2 the empty durations are 3 − d and 3(2 − d) beats. At d = 3/2 both give 15% empty time, in **one versus three** intervals. At d = 7/4 the simultaneous release reduces the share from 12.5% to 7.5%. The second calendar has more rests, all isolated. The release totals agree.

### How often did the order reverse?

Compare unordered pairs within each vector of four route lengths, omitting ties in C_R. Period and length determine the height counts because only fours and sixes occur. Count each phase and labelling once, then repeat with each distinct packet string counted once per group up to even rotation. Periods dividing T are allowed. The numerator counts strictly less empty time at higher C_R, at d = 7/4.

| T | Labelled calendars | Reversed pairs | After merging packet strings |
| ---: | ---: | ---: | ---: |
| 10 | 625 | 1,600 / 145,000 | 4 / 775 |
| 12 | 625 | 0 / 6,128 | 0 / 109 |
| 14 | 2,401 | 48,608 / 2,343,376 | 74 / 5,194 |

The initial twelve-beat class permits only a single height per ball. A search at other periods exposed the reversal. All three are exploratory. Each pair reuses calendars. These counts give no frequency for jugglers.

For more doubles let Δz > 0. A strict reversal is possible exactly when Δw < 0, after the tie at d = 1 + Δz/(Δz − Δw). The [census](empty_hands.json) records every such root. All ten-beat reversals start just above 3/2. At fourteen beats 43,904 start there and another 4,704 just above 5/3. At 1/2 and 1 every comparison goes in the original direction. A typical association in these classes survives a failed universal rule.

### A control for the next experiment

At fixed T, N, packet sizes and 1 < d < 2, holding the empty share fixed also fixes w. There are exactly z − w positive gaps. An experiment trying to vary their number under all those controls has no contrast. Their lengths can still change.

Keep the two left balls together at beats 4 and 8. Move the entire right-hand pair from beats 3 and 9 by six beats around the cycle to 9 and 5. At d = 3/2 the [two calendars](empty_hands.json) give

    0002200022    empty intervals 2.5 and 2.5 beats
    0000220022    empty intervals 1.5 and 3.5 beats

Both hands keep their separate rhythms. Each score has four doubles and two empty intervals totalling five beats. Only the second fits an uninterrupted three-beat task in the calendar. Actual preparation and recovery could erase that advantage. Check the [motion constraints](rethrow.md) separately.

## Does less time for support require larger actual forces?

Keep two identical, independent vertical columns. Each ball has period ten ticks, contact for four and free flight for six. Delay the second column by one or two ticks. The hands are empty for 50% or 40% of the period respectively, once per period in both cases. The separate contact records differ only by a time shift.

Measure force in units of one ball's weight. On each contact linearly interpolate the five values below at unit intervals. Elsewhere the contact force is zero.

    (0, 1, h, 1, 0) × 10/(2+h),     0 < h ≤ 2

The area is ten, exactly the gravity impulse in these units. With time in ticks and acceleration in units of gravity, the ball enters contact at speed −3 and leaves at +3. Symmetry gives zero vertical displacement over the hold. Six ticks of free fall close the position and velocity cycle. At each fixed h, changing the delay preserves both individual trajectories and launch energies. This point model imposes no human joint or force limits.

Add the two shifted forces. The peak occurs at a knot. On a unit segment with endpoints a and b the integral of the square is (a² + ab + b²)/3. For delays one and two, respectively, the peaks before scaling are 1 + h and 2. The mean squares before scaling are

    (11 + 12h + 5h²)/30     and     (12 + 6h + 4h²)/30.

Subtracting gives the sign of h² + 6h − 1. The root mean square (RMS) changes order at h = √10 − 3, the peak at h = 1. Between those thresholds the two measures rank the same pair oppositely.

| h | Peak at 50% / 40% empty | Mean square at 50% / 40% empty |
| ---: | ---: | ---: |
| 1/10 | 110/21 vs 200/21 | 250/27 vs 12640/1323 |
| 1/2 | 6 vs 8 | 146/15 vs 128/15 |
| 2 | 15/2 vs 5 | 275/24 vs 25/3 |

At h = 1/10 the longer empty interval gives **both a lower peak and a lower RMS**. The shorter interval aligns the two large lobes. At h = 2 both rankings reverse. The complete binary traces for each delay are identical across h. A force profile inferred solely from contact duration chooses an answer in advance.

The [article's bounds](../../../20260819100800_grip_algebra.md#a-total-release-load-hypothesis) survive. Repeated momentum and gravity fix the mean at two. If the fraction available for contact is f, the peak is at least 2/f and RMS at least 2/√f by integration and Cauchy–Schwarz. The peak floor rises from 10/3 to 4 as f falls from 0.6 to 0.5. Both actual peaks can exceed both floors. The argument needs the time available to apply force. It still works without a theory of juggling.

## Would the gap survive a different clock?

[The Physics of Ball Juggling, Tables 1 and 2](https://www.seehuhn.de/juggling/physics/) reports events from a 30-frame-per-second sequence of `4444535344`. Convert the printed seconds to nearest frame indices. Take the seven complete holds after the initial throws and before the final unmatched catch. The [transcription](checks/empty_hands.py) alternates left and right starting on the left. Table 1 and the hand intervals in Table 2 describe the same recording.

Use the fixed interior window [14,61) in frames so even a one-frame contraction of both outer holds covers the ends. Half-open intervals leave **one** joint gap, [48,49), or 1/47 of the window. No loop closure is assumed.

- Keep all release times. Replacing the seven durations by their pooled mean of 62/7 frames produces two gaps of 1/7 and 15/7 frames.
- For each hold, use the mean of the other holds of that hand. This recovers the single one-frame gap. The right hand's other two durations are nine and eleven frames. Subtracting ten from release 59 puts capture at 49. This retrospective calculation uses known release times and cannot establish advance prediction.
- Keep the durations available on each hand and permute their assignments. Among 72 distinct assignments, 24 each give zero, one or two empty frames. These are timing controls with no check of individual flight paths.
- Allow each endpoint to move independently by up to one frame. Expanding every hold eliminates the gap. Contracting every hold leaves three empty frames. Interval inclusion proves both extremes. This sensitivity range is a proposed stress test, not a measured error distribution.

The recording cannot establish a robust empty episode under that uncertainty. It provides no force or fatigue outcome. A published [coordination experiment, Figure 3](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.00807/full) reports a correlation of 0.79 between a hand velocity frequency measure and dwell ratio across 18 jugglers. A [learning study, abstract](https://pubmed.ncbi.nlm.nih.gov/15474178/) also describes changes in timing and flight variability during practice. Neither result identifies the incremental effect of both hands being empty. The project's [human outcome table](../results/human_analysis.csv) has no observations.

## What would change the decision?

1. Check the clock first. Independently mark first contact, secure retention and release. Keep intervals of uncertainty, occlusions, missed throws and voluntary stops. If the lower bound on gap length is zero, report an unresolved gap. Test predictions at every downsampling offset.
2. Measure each hand's force separately during the two column timings in randomized order. Predict combined peak and RMS by shifting and adding the separately measured profiles. Compare with synchronized combined readings on new cycles. A systematic residual calls for a test of changes in each hand's motion or coordination. The arithmetic sum of simultaneous readings is an instrument check.
3. For the packet comparison use the equal-share case to vary fragmentation, then test on both sides of the crossover. Packet size also changes. Use the matched doubles above to isolate the longest opening from the total and the count. Relative phase still changes. Score a missed next catch per opportunity separately from perceived effort per block.
4. Freeze the prediction cut before the next catch. Compare tempo, hand-specific dwell history, incoming trajectories, pending deadlines and measured load against the same predictors plus past empty time and entry rate. Hold out whole performers and new patterns. Compare paired changes in Brier score for misses and absolute error for effort, with uncertainty clustered by performer. Set a worthwhile improvement from repeatability and the intended decision before testing. If its upper confidence limit falls below that margin, retire the added predictor for that task. A wide interval leaves the question open.

With exact release times and a known common dwell, empty time is a deterministic function of the clock. Conditioning on that complete clock leaves no independent variation. In the two-column experiment the two delays likewise fix the shares, and the entry rate never changes. A regression on delay, share and entry rate in that design cannot separate their effects. Use those trials for mechanics. For incremental prediction, first establish variation beyond the available pre-outcome information. Even a useful summary can improve a restricted predictor without establishing a cause.

## Reproduce

From this directory run

~~~sh
python3.12 -B checks/empty_hands.py | cmp - empty_hands.json
python3.12 -B -m unittest discover -s checks -p test_empty_hands.py
~~~

The [tests](checks/test_empty_hands.py) occupy quarter-beats directly, count ten-beat pairs without grouping, integrate the linear force segments by Simpson's rule and reconstruct the uncovered frames. They share the input transcription with the producer. The formulas and their domains above are written arguments.
