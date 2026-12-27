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

One of the scores below gives you two quick breaths. The other gives you one long one. A listener could tell the scores apart by the rests alone. Now let the three receivers in [The Space Between Catches](20260907043545_radio_juggling.html) do the singing. If a receiver falls silent, how can the listener tell whether you’ve let go?

## Abstract

We compared synthetic records of contact for two three-ball scores, **55500** and **50505**. At a dwell of 1.5 beats, the first score spends less time than the second with some balls held and others free. We hid one half-beat on one ball’s channel in each recording and marked the gaps. Of the 900 ways to place them, 462 still establish which score spends less time in this mixed state. The order of sound and rest distinguishes the scores in all 900 cases, even with an unknown starting point. When a whole channel is missing from each take and ball identities are unknown, the surviving pairs distinguish the scores in five of nine cases.

## One long breath

Throw three fives in succession and wait two beats. In siteswap the score reads **55500**. A five gives the ball five beats until its next release, including the time spent in the hand. A zero leaves a beat without a throw. On the next round the hands exchange roles and each ball takes its old place in the score.

Give each ball a beat and a half in the hand before it leaves. Count the releases from zero. The balls go at beats zero, one and two. The first comes back into the hand at three and a half, ready to go again at five. From two to three and a half both hands are empty.

Try **50505**. The releases fall on beats zero, two and four. To throw the second ball at two you have to catch it half a beat after the first throw. You get another half-beat to breathe after the second throw. By the time the third ball leaves at four, you’re already holding the first for beat five. Hum straight through the turn of the cycle.

In [Holding Topology](20260819100800_grip_algebra_en.html) Boris Fontanov calls the state in which some objects are held and others free the mixed state, ακ. In these two scores at least one ball is always free for any dwell up to two beats. The hum therefore marks the mixed state exactly. In a score where you can hold all three, you’d have to fall silent then too.

## A hole in each take

Give each score a strip of paper divided into ten half-beat columns. Give each ball a row of its own. Label the balls A, B and C in order of release within each score. Fill the three cells immediately before each ball’s release, wrapping round the end of the strip. Where two marks coincide you still sing only one note.

In both takes cover A in the fifth column, the one that begins at beat two. Keep the other twenty-nine entries on each strip visible. Suppose you know only what you see. If the hidden cell is blank, the first strip gives seven half-beats of sound. If it’s filled, you get eight. On the second strip the possibilities are eight and nine. At eight the totals meet.

[Move one gap on each strip](20261223095701_the_observability_of_juggling.html#experiment) and check whether the first take must have less sound in total. Try starting elsewhere in the cycle. Could the same sequence of sound and rest fit both takes? Finally, compare the three voices separately.

<!-- experiment -->

Before you covered the cells, the first strip had three consecutive silent columns. The second had two isolated rests four columns apart by the shorter route around the cycle. At most one of them can fit inside the long rest. Even the best alignment leaves three disagreements, two where the first strip alone is silent and one where the second alone is silent. Each cover can hide a disagreement in just one column. Wherever you put the two covers, at least one disagreement survives.

## What counts as a difference

Both takes last one cycle at the same known tempo. Each cell records a ball as held, free or unobserved. A **completion** assigns held or free to every unobserved cell. We use the scores to make the strips, then admit every completion consistent with the visible cells. Even an incomplete column settles the mixed state if you can see one held ball and one free ball.

At each dwell time we hide one of thirty cells on each strip independently, giving 900 pairs of gaps. We count the first take as shorter when its longest possible mixed duration falls strictly below the second take’s shortest. We count the rhythms as different when no pair of completions gives the same mixed sequence under any of the ten cyclic shifts. For ball histories we compare all three rows under one common shift, allowing any of the six ways of renaming the balls for the entire take.

| Dwell in beats | First shorter | Different rhythms | Different ball histories |
| --- | ---: | ---: | ---: |
| 0.5 | 0 | 860 | 892 |
| 1 | 0 | 900 | 900 |
| 1.5 | 462 | 900 | 900 |
| 2 | 840 | 840 | 900 |

At one beat of dwell the intact strips give equal totals. One note lasts three beats. The other breaks into a two-beat note and a one-beat note. A meter that only adds up the time misses a difference you can hear through every pair of gaps.

You can check the 462 by hand, as in the [radio rehearsal](20260907043545_radio_juggling/field-trial.html#check-the-missing-half-beats). At a dwell of a beat and a half, only a gap in one of the three silent columns on the first strip can raise its total from seven to eight. That rules out nine cells and leaves 21 safe places for a gap.

On the second strip seven columns contain a single hold. Hide any one of those seven holds and the column could go silent. The eighth sounding column contains two holds. Hide the free ball there and all three might be held, which would also silence the mixed track. That leaves 22 safe cells. Either loss of certainty would let the totals meet, so exactly 21 × 22 = 462 pairs preserve the strict order.

If each hand can hold only one ball and there is no other support, the third hold is impossible. The free ball in that eighth column is now safe to cover, giving 21 × 23 = 483 pairs. At two beats both counts of 840 rise to 852 under the same restriction. To turn counts of possible gaps into odds we’d need evidence about where and when reception actually fails.

## Sliding the strips by less than a beat

A recorder can start between two of the ruled lines. Let D be the time in the hand in beats, from zero to two. Allow any shift around the five-beat circle. Let S be the **least time the mixed states disagree** and P the least sum of disagreement times on the three individual lines, allowing a fixed renaming as well. Two balls disagreeing for a beat contribute two ball-beats to P.

**S = min(2D, 3 − D) beats.**<br>
**P = 2 min(D, 1) ball-beats.**

To see the first part, begin with a dwell of at most one beat. The three holds in each take have disjoint interiors. Each strip has 3D beats of sound. Slide one strip until the two sets of releases at 0, 1, 2 and 0, 2, 4 share two releases. Three would require identical circular spacings. The best overlap at a whole-beat shift is therefore 2D.

Could a fraction of a beat do better? The overlap of two equal intervals rises linearly to a peak when their ends coincide, falls linearly and stays at zero beyond reach. All peaks here lie at integer shifts. Between consecutive integers each contribution is convex, since the only bends left there are where it enters or leaves zero. Their sum has a maximum at an endpoint. This also covers intervals that cross the seam by taking copies five beats apart. Subtract the common sound twice from the two totals. The disagreement lasts 6D − 4D = 2D.

For dwell longer than a beat, follow the silence. The first score has a single rest of length 3 − D. For D below two the second has two rests of length 2 − D, with at least D beats of sound between them. The long rest can cover either short one entirely. If it overlaps both, it must also span the intervening sound, leaving at most 3 − 2D for overlap. This is less than 2 − D. Subtract twice the best overlap from the total silence on both strips and the disagreement lasts 3 − D beats. At D = 2 only the first strip has a rest, lasting one beat.

On separate lines the same argument about peaks applies for each fixed naming all the way to D = 2. At a whole-beat shift at least one pair of releases is a beat or more apart around the circle. Those two holds alone disagree for at least 2 min(D, 1). Shift the second score forward one beat. Its releases now fall at 0, 1 and 3. Match the first two exactly and the last pair is one beat apart. That attains the bound.

The mixed rhythms are furthest apart at **one beat of dwell**, half a hand cycle. The [earlier study of held counts](../demo/holding_numerology/PRECISION.md) asks a different question. To recover the whole curve of held counts from two duration measurements it takes one reading on each side of that halfway point.

Even a tally of short phrases can lose the order. [Two three-ball scores](20260819100800_grip_algebra/analysis/studies/continuation.md#time-enough-to-act) give the same tally of four-tick phrases and the same number of release pairs at every separation. Start listening at tick ten. In one score B is due five ticks later, in the other C is due in four.

## When a receiver goes quiet for good

Mute the ball that makes the last throw of 55500 and the one that makes the middle throw of 50505. The surviving releases fall at 0 and 1 in the first take, at 0 and 4 in the second. Start listening to the second at beat four. With the ball names hidden, the two duets now sound alike for as many rounds as the player repeats the pattern.

How often can that happen? For positive dwell up to two beats, each surviving line shows one release. The shorter distance around the circle between releases specifies the pair up to rotation and exchange. Muting each ball in turn gives distances of 1, 1 and 2 in increasing order for the first score and 1, 2 and 2 for the second. Two choices on the first strip match one on the second, and one matches two. Four of nine pairs are ambiguous. The remaining five are distinguishable. At zero dwell all three lines are blank.

## What to keep beside the sound

In [Vojtěch Leischner and Pavel Husa’s instrument](https://dcgi.fel.cvut.cz/publications/2023/leischner-cgit-juggling/), movement data from the balls control spatial audio and each ball has its own synthesizer. A separate voice has a second use here. When the combined note runs straight through an exchange, the individual lines can still show which ball left.

For the length of a rest, the mixed track with its uncertain intervals marked may suffice. To follow the exchange, keep all three histories on a shared clock and check which receiver belongs to which ball. Save each channel’s HOLD decision, VALID signal, clock tick and sample sequence before combining voices.

The recorder can miss a block of samples while VALID stays high. Mark both missing samples and invalid reception as unknown. Take the first good reading afterwards as a new baseline. Even if the ball changed state across the gap, the time of the change is lost.

There are other ways to work through a gap. In a [motion study of juggling](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.00807/full), Kota Yamamoto, Masahiro Shinya and Kazutoshi Kudo interpolated brief occlusions in position data and used peaks in vertical velocity to locate throws and catches. The question here is what every admissible filling of a missing contact decision would leave intact. A point on a reconstructed trajectory and the instant a hand takes the weight would need to be compared in a separate trial.

## Singing under the noise

Save the contact signal from each receiver before you decide whether the ball is held. Can a signal too faint to score on a single pass acquire a recognisable rhythm over many passes?

Imagine recording the same five beats over and over. Line up the beginnings and average the readings at each instant. A little click from the equipment comes through beautifully if it keeps the same appointment every five beats. The player could have left for lunch.

Record five separate takes. Have the player start one beat later on each while the equipment keeps its own time. Line up the performances by the player’s first throw. A sound tied to the score falls in the same place each time. A click that repeats every five beats on the equipment clock now occupies all five positions in turn. Its average repeats every beat. Subtract a copy of that average delayed by one beat and the click disappears. A disturbance that moves with the player’s hand can survive the entire procedure.

In a [second experiment](20261223095701_the_observability_of_juggling/weak-signals.html), a simulated disturbance alone could pass for 50505. Repeating the take made that mistake more convincing. The five starting positions removed the repeating part of the disturbance under the stated clock assumptions. With the recording intact, we could even tell the two scores apart from the sum of three faint signals, provided the three balls responded alike. Which ball made which sound remains a question for the separate lines.

A click can also come from the way you listen. Try the [recovery clock](../demo/holding_calculator/index.html#restart). Start ready and take away every thirty-first opportunity, beginning at tick zero. Imagine a click at each tick when the hand is ready and has to wait. With thirty ticks between catches at best, you get a click every thirty-one ticks. Set the minimum to thirty-one and you get just the first click. At thirty-two, the second click comes at tick 961.

Now take the single click and feed it back at full strength with a delay of thirty-one ticks. In the [synthetic recording](20260819100800_grip_algebra/analysis/studies/atlas/index.html#Q89) the samples match the first run exactly. Keep the line going into the delay alongside the one coming out. Only one of the two runs has a second wait. In [The Memory of Zero](20261227143940_the_memory_of_zero.html), even two hands that catch equally often can miss each other on every beat.

## A test for the next rehearsal

Start with two recorded copies of the same signal. Exchange the receiver paths and introduce a known gap. A comparison that declares different rhythms on those copies needs investigation before it can say anything about a juggler. A fixed delay common to all channels disappears when the strips slide. Different delays for a catch and a release can change the length of a note.

For the two ideal scores, mark every interval made uncertain by timing or reception. Add up the marked time across both takes. If it falls strictly below S and the surviving decisions are correct, some disagreement must remain visible at every shift. That establishes a difference without identifying either performance. Clock drift, a change of tempo or a missed grip can invalidate the comparison.

At one beat of dwell, S gives us two beats of disagreement to work with. How much will a real pair of hands leave? Record the moment when one ball comes in as the other leaves, with an independent view of both hands. The player can sustain the note across that exchange. Listen for a little intake of breath from the instrument.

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
