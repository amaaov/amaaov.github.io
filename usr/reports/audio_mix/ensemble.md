# Sewing Radio ensemble model

## Evidence and limits

The design hypotheses are that a recent phrase can remain audible in a
reply, that varying contact changes attacks without moving the written
pitch and that selective attenuation helps expose a solo. The tests
measure events and audio. Listening is still needed to judge recognizability,
naturalness and whether attenuation improves a particular performance.

Run from the checkout root with Ruby, Z3 on PATH and the demo test environment.

```sh
ruby usr/reports/audio_mix/ensemble.rb | cmp - usr/reports/audio_mix/ensemble-results.txt
ruby usr/reports/audio_mix/ensemble_challenge.rb
ruby usr/reports/audio_mix/reed.rb | cmp - usr/reports/audio_mix/reed-results.txt
bundle exec polyrun spec/usr/reports/{audio_mix,reed_laws}_spec.rb
(cd demo && npm run test:sewing)
(cd demo && node_modules/.bin/playwright test sewing_patterns_music.spec.js audio_mix.spec.js --workers=1)
```

[ensemble.rb](ensemble.rb) translates the actual [scalar expressions](../../../demo/sewing_patterns/ensemble-laws.mjs)
using the [reed model's arithmetic subset](reed.md). Every theorem checks
domain satisfiability and then excludes a counterexample over the reals.
The [freeze](ensemble-results.txt) includes the source expressions.
[Negative controls](ensemble_challenge.rb) alter thirteen expressions in memory.
They must each produce a counterexample to the specified claim.

The solver covers local inequalities and identities. The derivations below
also use ordinary arithmetic, the ranges of sine and cosine, positive
exponentials, finite summation and the floor operation. It does not execute
the loops, verify floating-point rounding or prove the behavior of Web Audio.
[Score tests](../../../demo/sewing_patterns/tests/evolution.test.mjs)
exercise the application and its state transitions.
[Browser tests](../../../demo/tests/sewing_patterns_music.spec.js) render
audio and exercise the controls. All normalized parameters below are in
[0,1]. L(x,y,t) = (1-t)x + ty and U clamps to that interval.

## Musical memory and form

In a regular bar of B positive beats with N events, let I be mean level
times touch averaged over events, P the set of (voice,onset) pairs and A
the set of distinct onset times. Empty means and empty overlap are zero.
Let d denote shortest pitch-class distance in semitones, b the root and k
the tonic. The [conductor](../../../demo/sewing_patterns/conductor.mjs) uses

```
density      = U(N / (8B))
energy       = U(I + 0.4 density)
change       = d(b,previousRoot) / 6, initially zero
tension      = (d(b,k)/6 + change + I) / 3
repetition   = |P intersect previousP| / |P|
novelty      = (1 - repetition + change) / 2
space        = 1 - U(|A| / (4B))
coordination = 1 - |A| / N, or zero when N = 0.
```

Each coordinate starts at 0.5. For target y, x' = (3x+y)/4 remains in
[0,1], moves by at most 0.25 and contracts the distance to y by 0.75.
The solver checks this step. Induction extends the bound to all bars.
A trance insertion holds this state. Weather has a separate time base.

The section activity estimate uses the same recurrence on energy.
For pressure p = 0.5 energy + 0.3 tension + 0.2 (1-density), choose the
remaining section minimizing |activity - (1-p)| + 0.08 i (1-Evolution)
at queue index i. Its duration changes by the nearest integer to
2 Evolution (novelty + space - repetition - coordination), with a two-bar
minimum for adjusted sections. Theme keeps eight bars. Each completed
regular section consumes one finite queue entry. The automatic interlude
is limited to one per piece. With no repeated manual cues the queue empties.
This argument concerns advancement of the score, independent of user mutes.

An unpinned lead saves its first-to-last interval limited to seven semitones
in either direction and the final touch. Outside Theme and the generated exchange, an eligible handpan
or clarinet replies on the nearest in-register chord tone to its own note
plus that interval. Eligibility requires the other instrument's call and
touch at most 0.25 + 0.75 Evolution. The reply blends toward the saved touch.

## Repetition and exchange

The old form could leave Drift after one bar and change the lead on every
Free play bar. A longer section alone can still sound fragmented if no
figure returns. The new form keeps some short bridges and repeats a whole
sequence of rapid changes in the default blend.

- [Margulis](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2013.00167/full)
  reports that listeners identified progressively larger repeated units
  over successive hearings. That experiment does not establish a minimum
  duration in seconds for a section during one hearing.
- [Trading fours](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0088665)
  documents jazz players exchanging four-measure phrases. Here a shared
  pitch links successive turns. The players also share a call, briefly
  diverge and return to the tonic.
- [Beat perception in polyrhythms](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0252174)
  tested competing pulses including 3 against 4 and 3 against 5. Listeners
  can follow different pulses. The atmosphere gives a separate meter cue.
- [Witek and colleagues](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0094446)
  found the strongest ratings for movement and pleasure at intermediate
  syncopation in their drum patterns. Syncopation, meter and phrase duration
  are different variables. The particular ratios, lengths and order here
  are compositional choices.

At the start of an evolving section, the score sets a minimum for the
adjusted count. In a blend, Drift gets two bars, Solo and Together four.
At Repetition of 80% or higher the minimum rises to six for all three.
At four quarter notes per bar through 180 bpm, these minima give at least
8/3, 16/3 and 8 seconds respectively. The solver checks each duration.
The bounds exclude short Drift bridges, manual meters, inserted passages
and pauses. With blending off the minimum is three bars. The bridge
exception uses one of eight seed hash residues. Pinning a different
tempo leaves the bar counts alone.

### Meter and independent clocks

The [exchange](../../../demo/sewing_patterns/conversation.mjs) uses a
separate random stream per music seed and piece. Generate the cycle once
and reuse it. The length, leader, number of solo turns, split position,
melody walks, meter, pulse counts and accents all use this stream. Pausing
for an interlude consumes none of it. A tuning change ends the cycle so
the previous scale cannot supply a reply.

Bar n/d lasts B = 4n/d quarter notes. The pad counts n. The denominator
ranges from 3 to 8. Choose n to keep B between 8/7 and 5.5. An alternate
draw favours odd eighth-note meters. To maintain the duration budget, let
s be the beats already scheduled and r the bars left after this one.
Require B >= 13.5 - s - 5r. At entry the five or more bars can cover 13.5
beats. The solver checks the induction step. If a candidate is too short,
choose an odd eighth count whose duration meets the bound. The first
eligible duration is max(1, ceil(minimum - 0.5)) + 0.5. Even the largest
required minimum of five beats fits. A full pass covers at least 13.5 beats,
so two passes at 60 to 180 bpm or one at 58 to 84 bpm last at least nine
seconds. These bounds assume uninterrupted playback of the generated
meter. A named rhythm replaces the accompaniment grid. A captured Loop
or Cycle fixes the bar length. The other automatic parts keep their
exchange. The [reed clock](genres.md#h4-the-transformations-respect-the-score-and-control-domains)
uses the resulting duration, including bars when the reed rests.

The bass and drum independently retain an offset to the next attack in
hundredths of a pulse. With k attacks, starting offset p and ending offset q,
the rate is (100k + p - q)/100 pulses per bar. For example, four attacks
with p = 0 and q = 35 advance 3.65 pulses. The next bar starts 0.35 of
its new pulse interval before its first attack. The score uses integer
ticks until conversion to beats. Both offsets are zero at cycle boundaries.

For 2 <= k <= 7 and 0 <= p,q <= 75 the solver proves that the tick span
R = 100k + p - q is positive and each tick 100i + p for 0 <= i <= k - 1
lies in [0,R). The next attack would be q ticks beyond the boundary.
Mapping t to tB/R preserves order and the start and end fractions of the
pulse. Two ticks i and j for spans R and S coincide exactly when iS = jR.

[Score tests](../../../demo/sewing_patterns/tests/conversation.test.mjs)
exhaust the four-degree contours of each tuning at one tonic with one
seed per contour. [Procedural tests](../../../demo/sewing_patterns/tests/procedural.test.mjs)
check phase continuity and closure in emitted notes, diversity across seeds,
the requested odd meters and exact pulse ratios. These samples do not
exhaust the possible seeds or guarantee a particular listener response.

### Other fixed choices

- [Score](../../../demo/sewing_patterns/music.mjs) now computes a Drift
  pair by skipping the lead in the support draw. A Dub melody draws one
  of three sixteenth-note positions per beat. Both use a single draw each
  to avoid shifting the other arrangement decisions.
- Mood cadence lists and the three PLR transformation strings still limit
  harmonic routes. A future generator could choose common-tone moves
  subject to a target ending. Auto progression already scores candidates.
- The eight-bar Theme and its four-bar lead transfer keep the four chart
  bands recognizable. Variable phrase lengths here would need a rule for
  mapping each chart band to a note and preserving edits to other bands.
- [Collective textures](../../../demo/sewing_patterns/trance.mjs) use
  fixed subdivisions for Techno and Sparse. Automatic textures could vary
  those patterns once per passage. Named textures and the named
  [rhythms](../../../demo/sewing_patterns/rhythms.mjs) have explicit
  playback contracts. Their selected accents remain stable.

Run `node demo/sewing_patterns/tests/sections.mjs` to sample the first
piece for seeds `section/0` through `section/63` with automatic blends,
silence disabled and inserted loops disabled. [Samples](sections.jsonl)
cover the original score at `00833c0`, the fixed five-bar exchange,
the procedural exchange, the slower tempo curve and the
[balanced curve](listening.md) with variable section minima, in that order.
Median is in seconds. A return
counts a section once if a nonempty pattern of bass and drum onsets recurs
within it, ignoring pitches and accents. Longer sections offer more chances
to match. Neither measure estimates listener preference.

## Harmony and time

The automatic route starts on the tonic. Each candidate degree supplies
a chord. Define m as mean nearest pitch-class distance to the prior chord
divided by six, c as its common fraction, r as the previous-root indicator
plus 0.25 times the two-back indicator. Let t be the candidate's normalized
tonic distance minus L(character,(1-tension+novelty+repetition)/3,Evolution).
The cost m² + 2t² + r + 1 - c lies in [0,5.25] and strictly decreases with
c at fixed m,t,r. A finite search selects the lowest cost, breaking ties by
degree order. This estimates voice motion without assigning individual parts.

A generated pulse uses n = 3 + round(4 space), rotation k in [0,n) and
slot floor((16i+k)/n) for i = 0,...,n-1. Consecutive slots differ by more
than one and the final slot is below 16. The solver uses i <= n-2 for the
first of a pair. In blended free phrases a convex shift of a beat offset
in [0,0.5] toward 0.75 space stays in [0,0.75] before swing.
Automatic trance warps t to t + a t (1-t/B), |a| <= 0.32. The coefficient
uses a sine envelope over the loop and the seeded motif. The endpoints
are fixed and each time difference scales by a factor in [0.68,1.32].
A named texture keeps its own grid.

## Materials, weather and room

[Modes](../../../demo/sewing_patterns/materials.mjs) use indices n = 1,...,6
below 0.45 times the sample rate. Let X, D, S, H be normalized position,
damping, stiffness and brightness. Squared string ratio relative to n times
the fundamental is (1+b n²)/(1+b), b = 0.002 S. The solver checks the
dispersion identity, fixed fundamental and increasing stretch for n > 1.
Steel uses ratio n (1+0.004 S (n²-1)), membrane uses
1+(n-1)(0.5+0.18 S+0.07n) relative to their base frequencies.

For contact width w and touch u, project sin(pi t)^(1+3u) onto
cos(2 pi f w (t-0.5)) at twelve equal midpoint samples on [0,1].
The magnitude divided by total force is at most one by the checked
one-step weighted-sum bound. Multiply by |sin(pi n (0.05+0.44 X))|
and divide by n^(0.8-0.5 H). Exchange adjacent steel squared weights x,y
using L(x,y,k), L(y,x,k) with k = 0.12 S (1-D). This preserves their sum
at excitation. Divide amplitudes by max(1,sum) before rendering. Decay
rates are positive multiples of 1+5D+n²(0.012+0.15D). This is an attack
model with independent exponential tails. It does not solve a vibrating
surface over time. The atmosphere spectrum blends toward
exp(-0.09 D (n-1)) / n^(0.6+1.5(1-H)+0.8D).

The shared weather value is 0.5+0.3 sin(phase+0.13t)+0.2 sin(0.63 phase+0.037t)
for seeded phase and elapsed seconds. The score samples it at bar starts,
the soundscape every 24 samples in each overlapping buffer. The
[performance controls](../../../demo/sewing_patterns/performance.mjs) blend
from 0.5 toward means of state coordinates, weather and cyclic motion.
The first wall delay 0.009+0.039 spaceSize+0.008 distance stays below the
60 ms delay capacity. The second uses 0.005+0.027 spaceSize+0.006 distance.
These normalized distances are artistic parameters.

## Spectral competition

For each event distribute level² / n^(2.6-touch) at the first six partials
between adjacent half-octave bins. Drums use reference pitches 41 and 56.
Normalize each nonzero vector to Euclidean length one. Zero stays zero.
For nonnegative components the checked inequality 0 <= 2xy <= x²+y²
sums to give 0 <= dot(a,b) <= 1. For a supporting note of duration L > 0
and a lead overlapping it by O beats the cut is

```
6 Listening U(dot(a,b)) U(leadLevel O / L) dB.
```

Use the strongest competing lead and the bin with the largest shared
product. The cut is bounded by 6 dB and vanishes at zero overlap, zero
similarity or zero Listening. This is a per-note estimate in the current
bar. It excludes later mixer changes, tails from earlier bars and acoustic
feedback. It does not guarantee a perceived loudness or audibility threshold.
