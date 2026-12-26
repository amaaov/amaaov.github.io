# What can five throws tell us?

[Holding Topology](../../../20260819100800_grip_algebra_en.html#paired-catches) · [Poi as a Sport-Juggling Prop](../../../20260802120000_poi_as_sport_juggling_prop.html#spin-window) · [Ungraded observation](../../../20260802094500_poi_juggling_skill_quest.html#five-throws) · [Backlog](backlog.md)

## Q68. Two catches at once

Measure time in beats from the first release. In the two four-prop scores, releases come in pairs on even beats and catches in pairs on odd beats. The hands hold nothing for one beat, then two props for one beat. The default tempos differ. Compare the schedules after rescaling time.

Let K count individual catches strictly inside a free interval. Count both members of an interior pair and neither member at the return. In these scores a throw of height h stays free for h−1 beats. The interior catch beats are 1, 3, …, h−3 relative to release. For even h this gives K = h−2, including zero for 2x. The x specifies a crossing in [synchronous siteswap](https://jugglinglab.org/html/ssnotation.html).

- In (4x,4x) every flight contains two other catches.
- In the four-prop [sprung cascade](https://libraryofjuggling.com/Tricks/4balltricks/SprungCascade.html), (6x,2x)*, every pair gives one 4 and one 0 for K. The star repeats the pair with hands exchanged. In Gravilator, B takes every short flight.
- Replace 6 by 2(n−1) in this construction. Half the flights have K = 0 and half have K = 2(n−2). The flight-weighted mean is n−2 and the population variance is (n−2)². The same low prop accounts for half the flights. Giving each prop equal weight would change the mean. The implemented sprung cases have 4, 6, 8 and 10 props.

For arbitrary simultaneous events keep a list of ages, one per free interval. An age counts catches since release. At instant b remove the kᵦ returning intervals, add kᵦ to each of the sᵦ surviving ages, then append a zero for each new release. Each interval must have positive duration. Let A and Z be the age sums before and after the observation. Then

$$\sum_{\text{returns}} K + Z = A + \sum_b k_b s_b.$$

Indeed the removed ages are exactly the returned K values. Each survivor receives one credit per catch. If qᵦ props are held after the instant and rᵦ new intervals open, sᵦ = n−qᵦ−rᵦ. For a closed age list the boundary terms cancel. With two held after each catch and no coincident releases this recovers the [separate-event mean](return-order.md). Do not count permanently absent props as if they returned once per cycle.

Split a pair into two successive catches, preserving the rest of the order. The earlier catch now lies inside the later return’s interval. The total increases by one. The finite checks delay each right-hand catch by one centisecond. Splitting every pair raises the four-prop mean from 2 to 2.5. To measure this effect in video, annotate retention onset at the highest available frame rate. Keep the same matches, downsample at every offset, and report merged pairs and any frames that also contain a release separately.

## Q69. The shortest view of a spin sequence

Use [Gravilator](../../../../demo/gravilator/index.html) with the front view fixed, wallplane no-beats and labelled poi. Read the direction of the vector from handle to head during flight. A positive half-turn is counterclockwise in the model’s x-right, y-up coordinates. Initial upward motion alone cannot determine this sign. Two mirror-image starts can both rise. A mirrored camera reverses the convention.

For the [toss homework](../../../20261118_poi_workshops/poi-pois-homework.html#mirror-turn), choose Poi spins, 534 · by poi and Either half for all four. Seeds 1 and 16 release D on the first four at +45° and −45° from downward, with opposite half-turns in 0.78 s. Measure the height of the head relative to the knob, y = −r cos θ. Its derivative rω sin θ is unchanged when both θ and ω change sign. With a taut 0.36 m cord and constant angular speed the initial rise in each case is 0.36π/(0.78√2) ≈ 1.025 m/s. A separate pose calculation uses a one-microsecond forward difference. Neither quantity measures a performer.

Fix the first release and keep the labels and heights known. Choose one rule for the entire loop. Assign either one sign to each label or one sign to each height. Count distinct ordered sequences of signs. Several scores can share a sequence, even though their launch angles differ. No rotation of the written sequence is taken as equivalent.

| Score | Labels in release order | By label | By height | In both | Distinct | Minimum distance |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 53 | BADCABCD | 16 | 4 | 2 | 18 | 2 |
| 534 | CBDABCDBACBDABCDBA | 16 | 8 | 4 | 20 | 4 |

For a general finite score draw one edge per release between its label and height. Include only vertices used in the score. A sequence obeys both rules exactly when the two assignments give equal signs along every edge. Thus each connected component has one independent sign. In 53 every label visits both heights. In 534 B takes all the threes and only the threes, while A, C and D each visit both 4 and 5. This gives two components. Subtract the overlap once when counting the union.

A sample identifies the entire sign sequence for every permitted assignment exactly when it connects every original component. To see sufficiency, two assignments using the same rule have shown every relevant vertex. For different rules, equality propagates along the observed paths. For necessity, take an unobserved edge whose ends the sample separates. Colour one sampled component positive and all others negative. The label and height rules now agree on the sample and disagree on that edge. Even a complete sequence cannot identify which rule produced an overlap.

With arbitrary positions a spanning tree per component suffices. Each added edge can reduce the component count by at most one. The two minima are 6−1 and 7−2, both five. Consecutive releases impose another constraint.

- In 53 any five cover all four labels and one label connects the two heights.
- In 534 start at the first 4. The labels D A B C D occur at heights 4 5 3 4 5. D joins 4 to 5. The same test works at every 4. Starting at 5 or 3 repeats the B–3 edge within five throws. The sixth throw connects the two sides. Four binary observations cannot distinguish even 18 sequences.

Distance counts differing signs at matched positions. In 53 each label occurs twice, in 534 each occurs four or six times. Flipping the least frequent label achieves the stated minimum. For cross-rule comparisons, distinct height signs on a pair of connected heights force at least one disagreement per label visiting both in 53 and at least two per such label in 534. Equal signs on those heights reduce to the label case. Different height-only assignments differ at every appearance of a changed height.

A complete loop therefore detects one wrong sign in either score. With 534, two candidates within one error of the same reading would differ in at most two places, which is impossible. In 53 take two sequences differing on just the two A throws. Flipping one of those signs leaves a tie. With known missing positions, any one erasure in 53 or any three in 534 can be filled uniquely. These guarantees assume alignment. Losing the position of a throw changes the problem.

When the start and labels are hidden, the [phase-free test](frontier.md#unknown-phase) needs seven consecutive signs for either score.

## Q70. An observer hypothesis

Randomize the 20 sequences uniformly, including the shared ones only once. Give the observer the phase, labels, heights and list of possible sequences. Show only five signed observations, starting on 4 or 5. Mask the rest of the trajectory and require a single full-sequence choice. Five observations starting on 5 have just 16 distinct readings, since B–3 repeats and all 16 label assignments remain distinct. With perfect readings the best possible accuracy is 16/20 against 20/20 starting on 4. The prediction is higher accuracy from 4. Six observations should remove the information advantage. Record incorrect and unreadable signs separately in a second test with video. Extra cues such as the release angle could remove the ambiguity.

## Q71. A timing hypothesis

In Generate, choose Poi spins and 534 by height. Leave the direction fields at Either. Compare seeds 2 and 6. In both, 3 goes up and 5 down. In seed 2, 4 goes up. Each of A, C and D changes sign four times between consecutive flights of that same poi, counting across the seam. B never does. In seed 6, 4 goes down and all four poi keep their own signs. Compare 12 changes with zero across 18 holds. The default beat is 0.26 s, so the loop lasts 4.68 s. In 53 opposite height signs give eight changes across eight holds.

If angular velocity is continuous from the incoming to the outgoing flight in one fixed plane with a taut tether, each change requires a zero of that velocity during retention. A hand can still move at that instant. Endpoint signs give no count of additional reversals. Slack, a plane change or an impulsive catch can invalidate the continuous scalar model.

Predict a larger median absolute release error on the fours with seed 2. Randomize paired takes within performer at the same feasible tempo with the same equipment. Compare release timestamps against a fixed external beat grid set before the run. Use the threes as a within-run comparison and report drops and missing throws separately. A zero or negative paired difference fails the directional prediction. The launch angle of the four also changes. This comparison alone cannot isolate the effect of reversal. Neither experiment has participant data here.

## Reproduction and limits

[JavaScript](checks/poi_windows.mjs) compiles both families, checks signed motion against sampled poses and compares labelled contacts. [Python](checks/test_poi_windows.py) builds label cycles from the digits alone and enumerates assignments independently. [Exact results](poi_windows.json) retain the sequences, every starting phase and all waits. Run from this directory.

```sh
node checks/poi_windows.mjs | diff -u poi_windows.json -
python3 -B -m unittest discover -s checks -p test_poi_windows.py
```

[Lean on the compiled schedules](checks/Cascades.lean) checks the finite counts, signs assigned by the two rules, minimum distances, cyclic windows, switches and strict waits. [Two angular identities](checks/Launch.lean) check the mirror and the intervening zero under continuity. [General Lean proofs](checks/Poi.lean) cover packet balance at open and closed cuts, propagation between the two rules and uniqueness under one error. Run the [proof audit](check_proofs.rb) with the Mathlib checkout as its argument after building the core. The graph counts, arbitrary-size sprung formula and experimental predictions above distinguish written deductions from the finite checks. The Lean proofs take the schedules as inputs. They do not certify the JavaScript compiler, floating-point trajectories, human feasibility or performance.
