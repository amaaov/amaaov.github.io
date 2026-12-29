# Sewing Radio shared stereo field

## Scope and replay

[Scalar laws](../../../demo/sewing_patterns/field-laws.mjs) are shared by the
[signal processor](../../../demo/sewing_patterns/field.mjs), the
[snapshot routine](../../../demo/sewing_patterns/stereo.mjs) and the
[proof driver](field.rb). Run these commands from the repository root.

```sh
ruby usr/reports/audio_mix/field.rb | cmp - usr/reports/audio_mix/field-results.txt
ruby usr/reports/audio_mix/field_challenge.rb
(cd demo && npm run test:sewing)
(cd demo && node_modules/.bin/playwright test sewing_space.spec.js sewing_patterns_music.spec.js audio_mix.spec.js --workers=2)
```

The [recorded checks](field-results.txt) use the arithmetic translator
from the [reed model](reed.md). For each property the solver must find
a feasible domain and exclude a counterexample over the reals.
[Negative controls](field_challenge.rb) change one coefficient at a time
and require a counterexample to the named claim. The proofs cover the
scalar operations below. The delay buffers, scheduling, sampled spectrum,
nonlinearities and floating-point computations have executable tests.
The proofs do not establish perceptual depth or preference.

## Input and space

The instrument send after voice faders passes through a 155 Hz high-pass
filter. Denote the two samples by L,R and their mean by x. The existing
send weights reduce bass input. The surrounding landscape stays independent.
The parallel return joins the musical bus before EQ, compression, soft
clipping and the musical gate. All user amounts below range from 0 to 1.

Four delay lines have lengths round(rate times T) for T equal to
37.1, 53.3, 71.9 and 89.3 ms expressed in seconds. Each delayed output y
updates a low-pass state p by p' = blend(p,y,w), with
w = 1 - exp(-2 pi 4600 / rate). Denote the four updated states by P,Q,S,Z.
Let U,V be the left and right textures. The four writes are

```text
[ .34 L + .25 U ]          [ 1  1  1  1 ] [ P ]
[ .34 R + .25 V ] + .43 * [ 1 -1  1 -1 ] [ Q ]
[ .23 R + .16 V ]          [ 1  1 -1 -1 ] [ S ]
[-.23 L - .16 U ]          [ 1 -1 -1  1 ] [ Z ]
```

For every real input vector the feedback term has squared norm 0.7396
times the squared norm of the vector. The solver checks the four signed
calls to scatter. For every w in [0,1] the square of a blend is bounded
by the same blend of squares. This gives an energy argument for unequal
line lengths. Add to the sum of squared ring contents the four squared
low-pass states weighted by (1-w)/w. With no injection, subtract the four
read samples' squares and add the four feedback writes' squares. The
blend bound gives a total change at most -0.2604 times the sum of the
four updated states' squares. This reasoning assumes exact arithmetic
and no excitation, including no grains or held spectrum. The factor
is for the scatter operation, not a per-sample decay rate for the room.

## Motion and width

The envelope target is min(1,9 max(abs(L),abs(R))). A one-pole follower
uses 12 ms for increasing levels and 480 ms for decreasing levels.
Each update blends the previous value with the target using
1 - exp(-1/(rate times time constant)). The envelope stays in [0,1]
by induction from zero. For any envelope e, breathing amount b and
modulator m in [-1,1], gain G = 1 + b (0.2 m - 0.58 e) is in [0.22,1.2].
It is nonincreasing in e with m fixed and equals one at b=0. The slow
modulator completes one sine cycle in nine seconds.

```text
side = (P-Q)/2
A = .45 tanh(2 G (P+S+U+side))
B = .45 tanh(2 G (Q-Z+V-side))
wetL = depth (A+B+spread (A-B))/2
wetR = depth (A+B+spread (B-A))/2
```

For all real A,B the spread operation preserves their sum and multiplies
their difference by spread. For A,B in [-0.45,0.45], each wet channel
remains in that interval at all valid depth and spread settings.
These statements apply at the return, before downstream processing.
The direct instrument positions and the other effects retain their
own stereo information when spread is zero.

## Textures

- Two staggered 180 ms grains read the last 1.5 seconds of x. The window
  is sin(pi u) squared at normalized age u. Pan moves from a seeded
  position to its mirror. The lag in samples is l rate + s u n, with
  l in [0.23,1.05], s in [-0.49,0.51] and n the rounded grain length.
  At rates of at least 8 kHz, the solver checks both interpolation
  neighbours stay inside the buffer. Grain starts are half a window apart.
- Four resonators rotate a two-coordinate state at 1, 1.5, 2 and 3 times
  the tonic raised one octave. Multiply the rotated pair by
  r = exp(-1/(0.37 rate)) and add (1-r)x to the first coordinate.
  With zero drive and a unit rotation, squared norm contracts by r squared.
  A change in tuning preserves this identity. Drum strokes excite the
  same bank as the pitched voices.
- Tape reads a 48 ms delay varied by sine waves at 0.19 and 4.7 Hz with
  excursions of 1.8 and 0.12 ms. A soft saturator and a 2.4 kHz low-pass
  filter round the delayed signal.
- Pitch drift reads opposite phases of a 0.19 Hz sine. The two travel
  times sum to 44 ms and each stays within 18 to 26 ms. The copies
  separate and meet as their read speeds vary. Written pitches stay fixed.
- Radio haze adds seeded noise scaled by the envelope to x, subtracts a
  smoother copy of a moving low-pass signal and fades the difference
  with a squared unipolar sine. With silence from startup, its output is zero.
- Hold samples the instrument send with a 4096-point analyser. Pick at
  most twelve local maxima above or at -72 dB between 90 and 6200 Hz.
  Estimate sub-bin frequency from three log magnitudes. Convert each
  magnitude d to a weight 2 times 10 raised to d/20. Given nonnegative
  sum s, multiply weights by 0.12/max(s,0.12). The solver checks the
  denominator and total min(s,0.12). This bounds the sum of sinusoid
  amplitudes for one snapshot. The synthesis keeps the selected
  frequencies and proportions. It discards phase, noise and weaker bins.
  Release fades the bank. A jump rebuilds the field with empty memory.

## Listening and measured output

[Processor tests](../../../demo/sewing_patterns/tests/field.test.mjs)
check mono summation, decay, block boundaries, silence, repeatability,
texture contributions and peak selection. [Browser tests](../../../demo/tests/sewing_space.spec.js)
exercise real audio nodes, hold and release, unavailable processing, pause
and jumps. The comparison renders eight bars of seed `pulse` at 98 bpm,
Wistful, with nature muted. The controls use the live defaults. The same
score events, output gain and final fade apply to both renders.

The comparison writes `original.wav`, `room.wav` and `stereo.json` in
`tmp/sewing-research/`. Width is RMS(L-R) divided by RMS(L+R). Centre
is RMS((L+R)/2). Peak is the largest absolute channel sample. A passing
comparison requires greater width, a centre ratio between 0.8 and 1.2
and a processed peak below 0.95 for this fixture. Those are regression
criteria for one score. Human listening is needed to judge cohesion,
fatigue, motion and spatial impression on different playback systems.
