# The Observability of Juggling

What remains of a rhythm when the radio falls silent?

**Author:** amaaov

**Prepared:** 23 December 2026

**Type:** Informational research paper

**Status:** Draft · Synthetic observations · No hardware trial

**Related work:** [The Space Between Catches](20260907043545_radio_juggling.html) and [Holding Topology](20260819100800_grip_algebra_en.html)

**HTML:** [Read the paper and move the missing observations](20261223095701_the_observability_of_juggling.html)

---

Hum a low note for as long as you have a ball in your hands. Let the note die the instant both hands are empty. Count five beats, then go round again. The awkward part comes when you have to take a breath.

There are two good places to breathe in one of the scores below. In the other you have time for one long breath. On a recording of your voice, a stranger might be able to tell the two apart. Now give the job of singing to the three receivers in [The Space Between Catches](20260907043545_radio_juggling.html). A ball can stay warm in your palm through a perfectly audible rest.

## Abstract

How much of a juggling rhythm can a listener recover from an incomplete record of contact? Each ball spends the same time in the hand in two five-beat scores. With a dwell of one and a half beats, losing one half-beat on one channel in each recording leaves the order of the two mixed-state durations certain in 462 of 900 cases. The sequence of mixed states still distinguishes the scores in all 900. With a whole channel missing from each take, the surviving pairs distinguish them in five of nine cases when ball identities are unknown. These results concern ideal traces with explicitly marked gaps. They give a way to test a recorder before asking a performer to trust it.

## One long breath

Throw three fives in succession and wait two beats. In siteswap the score reads **55500**. A five gives the ball five beats until its next release, including the time spent in the hand. A zero leaves a beat without a throw. On the next round each ball takes its old place in the score. The hands exchange roles across the five-beat boundary. For now we follow the balls.

Give each ball a beat and a half in the hand before it leaves. Count the releases from zero. The first ball goes at zero, the next at one and the last at two. The first comes back into the hand at three and a half, ready to go again at five. From two to three and a half the player has nothing to hold.

Try **50505**. Release the first ball at zero again. To throw the second at two you need it in the hand half a beat after the first throw. Let the third go at four. Listen across the seam where four runs into the next zero. The long breath has gone. You can breathe for half a beat after the first throw and again after the second.

Boris Fontanov calls the state in which some objects are held and others free the mixed state, ακ, in [Holding Topology](20260819100800_grip_algebra_en.html). With these two scores and a dwell of at most two beats, there is always a ball free. The hum therefore marks exactly the mixed state in the ideal exercise. On a general score the player might hold all three. A patch for the mixed state would have to go quiet there too.

## A hole in each take

Put a strip of paper beneath each score and divide it into ten half-beats. Give each ball a line of its own. A, B and C name the balls in order of release within a score. Fill the three half-beats immediately before each release, wrapping round the end of the strip. Each ball earns three marks. Where two marks coincide you still sing only one note.

In both takes cover A in the fifth column, the one that begins at beat two. Keep all twenty-nine other entries in each take. For the moment forget which throws you meant to make. A hidden ball might be held or free. The first strip allows seven or eight half-beats of mixed sound and the second allows eight or nine. At eight the totals meet.

[Try the two strips in the illustrated edition](20261223095701_the_observability_of_juggling.html#experiment). Move one gap on each strip. First check whether the shorter total is certain. Then try starting elsewhere in the cycle. Could the same sequence of sound and rest fit both takes? Finally, compare the three voices separately.

<!-- experiment -->

There is a way to settle the question of rhythm with the strips still covered. Before the holes were made, one strip had three consecutive silent columns. The other had two isolated rests, four columns apart in the shorter direction. Slide the second strip until one of its rests lies under the long rest. The other cannot fit. Even the best alignment leaves three disagreements, two where the first strip alone is silent and one where the second alone is silent. Each missing entry can affect just one column. Somewhere a disagreement survives.

That argument lets you say the rhythms differ while leaving both pieces of paper in place. You still owe the performer an honest gap in the replay.

## What counts as a difference

A take here is one cycle at a known, common tempo. At any instant the observation for a ball is held, free or unknown. A known hold together with a known free ball settles the mixed state. Where the evidence allows either answer, keep both. A **completion** assigns a possible value to each unknown. The intended score supplies the original test data and has no vote on the completion.

For each of four dwell times, hide one of thirty entries on the first strip and independently one of thirty on the second. In the first column of results, count a success when the largest possible mixed duration on the first strip is strictly below the smallest on the second. In the next, count a success when no pair of completions has the same mixed sequence under any of the ten cyclic shifts. For the final column, compare the three lines themselves under one common shift and all six ways of renaming the balls. Each renaming lasts the entire take.

| Dwell in beats | First shorter | Different rhythms | Different ball histories |
| --- | ---: | ---: | ---: |
| 0.5 | 0 | 860 | 892 |
| 1 | 0 | 900 | 900 |
| 1.5 | 462 | 900 | 900 |
| 2 | 840 | 840 | 900 |

Each count is out of 900 possible pairs of holes. At one beat the two intact totals are equal. One note lasts three beats, the other breaks into a two-beat note and a one-beat note. A meter that only adds up the time will give you the same reading every night that the score goes to plan.

The [radio rehearsal](20260907043545_radio_juggling/field-trial.html#check-the-missing-half-beats) gives a way to check the 462 by hand. At a beat and a half, 21 holes on the first strip leave its upper bound at seven. On the second, 22 keep its lower bound at eight. One lost cell can move either bound by at most one, so exactly 21 × 22 pairs preserve the strict order.

The table allows either value behind the cover, even if a third ball would have to be held. A player who can guarantee a single ball per hand and no other support can rule that out. One more hole on the second strip then leaves eight certain, giving 21 × 23 = 483. At two beats both counts of 840 rise to 852. We have counted places to put a hole. To turn those counts into odds would require evidence about where and when reception actually fails.

## Sliding the strips by less than a beat

A recorder can start between two of the ruled lines. Let D be the time in the hand in beats, from zero to two. Allow any shift around the five-beat circle. Write S for the **least time the mixed states disagree**. Write P for the least sum of disagreement times on the three individual lines, allowing a fixed renaming as well. Two balls disagreeing for a beat contribute two ball-beats to P.

**S = min(2D, 3 − D) beats.**<br>
**P = 2 min(D, 1) ball-beats.**

To see the first part, begin with a dwell of at most one beat. The three holds in each take have disjoint interiors. Each strip has 3D beats of sound. Slide one strip until the two sets of releases at 0, 1, 2 and 0, 2, 4 share two releases. Three would require identical circular spacings. The best overlap at a whole-beat shift is therefore 2D.

Could a fraction of a beat do better? The overlap of two equal intervals rises linearly to a peak when their ends coincide, falls linearly and stays at zero beyond reach. All peaks here lie at integer shifts. Between consecutive integers each contribution is convex, since the only bends left there are where it enters or leaves zero. Their sum has a maximum at an endpoint. This also covers intervals that cross the seam by taking copies five beats apart. Subtract the common sound twice from the two totals. The disagreement lasts 6D − 4D = 2D.

For longer dwell, follow the silence. In the first score the single rest lasts 3 − D. In the second the two rests last 2 − D each, separated by at least D. Slide the long rest over either short one to cover it entirely. Spanning parts of both leaves at most 3 − 2D for the overlap, which is at most 2 − D. Subtracting twice the best overlap leaves 3 − D beats of disagreement.

On separate lines the same argument about peaks applies for each fixed naming all the way to D = 2. At a whole-beat shift at least one pair of releases is a beat or more apart around the circle. Those two holds alone disagree for at least 2 min(D, 1). Shift the second score forward one beat. Its releases now fall at 0, 1 and 3. Match the first two exactly and the last pair is one beat apart. That attains the bound.

The two mixed rhythms are furthest apart at **one beat of dwell**, half a hand cycle. To recover the whole curve of held counts from two duration measurements, the [earlier study](../demo/holding_numerology/PRECISION.md) takes readings on opposite sides of halfway. The choice of what to save changes the choice of what to play.

## When a receiver goes quiet for good

Unplug one receiver in each take on paper. Set aside the lost lines and keep both surviving lines intact. Even with perfect timing, the two remaining balls can tell exactly the same story in the two scores.

With positive dwell up to two beats, each surviving line shows one release. When the balls have no known names, the shorter distance round the circle between those releases specifies the pair up to rotation and exchange. In increasing order these distances are 1, 1 and 2 for the first score and 1, 2 and 2 for the second. Two choices on the first side match one on the second, and one matches two. Four of nine pairs are ambiguous. The remaining five are distinguishable. At zero dwell all three lines are blank.

Mute the ball that makes the last throw of 55500 and the one that makes the middle throw of 50505. You hear the balls released at 0 and 1 in the first take, at 0 and 4 in the second. Start listening to the second at beat four. For as many rounds as the player repeats the pattern, the surviving duet can sound exactly the same in both recordings.

## What to keep beside the sound

In [Vojtěch Leischner and Pavel Husa’s instrument](https://dcgi.fel.cvut.cz/publications/2023/leischner-cgit-juggling/), movement data from the balls control spatial audio and each ball has its own synthesizer. A separate voice has a second use here. When the combined note runs straight through an exchange, the individual lines can still show which ball left.

That costs three histories, a shared clock and a check on the identity of each receiver. If the musical question ends with the length of a rest, keeping one mixed track may suffice. Keep the uncertain intervals with it. For the radio experiment, save each channel’s HOLD decision, its VALID signal, the clock tick and the sample sequence before combining voices. A break in recording can leave VALID high. Treat a missing block or invalid reception as unknown, and take the first good reading afterwards as a new baseline. A transition across that gap has no observed time.

There are other ways to work through a gap. In a [motion study of juggling](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.00807/full), Kota Yamamoto, Masahiro Shinya and Kazutoshi Kudo interpolated brief occlusions in position data and used peaks in vertical velocity to locate throws and catches. The question here is what every admissible filling of a missing contact decision would leave intact. A point on a reconstructed trajectory and the instant a hand takes the weight would need to be compared in a separate trial.

## Singing under the noise

Now turn the voice down until it is hard to hear. The receiver still has a reading. Keep the small fluctuations in contact that precede the decision to call a ball held. Here they let us ask a question that the marks on the paper cannot answer. Can a sound too faint to score on a single pass acquire a recognisable rhythm over many passes?

Imagine recording the same five beats over and over. Line up the beginnings and average the readings at each instant. A little click from the equipment comes through beautifully if it keeps the same appointment every five beats. The player could have left for lunch.

Try letting the player start one beat later on each of five takes while the equipment keeps its own time. Bring the five performances back into line. A sound tied to the player's score falls in the same place each time. The click now occupies all five positions in turn. Its average repeats every beat. Subtract a copy delayed by a beat and the click disappears. A disturbance that moves with the player's hand can survive the entire procedure.

In a [second experiment](20261223095701_the_observability_of_juggling/weak-signals.html), a simulated disturbance alone could pass for 50505. Repeating the take made that mistake more convincing. The five starting positions removed the repeating part of the disturbance under the stated clock assumptions. With the recording intact, we could even tell the two scores apart from the sum of three faint signals, provided the three balls responded alike. Which ball made which sound remains a question for the separate lines.

## A test for the next rehearsal

Start with two recorded copies of the same signal. Exchange the receiver paths and introduce a known gap. A comparison that declares different rhythms on those copies needs investigation before it can say anything about a juggler. A fixed delay common to all channels disappears when the strips slide. Different delays for a catch and a release can change the length of a note.

For the two ideal scores, mark every interval made uncertain by timing or reception. If their combined length in the two takes is strictly less than S, they cannot cover all the disagreement at any shift. This gives a conservative test when the surviving decisions are correct. Drift, a different tempo on the second take or a grip missed by a live sensor can violate the assumptions. The comparison can establish that two records differ without identifying either performance.

There is another way to lose the order, even with a perfect receiver. Keep a tally of every four-tick phrase and erase the strip. [Two three-ball scores](20260819100800_grip_algebra/analysis/studies/continuation.md#time-enough-to-act) give the same tally and the same number of pairs of releases at every separation. Start listening at tick ten. In one score B is due five ticks later, in the other C is due in four. For a rehearsal that needs a long pause, mark where each silence begins and ends before you put the strip away.

How much of that margin will a real pair of hands leave? Try the one-beat dwell first. Record the moment when one ball comes in as the other leaves, with an independent view of both hands. The player can sustain the note across that exchange. Listen for a little intake of breath from the instrument.

## Reproducing the study

Compare the [results](20261223095701_the_observability_of_juggling/results.json) with two independent ways of lining up the strips. For every completion the [Python calculation](20261223095701_the_observability_of_juggling/enumerate.py) takes the first rotation in lexicographic order. Two sequences agree up to rotation exactly when those representatives agree. In the [interactive comparison](20261223095701_the_observability_of_juggling/observation.js) the two strips slide past one another through all ten positions.

Across both capacity rules and all four dwell settings, the [tests](20261223095701_the_observability_of_juggling/observability.test.mjs) compare the counts for 7,200 pairs of holes. They also check the mixed durations against the holding calculator. To check the continuous formulas numerically, the calculation divides a beat into twenty ticks and tries 41 dwell settings. The [formal proof](20261223095701_the_observability_of_juggling/Observation.lean) covers the three-disagreement argument at a dwell of 1.5 beats for ten discrete alignments. The continuous bounds have the written proofs above.

From the repository root, with Python 3, Node 22 and Lean 4.19, run the following checks.

~~~sh
cd pages/20261223095701_the_observability_of_juggling
python3 enumerate.py | cmp - results.json
node --test observability.test.mjs
lean Observation.lean
~~~
