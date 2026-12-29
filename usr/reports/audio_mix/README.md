# What the mixing checks establish

The section numbers refer to the supplied Finnish mixing guide. The numerical
edition is frozen in [tables.json](./tables.json).
[The model](./theorems.rb) uses exact real arithmetic.
[The table checker](./tables.rb) uses rational numbers.

## Sewing radio data

See [credits and licences](../../../demo/sewing_patterns/genre-credits.html)
before redistributing the statistics. The [play-count and arrangement study](genres.md)
and [noncommercial tag study](signals.md) have separate sources and terms.

## Replay

Run from the repository root with Ruby and Z3 on the executable search path.

```sh
ruby usr/reports/audio_mix/check.rb
ruby usr/reports/audio_mix/check.rb | cmp - usr/reports/audio_mix/results.txt
bundle exec polyrun spec/usr/reports/audio_mix_spec.rb
(cd demo && node_modules/.bin/playwright test audio_mix.spec.js)
```

With a local copy of the supplied text, pass its filename as the last argument
to `check.rb` to compare the extraction. For byte comparison, run
`ruby usr/reports/audio_mix/tables.rb guide.txt | cmp - usr/reports/audio_mix/tables.json`.
Extraction includes the registered tables and sidechain list. It omits the
surrounding prose, links and qualitative columns of the two band partitions.

Each theorem first checks that its premises D admit an assignment. The next
query requires D and the negation of the conclusion C to be unsatisfiable.
This proves D implies C for all assignments in the stated model, conditional
on the encoding and the solver. Each witness instead requires a concrete
satisfying assignment. A timeout, unknown, unexpected result or solver error
fails the run. [Recorded results](./results.txt)
contain the outcomes in query order. These are solver checks without a
separate proof certificate. No browser code is translated into the solver.

## Sections 1, 2 and 3. Overlap and audibility

For two nonempty frequency intervals [a,b) and [c,d), positive-width
intersection is equivalent to a < d and c < b. This convention assigns each
boundary once, with the final upper endpoint included for chart display.
The two tabulated partitions cover 20 Hz through 20 kHz without gaps.
Instrument ranges can overlap. Their numerical endpoints are checked for
order and chart bounds. The pad has no fixed frequency assignment.

For one time window and one frequency band, let S > 0 be target power, M >= 0
the power of an interfering source and N > 0 the remaining background.
Assume powers add and the target and background stay fixed. For amplitude
gain 0 <= g <= 1 on that source alone, the contrast proxy changes from
`S/(N+M)` to `S/(N+g^2 M)`. It increases strictly exactly when M > 0 and
g < 1. This is a level ratio. It supplies no hearing threshold.

Two counterexamples explain the scope. Interfering samples +1 and -1 cancel.
Halving the latter increases their summed power from zero to 1/4. Applying
gain 1/2 to both target and masker with S=M=N=1 reduces contrast from 1/2 to
1/5 when the background stays fixed. Overlap alone cannot justify a cut.

## Sections 4, 5 and 7. Filtering and selective gain

For a normalized nonnegative frequency power u, the idealized low-pass and
high-pass power responses 1/(1+u) and u/(1+u) are monotone in opposite
directions and sum to one. This model assumes complementary power responses.
Phase and the amplitude of the recombined waveform are separate questions.

For linear amplitude gain 0 < g < 1 the shelf power model is
`(g^2 + g u)/(1 + g u)` for normalized fourth power u >= 0. It rises from
g^2 toward unity. The bell model `(u+g)/(u+1/g)` uses squared normalized
detuning u >= 0. Its minimum g^2 occurs exactly at zero detuning. These
are idealized responses. Browser coefficients require separate validation.
With the amplitude convention `g = 10^(dB/20)`, the -4 and -5 dB cuts satisfy
`10 g^5 = 1` and `10 g^4 = 1` respectively. The solver bounds the positive roots.

At a single frequency, adding d dB to one source and subtracting d from the
other increases their signed level difference by 2d. The kick-minus-bass
changes are +4 dB at 60 Hz and -4 dB at 100 Hz. The 300 Hz row is evaluated
with its optional cut enabled. A dynamic cut of 0 to 3 dB on the competing
source increases that same contrast by the amount cut. The model assumes
independent gains at the measured frequency. Changing a broadband detector
alone does not implement this selective gain.

## Sections 6 and 9. Time, compression and harmonics

For positive rate f and fixed k > 0 the relation f T = k defines a unique
positive duration, decreasing with rate. The period uses k = 1000 for Hz and
milliseconds. Quarter notes use 60000 for quarter-note BPM. Eighth and
sixteenth notes divide the exact quarter duration by 2 and 4 before rounding.
All seven period examples agree exactly. Six of fifteen tempo cells require
rounding to nearest milliseconds, with halves up. The six harmonic frequencies
equal n times 50 Hz for n from 1 through 6. Perception of missing fundamentals
remains empirical.

The static hard-knee compressor maps level x in dB to x below threshold t and
to t + (x-t)/r above it, r >= 1. Reduction is strictly positive exactly for
x > t and r > 1. At 3:1, 2 to 4 dB reduction requires 3 to 6 dB excess in
this model. Slopes, ratios, attack, release and reduction ranges are checked
for valid units and ordered positive endpoints. Automatic release has no
assigned duration. The examples cannot determine optimal settings for a signal.

## Sections 8, 10, 11 and 12. Space and listening

With nonnegative panning coefficients l and r satisfying l^2+r^2=1, a mono
source x retains total channel power x^2. The unnormalized sum has power in
[x^2, 2x^2]. Independent stereo inputs +1 and -1 instead vanish when summed.
No preference ranking follows. Study summaries, perceived depth, fatigue,
word recognition and artistic judgments require separate evidence. For an
audibility claim, compare level-matched versions on the same passages, vary
presentation order, and score recognition separately from listener preference.

## Links to the four implementations

[Browser checks](../../../demo/tests/audio_mix.spec.js) use mono 24 kHz offline
renders. The comparisons below concern particular signals and windows.

- [Sewing](../../../demo/sewing_patterns/mix.mjs) uses a -4 dB shelf at 220 Hz.
  Matched inputs check the pad-to-bass RMS ratio at 80 and 800 Hz with effects
  muted. They do not measure the entire response or the room return.
- [Grip](../../../demo/grip_game/audio.mjs) uses an attack target of 0.71 and a
  return target of 1. Starting at 1, any step y=t+a(x-t), 0 <= a <= 1,
  preserves [0.71,1] and moves toward its target. Induction covers any finite
  sequence of these steps. The test subtracts a separate cue render before
  the master compressor and measures one catch. It checks recovery within
  0.05 of unity. It does not prove a global bound after compression.
- [Holding](../../../pages/20260819100800_grip_algebra/court_sound_engine.js)
  puts a shelf in each feedback loop. With fixed frequency, feedback f in
  [0,0.98] and return magnitude h in [0,1], each isolated positive amplitude
  falls by a factor at most 0.98 per pass. Unity feedback and unity return
  give no decay. The browser checks the second-to-first RMS ratio at 46 Hz
  and feedback 0.8. Modulated delay, tape and nonlinear stages are outside
  the recurrence.
- [Morse solo](../../../demo/morse/js/synth/effects.js) and
  [ensemble](../../../demo/morse/js/synth/ensemble-bus.js) use a -5 dB bell.
  For an isolated steady tone at its center, the first echo has amplitude
  m g for delay mix m and unit input. Solo dry amplitude is 1-m. The echo
  is quieter exactly when m < 1/(1+g). The boundary lies strictly between
  0.64 and 0.65. A 700 Hz dot at 20 WPM with 180 ms delay, zero drive and
  zero feedback reproduces the reversal in the WAV renderer. Ensemble dry
  amplitude is 1-0.4m, greater than m g for all m in [0,0.95] before the
  shared effects. This statement excludes overlapping echoes and detuned
  partials. The separate one-dit gap check covers one message and preset.

[The Sewing Radio reed model](reed.md) has a separate set of production
equations, solver queries, counterexamples and audio checks.

[The Sewing Radio ensemble](ensemble.md) covers musical memory, automatic
harmony, material response, timing and spectral overlap.
