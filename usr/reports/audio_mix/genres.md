# Sewing Radio arrangement and play-count study

The radio measures the differences between its own arrangements and ranks
plays for genres represented in an archive. The [tag study](signals.md)
uses a separate, noncommercial dataset. Keep the [data credits and
licences](../../../demo/sewing_patterns/genre-credits.html) with the radio.

## Provenance and rights review, 2026-12-29

- Current play counts come from Michaël Defferrard, Kirell Benzi, Pierre
  Vandergheynst and Xavier Bresson, [FMA: A Dataset for Music Analysis](https://github.com/mdeff/fma#acknowledgments-and-licenses).
  The release explicitly distinguishes MIT code, CC BY 4.0 metadata and
  recordings with their own terms. We used the metadata only. The derived
  [genre medians](archive-counts.tsv) and [play ranks](../../../demo/sewing_patterns/genre-data.mjs)
  use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the
  credit, source, changes and licence link. The data are provided as is,
  subject to the source licence's warranty disclaimer.

## H1. Recorded plays can be ranked without assigning missing values

[Extraction](archive_counts.rb) reads direct track genre assignments and
track listens. It discards other fields. Match spelling without case,
spaces or hyphens, normalise the ampersand in Drum & Bass and the accent
in Musique concrète. Retain one observation per track per matching style.
Compute each median, averaging the middle two counts when necessary.
Seventeen playable labels have observations. A genre with no observations
stays unavailable even when its name occurs in the genre dictionary.

[Ranking](measurements.rb) assigns 100 times the proportion of other
matched medians below the given one, with half credit for ties. Round to
the nearest integer, halves up. Musique concrète ranks zero even though
its median is positive. These cumulative plays depend on the catalogue,
track age and curation. They cannot establish audience size today.

## H2. Distinct arrangements can be identified without external audio

[Julia](atlas.jl) starts with the 21 radio controls. Tempo maps linearly
from 60–180 bpm to [0,1]. An unspecified original control uses its midpoint,
and an unspecified extension uses zero. Quantize to thousandths. Each
[atlas row](atlas.tsv) records its nearest other arrangement, squared
Euclidean distance and the fifth-neighbour value for comparison.
The menu displays the square root of the nearest value divided by 1,000.
Harsh noise and Musique concrète tie for largest nearest gap. Free
improvisation leads at the fifth neighbour. See the [cross-check](atlas-results.txt).
These starting points measure control differences. They do not predict
perceptual distance or the acoustic features of a genre's recordings.

For five exploratory groups choose the point nearest the rounded mean
then add the farthest uncovered point at each step. Assign to the nearest
centre and recompute rounded means until stationary. Empty groups or
failure to converge within 200 updates fail the run. The member nearest
each final mean supplies the anchor. Ties follow input order. Ruby checks
the group means, anchors and all nearest and fifth-neighbour distances.
These groups are separate from the hand-authored style families.

## H3. A style changes the performance even with tempo fixed

[Score checks](../../../demo/sewing_patterns/tests/palette.test.mjs) compare
every pair of arrangements on the same seed at 120 bpm, with automatic
trance and silence off. They compare Together events without titles, check
replay and ranges, and test the ordered tour and manual overrides.
[The browser test](../../../demo/tests/sewing_patterns_music.spec.js) renders the
first Together bar of each arrangement in stereo with nature muted. The
test requires every pair to differ by more than 0.001 RMS, each render
above 0.001 RMS and peak below 0.95 at 24 kHz. A separate matched control
isolates the pad, noise and chip wave. This finite check allows differences
in note content, envelopes or timing. Blind listening with matched levels
on other seeds remains open, especially for the neighbouring punk styles.
The sketches use the radio ensemble, without vocal or guitar recordings.

## H4. The transformations respect the score and control domains

[Lean](../../../demo/sewing_patterns/Genres.lean) proves when squared distance
vanishes, the uniqueness of a minimum value given a witness, the threshold
criterion, bounded tour indexing, wrap and injectivity within a cycle.
Its reed timing proof covers the four-beat case. The six-pulse bound
is specific to that bar length.

The [reed clock](../../../demo/sewing_patterns/rhythms.mjs) counts 420
units per quarter note. Each generated bar of 4n/d beats occupies an
integer number of units because every denominator from 3 to 8 divides
1680. The named meters have whole or half beats in their bar lengths.
For rate r in [100,150] multiply elapsed units by r and place one pulse
every 42000 ticks. Count through rests, Theme and manual overrides.
Inserted collective passages suspend the clock. Each piece starts at zero.

The variable-reed query covers bars of 8/7 through 6 beats. Given an
initial offset in [0,42000), the first pulse fits and each scheduled
tick t converts to (t/420)/r beats. After the last tick, adding a pulse
and subtracting the bar span gives another offset in [0,42000).
The exchange-gesture query bounds the delay inside one subdivision.
[Integration tests](../../../demo/sewing_patterns/tests/ensemble-integration.test.mjs)
compare the clock with cumulative pulse counts, including silent bars,
and exercise every starting style, named rhythm and the five extensions.
[Audio tests](../../../demo/tests/sewing_patterns_music.spec.js) render
changing meters with all extensions together and isolate pad textures in
Free play and Together.

[Ruby and Z3](genres.rb) translate the actual [scalar expressions](../../../demo/sewing_patterns/genre-laws.mjs)
over exact reals. The [freeze](genre-results.txt) requires a feasible domain
and no counterexample for each claim. Clock spacing is 100/r. Inflection
moves at most half a semitone for input notes in [29,89]. Before swing, a
free onset within the first 0.75 beats of a beat moves no later than 0.95.
For noise x and chip share y in [0,1] the three weights are
(1-x)(1-y), (1-x)y and x. Their weighted sum preserves the interval [-1,1]
for signed samples. Squaring preserves distance order on nonnegative
inputs. These are local results. They exclude floating-point execution,
the full mix, taste and the cultural meaning of a style.

## Replay

From the repository root, the first two commands are optional when using
the checked-in medians. The byte range selects only the two consecutive
ZIP entries for tracks and genres from the original metadata archive.
The extractor checks the range digest before reading it.

```sh
curl -fsSL --range 16149531-35647873 https://os.unil.cloud.switch.ch/fma/fma_metadata.zip -o tmp/radio-fma-metadata.bin
ruby usr/reports/audio_mix/archive_counts.rb tmp/radio-fma-metadata.bin | cmp - usr/reports/audio_mix/archive-counts.tsv
julia --startup-file=no usr/reports/audio_mix/atlas.jl | cmp - usr/reports/audio_mix/atlas.tsv
ruby usr/reports/audio_mix/check_atlas.rb | cmp - usr/reports/audio_mix/atlas-results.txt
ruby usr/reports/audio_mix/measurements.rb catalogue | cmp - demo/sewing_patterns/genre-data.mjs
ruby usr/reports/audio_mix/genres.rb | cmp - usr/reports/audio_mix/genre-results.txt
lean demo/sewing_patterns/Genres.lean
(cd demo && npm run test:sewing)
(cd demo && node_modules/.bin/playwright test sewing_patterns_music.spec.js --workers=1)
```
