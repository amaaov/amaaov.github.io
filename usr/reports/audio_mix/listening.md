# Listening while sewing or knitting

A useful question for a piece is whether someone can follow the same idea
after looking down to count stitches. For this radio, "too short" means
the figure disappears before the listener can pick it up again. "Too long"
means its return starts to demand attention without adding anything the
listener enjoys. These are listening questions. The score has no measure
of a person's attention, comfort or taste.

## What the studies measured

- Sound. [Loudness comparisons](https://pubmed.ncbi.nlm.nih.gov/8819858/)
  used tones and noise lasting 5, 30 and 200 ms. The level needed for equal
  perceived loudness depended on duration and level. For [continuous pure
  tones](https://pubmed.ncbi.nlm.nih.gov/9104020/), perceived loudness could
  decline over minutes, depending on frequency and level. Neither experiment
  determines when a drum roll or a held chord becomes tiring.
- Rhythm. [McAuley's review, p. 172](https://taplab.psy.msu.edu/wp-content/uploads/2014/10/McAuley_2010.pdf#page=9)
  gives rough fast and slow limits around 0.1 and 2.5 seconds between
  sounds and describes considerable variation. These are intervals between
  onsets. A phrase can span many such intervals.
- Repetition. In [three experiments](https://pubmed.ncbi.nlm.nih.gov/14979811/),
  more incidental exposure tended to increase liking. With focused
  listening, liking rose then fell for the more realistic material.
  [Another study](https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2017.00147/full)
  found liking increased across the tested exposures at every complexity.
  Repeated hearings of excerpts give no universal count for looping a bar.
  In a [low-demand attention task](https://pubmed.ncbi.nlm.nih.gov/32748062/),
  participants reported more task focus with preferred music, without a
  significant improvement in reaction time over silence. Sewing and knitting
  were not tested.
- Still images. [Potter's group](https://news.mit.edu/2014/in-the-blink-of-an-eye-0116)
  found above-chance target detection even at 13 ms per image in rapid
  sequences. In [a museum observation](https://journals.sagepub.com/doi/10.2190/5MQM-59JH-X21R-JN5J)
  the median stop at six selected paintings was 17 seconds. Finding a
  target and choosing how long to look answer different questions.
- Moving images. [An analysis of film shots](https://pubmed.ncbi.nlm.nih.gov/32851815/)
  reports a common duration of two to three seconds for single scenes.
  In [a continuity editing study](https://onlinelibrary.wiley.com/doi/full/10.1111/j.1551-6709.2011.01202.x),
  a change of action was the strongest predictor of a perceived event
  boundary at a cut. The useful analogy here is continuity across changes.
  The radio keeps a rhythmic figure through changes of lead and allows
  quick changes inside a recurring passage. No film or image timing sets
  a musical deadline.

## Design choices

The following numbers are artistic choices. The [blend](../../../demo/sewing_patterns/blend.mjs)
maps its existing draw x in [0,1) to round(60 + 120x + 12 sin(2 pi x)) bpm.
The slope before rounding is at least 120 - 24 pi, so the curve rises
from 60 to 180 and flattens near 120. It uses no extra random draw.
A pinned tempo takes precedence over a selected style's tempo. The mood
tempos apply when blending is off. For an unnamed blend each 40 bpm of
distance from a style's preset costs one point in its hint score.
The hints describe the result and never alter the sound.

The [score](../../../demo/sewing_patterns/music.mjs) gives the first
handpan, drum and plucked bass attacks of each bar their written weight.
Subsequent strokes on the same instrument less than 150 ms apart are
progressively lighter as they get closer. Evolution scales the effect.
This leaves the event times, stored loops and compositional memory alone.

For [Collective trance](../../../demo/sewing_patterns/trance.mjs), d is
the number of distinct (player, onset) pairs in the first written bar
divided by its seconds. Simultaneous tones of one chord count once. This
includes a soloist and ignores mixer mutes. Freezing the estimate keeps the
return predictable. An explicit duration bypasses the estimate.
One eighth of the automatic draw interval spans the full 10–120 seconds.
The remainder uses 14 + 20x + 120/(3+d) seconds. A dense opening usually
gets a shorter turn, even within a texture. Rounding to the nearest allowed
whole bar can give two different targets the same length.

## Checks and limits

The [ensemble checks](ensemble.md#evidence-and-limits) translate the
[actual gain and duration expressions](../../../demo/sewing_patterns/ensemble-laws.mjs)
to real arithmetic. For nonnegative d and x in [0,1], the target stays
within 10–120 seconds. At fixed x from 0.125 through 1 it decreases
strictly with d before rounding. Gain on a nonnegative interval stays
within 0.7–1 for Evolution in [0,1], never decreases with spacing, and
equals one at zero Evolution or at least 150 ms spacing. The checks do
not predict perceived loudness or musical enjoyment.

The broadcast test counts time in every phase, including inserted
passages and pauses, across eight pieces for each seed from `listening/0`
through `listening/63`. It counts phase changes within each stream.
The slower curve and six-bar minimum at `8df4437` gave 8.7% of time at
140 bpm or above, 66.1% below 100 bpm and 3.41 changes per minute.
The balanced curve and [variable minima](ensemble.md#repetition-and-exchange)
give 16.4%, 36.6% and 4.32 changes per minute. The test keeps fast time
above 14%, slow time below half and changes above four per minute.
These are composition preferences for this sample.

Run from the checkout root.

```sh
node --test demo/sewing_patterns/tests/listening.test.mjs
node demo/sewing_patterns/tests/listening.mjs
node demo/sewing_patterns/tests/sections.mjs
ruby usr/reports/audio_mix/ensemble.rb | cmp - usr/reports/audio_mix/ensemble-results.txt
ruby usr/reports/audio_mix/ensemble_challenge.rb
ruby usr/reports/audio_mix/genres.rb | cmp - usr/reports/audio_mix/genre-results.txt
ruby usr/reports/audio_mix/reed.rb | cmp - usr/reports/audio_mix/reed-results.txt
bundle exec polyrun spec/usr/reports/{audio_mix,reed_laws}_spec.rb
(cd demo && npm run test:sewing)
(cd demo && node_modules/.bin/playwright test sewing_patterns_music.spec.js sewing_patterns_mobile.spec.js audio_mix.spec.js --workers=2)
```

For a locally installed Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`
to its executable before the browser run.

[Paired samples](listening.jsonl) cover the first blend of 512 seeds
from `listening/0` to `listening/511`. Each cue uses all players with
Drone or Techno and automatic duration. The first row precedes this
change. The second includes the slower curve and the loop duration
change. The third uses the balanced curve with the same loop rule. Tempo is
in bpm. Loop seconds exclude the solo and return. The [section sample](ensemble.md#repetition-and-exchange)
excludes inserted loops. Both measure the score before audio rendering.

For a listening check use Journey and Seeded blend with music seed
`pearl` or `bloom`. After returning attention to a stitch, listen for a
recognizable figure and the next change of player. Compare Drone and
Techno at the same pinned tempo. If a repeat feels too brief or too long,
try a fixed Loop length with that same seed. No listener trial has been
run for this change.
