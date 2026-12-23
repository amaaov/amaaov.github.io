# Radio Juggling recording trial

[Return to The Space Between Catches](../20260907043545_radio_juggling.html#the-second-clock)

This is a simulated request for comments and a practice manual for an unbuilt instrument. The review uses constructed objections and synthetic traces. No participants tested the controls. The instructions below are for a tabletop rehearsal. Physical use awaits electrical, mechanical and radio review.

## Request for comments

Draft question. Can a recording of the musical outputs establish which props were held and when? The first proposal takes the HOLD lines at face value, timestamps changes as they arrive, and saves the totals. Try the following objections before accepting that proposal.

1. Performer. Keep holding A through a radio failure. Its musical gate reads high, low, high. Counting both changes invents a release and a catch. Keep the silencing behaviour for the instrument. Give analysis an unknown state and restart comparison only after a fresh baseline.
2. Recorder operator. Leave the receivers running and lose one block of samples. VALID can stay high throughout. A sequence discontinuity or overflow must break the affected history even when the next sample looks plausible. A change across that hole has no observed edge time.
3. Timing reviewer. Delay a catch by 9 ms and a release by 1 ms. The two paths meet the nominal 10 ms goal while reversing a 6 ms interval. Retain the original edges and bound each path in both directions. Common clock offsets cancel within that clock. Unequal path delays remain.
4. Movement researcher. Pass one handle from one person to another without ever letting go. A gate that stays high is consistent with both the pass and a stationary grip. Keep holder identity in a separate observation track. For a poi, record the point of support too.
5. Analyst. Drop one of three channels while one of the others is held and the other free. Discarding that whole interval loses a certain mixed state. Preserve each usable observation and bound the count.

Disposition. Retain the analogue sound path and add a separate recorder at the receivers for a bench trial. A tally alone cannot replay any of these objections. Putting a motion logger in every prop would change the load and add clocks. Reopen that option if the question requires evidence of flight during a radio outage. The extra recorder, wiring, timing reference and annotation work need their own budget.

## Practice manual

Assign one person to the props and one to the recorder, or play both parts on paper. Use tokens for A, B and C. Write down who can support each prop and how. For the first drill the only permitted support is a hand on the handle. Select continuous PLAY for power and RUN for sensing. Those settings answer different questions.

### Prepare a take

1. Give the take a new identifier. Match each token to its receiver, recording input and visible mark. Move A alone through free, held and free. Repeat for B and C. A response on another channel means stop, correct the map and start a fresh take. A strong carrier cannot confirm a label.
2. Rehearse calibration with the musical destinations disconnected. Put the receiver in CAL before selecting LOW and HIGH at the emitter. Mark calibration out of scope. Restore the emitter to RUN, then the receiver to RUN. The first valid state establishes the baseline. Require a deliberate release and catch before scoring either.
3. Check recording continuity and the frame timestamps. Put an identifiable sync mark in the recorder and in the picture at the start, between trials and at the end. Use a distinct pattern so a missing mark cannot silently shift the pairing by one. Keep the original frame times.
4. Practise a near pass, a brush, a sustained hold, a turn while held and a release. Set the thresholds on practice material. Freeze them for the scored takes. A hold away from the electrodes is a separate test.

### Read a fault trace

Cover the last two columns. At each row say what you can report, then uncover the answer. The table concerns a single receiver. Each numbered row represents one expected sample. A gap means the recorder missed that sample.

| Sample | VALID | Musical HOLD | Decision for analysis | Derived pulse |
|---|---|---|---|---|
| 0 | high | high | held baseline | none |
| 1 | low | low | unknown | none |
| 2 | high | high | held baseline | none |
| 3 | high | low | free | release |
| 4 | gap | gap | unknown | none |
| 5 | high | high | held baseline | none |
| 6 | high | low | free | release |
| 7 | high | high | held | catch |

The two releases separated by a gap are legitimate. Leave the intervening catch time blank. Keep any independently captured trigger as a separate observation with its own continuity record. A real trigger during invalid reception or on rearming would fail the receiver trial.

### Swap the paths

Start with A free and B held. Catch A at 100 ms and release B at 106 ms. Put the slow path on A and the fast path on B, then exchange the paths on paper. With fixed delays of 9 and 1 ms the first replay shows 2 ms with neither held. The second shows 14 ms with both held. Subtract the correct delays and both give 6 ms with both held. In a physical trial measure each direction separately and repeat the movement with independent reference observations. Do not assume two performances are identical.

### Save and review

End with a sync mark and a repeat of the channel check. Close the recording and reopen it. Verify the take identifier, sample range, missing blocks, marker sequence and settings before putting away the props. Keep originals unchanged. With permission to record, agree who may see the video and when to delete it. Use take codes in shared data.

If a drop occurs, mark loss of control separately from a sensor release. Mark support by the floor, tether or a second person. Score the last complete pre-drop sequence and the first stable recovery separately. Leave the boundary open if it was hidden. Never join them to manufacture a cycle.

### Check the missing half-beats

Give A, B and C to the first, second and third active releases in each word. Read the ten entries from left to right. Each entry names the balls held for the half-beat beginning there. A dash means all three are free.

| Pattern | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| 55500 | B | BC | C | C | - | - | - | A | A | AB |
| 50505 | - | B | B | B | - | C | C | AC | A | A |

Cover one ball's status in one column of each row. Count a column as certainly mixed when every allowed completion is mixed. Count it as possibly mixed if any completion is mixed. The comparison survives when the first row's possible total falls below the second row's certain total. Use just the visible entries and the chosen capacity rule. Inferring the missing value from the intended choreography would test a different question.

With independently placed holes the comparison survives in 462 of 900 cases, or 483 if at most two balls can be held. For matching holes the corresponding counts are 15 and 16 of 30. To check the first of those last two counts by hand, cross out nine holes in the first row's empty columns and eight holes that conceal the odd ball in the second row's mixed columns. Two holes were crossed out twice, both for C in columns 6 and 7. That leaves 30 - 9 - 8 + 2 = 15. With the limit, hiding B in column 8 becomes harmless.

Move the two gaps in [The Observability of Juggling](../20261223095701_the_observability_of_juggling.html#experiment) to compare the totals with the rhythm that survives. The draft also considers a receiver missing for a whole cycle.

## Proposed recording contract

- Take. Save the prop map, mass and balance, support rule, calibration and scoring intervals, thresholds in both directions, gain, filter settings, power mode, sample rate, units and clock identity.
- Samples. Keep take, channel, sequence, clock tick, recovered contact before musical smoothing or fallback, RF level, HOLD and VALID. Record overflow, reset and discontinuity flags. Keep the original trigger edges and sync edges in clock ticks. Capture both polarities if measuring pulse width.
- Decisions. Retain the source interval, prop, status and reason. A missing decision covers invalid reception, a break in capture, calibration or uncertain support. Insert a break before the first sample following any gap. A disputed prop map invalidates the affected attribution until resolved. Separate receiver decisions from human judgements.
- Timing. Store uncorrected times, calibration bounds by path and direction, clock fit, residuals at unused marks, corrected intervals and the reference method. Without an adequate bound, withhold the order. Refit after a clock reset using new marks.
- Have two people mark the video independently without seeing receiver output. Keep both annotations and disagreements. Compare matching prop and direction one to one within a tolerance set on practice takes. Flag multiple plausible matches. Report missed and extra events, wrong identities, timing differences, unknown duration and the order, number and duration of certain state intervals. Mark intervals cut by gaps. Do not count their boundaries as transitions.

## Exit criteria and open questions

Bench testing comes first. Feed a common known transition to the receiver paths, sweep the spacing of opposite edges, interrupt one input and force a capture overflow. A pulse on invalidation or return, a silent overflow or a lost reference mark accepted as good timing blocks the corresponding measurement. Measure the shortest reliably resolved pair before interpreting short holds. Electrical tests cannot establish the delay from physical support to a sensor decision.

Next compare an uninterrupted hold against a single exchange, then the three-ball cascade and the two five-beat schedules. Repeat with the channels exchanged. A disagreement that follows one receiver calls for another calibration. A disagreement that follows one grip calls for checking electrode coverage and the definition of support. Both are leads to investigate.

The [Lean model](Radio.lean) checks guarded transitions, completion of partial observations, timing inequalities and the missing half-beat counts for two fixed traces. The [numerical rehearsal](rehearsal.test.mjs) uses the site's holding classifier and video interval calculation. From the repository root, run

~~~sh
lean pages/20260907043545_radio_juggling/Radio.lean
node --test pages/20260907043545_radio_juggling/rehearsal.test.mjs
~~~

Checked with Lean 4.19.0 and Node 22.14.0. The tabletop exercise cannot establish hardware behaviour, learnability or the accuracy of a human observer.
