# Sewing Radio reed model

The [score](../../../demo/sewing_patterns/reed-score.mjs) supplies five
continuous coordinates, a depth and an optional frequency ratio. The
[renderer](../../../demo/sewing_patterns/reed-colour.mjs) drives two resonators
with these values. The named clarinet techniques still control articulation
in the [original bore](../../../demo/sewing_patterns/clarinet.mjs).
There is no instrument classifier. Constants below are design choices for
this synthesizer. No dimensions or coefficients were fitted to recordings.

## Scope and reproduction

Run from the checkout root with Ruby, Z3 on PATH, Node and the demo's browser
test environment. The solver command includes the production formulas in its
output. Reproduce the [frozen run](reed-results.txt) with the second command.

```sh
ruby usr/reports/audio_mix/reed.rb
ruby usr/reports/audio_mix/reed.rb | cmp - usr/reports/audio_mix/reed-results.txt
bundle exec polyrun spec/usr/reports/{audio_mix,reed_laws}_spec.rb
(cd demo && npm run test:sewing)
(cd demo && node_modules/.bin/playwright test sewing_patterns_music.spec.js audio_mix.spec.js --workers=1)
```

[reed_laws.rb](reed_laws.rb) translates the arithmetic subset in
[reed-laws.mjs](../../../demo/sewing_patterns/reed-laws.mjs) into real
expressions. It accepts scalar arguments, decimal constants, parentheses,
arithmetic, comparisons and ternaries. The parser rejects unsupported
expressions. The proof trusts that translation, the solver and the stated
input domains. Each theorem in [reed.rb](reed.rb) requires a satisfiable
domain and an unsatisfiable conjunction of that domain with the negated
claim. The witness instead requires a satisfiable example. A missing
answer, error, timeout or unknown result fails the check.

Every inequality below concerns all real values in the stated domains.
The verified portion covers scalar equations and the resonator step.
Event routing, JavaScript calls, envelopes, transcendental functions,
rounding, interpolation of stored Float32 samples and browser output have
executable checks. The proof assumes the usual ranges of sine, cosine and
hyperbolic tangent. It does not establish a bound on the driven feedback
loop over arbitrary time, or prove that a listener will hear a particular
instrument.

## Score hypotheses

Let U(x) clamp to [0,1], L(x,y,t) = (1-t)x + ty and
C(x) = x² / (x² + (1-x)²). All controls are normalized except durations,
counts, frequency and harmonic ratio. For a note lasting s seconds, s > 0,
let l = 0.3 / (0.3 + s). Then l decreases with s. C preserves order and
both endpoints. The design hypothesis is that C makes contrasting phrases
more audible while retaining continuous intermediate positions.

Use touch t, attack a, swing w, sustain u, repetition p, breaks b,
brightness k = U(cutoff / 9600), room r = (space + ambience) / 2 and
effective wind z = wind layer times nature volume. Missing attack and
ambience use touch and space. Missing rhythm coordinates are zero.
The automatic coordinates are

```
edge    = C((a + 2w + k + t) / 5)
spread  = C((2u + 1 - l + p) / 4)
air     = C((r + b)(1 - 0.7z) / 2)
impact  = C((2l + a + 1 - u) / 4) * clearance
damping = C((2a + b + 1 - p) / 4)
```

Clearance is the minimum absolute distance to a drum onset in this bar
divided by 0.11 seconds, capped at one, or one without drums. With depth
limit d, Experiment e, spatial setting R and n other events sounding at
the onset or starting within 0.12 beats after it, use

```
D = d e (0.5 + 0.5t) / (1 + 0.3R + 0.2z + 0.12n).
```

The solver checks the five biases in [0,1], 0 <= D <= d e, and that D
cannot increase when R, z or n increase at fixed d, e, t. Raising wind
cannot raise air for fixed r and b. These inequalities concern coefficients.
Perceived loudness also depends on the note and the ensemble.

The automatic candidate is the latest clarinet onset, breaking ties by
the greatest array index. It must be a solo in Solo, Drift, Improvisation
or Free play with automatic entry and technique, no extended articulation,
positive d and e, touch at least 0.64 - 0.42e and no automatic intervention
in the preceding bar. For s < 0.3 it also requires full clearance. Exactly
one index is sent on success. The next bar clears the one-bar exclusion.
A finite pin on a coordinate or focus applies the shape to all clarinet
notes in the bar with D = d and clearance one. The other coordinates use
the same final onset. Depth alone sets a ceiling. D = 0 preserves the
unprocessed signal. These selection rules are tested in
[reed-score.test.mjs](../../../demo/sewing_patterns/tests/reed-score.test.mjs)
and the [browser suite](../../../demo/tests/sewing_patterns_music.spec.js).

## Pressure, modes and output

For pressure difference P, nonnegative opening o and aperture A = 0.42o,
the nonnegative root v = (sqrt(A² + 4|P|) - A)/2 solves v² + Av = |P|.
Consequently |flow| = Av <= |P| with flow having the sign of P.
The next opening is L(o,max(0,1-P+flow),0.43), hence remains nonnegative
from o = 1. For a round-trip lag q clamped below at two samples, the
integer j = ceil(q) satisfies q <= j < q+1. Both delay taps precede the
current sample and 0 <= j-q < 1. The proof checks these implications.

In each resonator let F be the current force, x and y the two stored
states, b = tan(pi min(f / 48000, 0.42)) > 0 and r = 1/Q > 0.
The implicit midpoint equations and explicit update are

```
v = (x + b(F-y)) / (1 + b(b+r)) = x + b(F-p-rv)
p = y + bv
x' = 2v - x,  y' = 2p - y
E' - E = x'² + y'² - x² - y² = 4bv(F-rv).
```

The denominator is positive. For F = 0 the energy cannot increase, even
if the frequency changes between samples. A separate satisfiable witness
shows that forced energy can grow. The returned band signal is rv.

For bounded drive the solver also checks a finite-horizon estimate. With
0 < b <= m, r >= h > 0 and |F| <= k, completing the square gives

```
r (E' - E) = b F² - b (F - 2rv)² <= b F²
E' - E <= m k² / h.
```

Summing the step inequality gives E(n) <= E(0) + n m k² / h after n
samples. Since v = (x + x') / 2, the same upper bound on the two endpoint
energies bounds v². The solver checks the local inequalities. The sum is
a mathematical consequence. This bound grows with duration and assumes
a bound on the input to each mode. It is not a uniform stability result.

Body Q is 5 + 7 air. Bell Q is 5 + 7 impact (1 - damping). A pinned
ratio h lies in [2,12]. Otherwise h = 5 + 6 touch impact and the moving
ratio is 2 + (h-2)U(m), between 2 and h. Every 32 samples the motion m
uses m = L(1,decay,impact) + air (0.24 sin(13t) + wander - 0.34).
Here wander = L(previousWander, N, 0.001), initialized at zero. Time,
decay and N follow the excitation equations below.

## Excitation and listening hypotheses

Write E, S, A, I, D for edge, spread, air, impact and damping in this
section only. Let B be the breath envelope, X the dry sample divided by
the nonzero level, N the contact noise, T the touch, t time in seconds
and p the fundamental phase. Clicks use N = tanh(12X) because the
mouthpiece closes. The remaining techniques scale the contact signal.
The following equations describe the forces in the sample loop.

```
slot(p) = tanh(5 max(0,(T + 0.5 + 0.4X) sin(p) - 0.17))
slots   = slot(p) + 0.78 slot(p + 2 pi (1.9 + 2T) S t)
closure = tanh((9 + 7T)X - 0.8) + 0.664
flow    = L(0.108 E closure, 0.12 B slots, S)
rush    = N L(0.7 + 0.32 sin(11t + T), exp(-t(7 + 7T)), D)
decay   = exp(-t(1.6 + T + 15D))
pulse   = decay U(t / 0.003) / (1 + (16 + 28T)(1 - cos(p)))
tap     = (0.75 + N) exp(-630t) U(t / 0.0003)
F       = L(L(flow, 0.33 rush, A), L(0.19 pulse, 0.15 tap, D), I)
drive   = B tanh(1.13 previousJet + 1.6 X + 0.1 N) (1-S)(1-E)
jet     = body(L(L(drive, 1.1(1-D) rush, A), 1.6 D tap, I))
sound   = (1-A(1-D)(1-I)) F + (0.65+A+I(3.8+D)) bell(F+0.055 jet)
          + L(0.128, 1, A+I-AI) jet
```

The gap factor lies in [1/89,1]. Direct radiation and the jet interpolation
weight lie in [0,1]. The bell multiplier lies in [0.65,6.45]. Subtract the
running mean L(previousMean,sound,0.004). For residual magnitude x below
0.26 retain x. Otherwise use 0.26 + 0.12 tanh((x-0.26)/0.12). Restore
the sign and apply the level and final 960-sample fade. The processed
magnitude before those factors is at most 0.38. The final depth blend lies
between its endpoints. A bound of 0.38 for that blend requires both a
dry magnitude at most 0.38 and level and fade in [0,1].

[clarinet.test.mjs](../../../demo/sewing_patterns/tests/clarinet.test.mjs)
tests the hypotheses that increasing asymmetry produces even harmonics,
slot separation gives beating, the jet sustains the fundamental, turbulence
produces a rush, damping shortens the burst, impact gives a plucked decay
and moving focus redistributes partial energy. It checks all 32 binary
corners, intermediate perturbations, endpoint recovery and articulation
coverage. These sampled checks support acoustic distinctions in the model.
Instrument resemblance and stylistic fit remain listening judgments.
