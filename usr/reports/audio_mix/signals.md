# How often a style appears across catalogues

The [arrangement study](genres.md) measures distance between control
settings and ranks historical plays for matched archive labels. This second study asks how often the playable labels
appear in several classification systems and which labels appear together.
The unit is a label on a metadata row. We collected no audio, listener
histories or musician profiles.

## Inputs and attribution

Sources checked 2026-12-29. The [aggregate table](signals.tsv) records
the values used by the study. A blank style gives the total number of rows
read in one split. A blank partner gives a single-label observation. With
a partner the value counts rows carrying both labels. The following
source-specific units matter.

- Dmitry Bogdanov, Alastair Porter, Julián Urbano and Hendrik Schreiber, [MediaEval AcousticBrainz Genre](https://doi.org/10.5281/zenodo.2553414).
  We counted matched Last.fm, Discogs and Tagtraum labels and pairs separately in the training and
  validation metadata. Two collections use collaborative recording tags.
  The third propagates release annotations to recordings. We kept the three
  in one group because they share a collection pipeline and may overlap.
  These are recording rows, so longer releases can contribute more rows.
  Source terms are [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- MusicBrainz contributors, [pre-import vocabulary snapshot](https://github.com/metabrainz/genre-matching/blob/master/mapping/mb_tags.csv).
  We retained reference counts for matching rows marked as genres. Using
  the [snapshot before the documented tag import](https://github.com/metabrainz/genre-matching#data-collection)
  avoids counting that import again. An explicit reference count of zero
  is an observation. See the [supplementary data terms](https://musicbrainz.org/doc/MusicBrainz_Database#Supplementary_data)
  and [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/).
- Silver D, Lee M, Childress CC (2016), [Genre Complexes in Popular Music, figure 1](https://doi.org/10.1371/journal.pone.0155471.g001),
  © 2016 Silver et al., [CC BY](https://creativecommons.org/licenses/by/4.0/).
  We transcribed the order of the 15 matching labels in the published
  [2007 profile analysis](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0155471).
  Values 1 through 15 in the profile rows run from least to most frequently
  selected among those labels. They encode order only. We inferred no
  counts from pixel widths. Musicians chose from a fixed menu, up to three
  categories each. A genre missing from that menu cannot receive a zero.

Keep the [radio credits](../../../demo/sewing_patterns/genre-credits.html)
with the data. The `references` rows retain CC BY-NC-SA 3.0 and the
`profiles` rows retain CC BY 4.0. The recording rows, [derived scores](../../../demo/sewing_patterns/genre-signals.mjs)
and [derived comparisons](signal-results.txt) carry
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
Section 4(b) of the [3.0 terms](https://creativecommons.org/licenses/by-nc-sa/3.0/legalcode.en)
allows a later version with the same licence elements for adaptations.
These are noncommercial statistics. Keep attribution, licence links,
change descriptions and warranty disclaimers. The licences give no
warranty of title. No contributor endorsement is implied.

## Method and exclusions

[Extraction](sample_genres.rb) checks archive digests and discards both
identifier columns before matching. [Matching](signals.rb) ignores case,
spaces and hyphens and handles the short spelling of drum and bass.
The figure uses Afro-beat, Drum & Bass and Postpunk. We excluded ambiguous
short forms such as Thrash, Hardcore, Minimalist and Concrete. A matching
child suppresses its parent in the same branch. Repeated tags on one row
count once. A missing match in a split stays unknown. The scope of each
rank is the matched subset of the radio palette in that source.

For a value v among n observations, g strictly greater values and t values
equal to v, the reversed percentile is (2g + t - 1) / (2(n - 1)).
At least two observations are required. High percentiles mean low counts.
Training data determine the menu. Validation replaces the recording inputs
only in a sensitivity check.

- Rarity averages available recording percentiles first, then averages
  that group with the reference and profile percentiles where available.
  At least two of the three groups must contribute.
- Confidence is coverage (groups present divided by three) times one
  minus the range of contributing group percentiles. It describes agreement
  on rarity. It is not a probability or a measure of recording quality.
- Tag isolation uses the largest Jaccard overlap with any other playable
  tag in the same recording source. For counts a and b and joint count j,
  overlap is j / (a + b - j). A present tag with no observed pair has
  zero overlap. We rank these maxima by reversed percentile within each
  source before averaging available ranks. Raw maxima clustered near
  zero. The percentile makes their ordering visible but can magnify small
  differences. Isolation can be available from just one recording source.

Scores multiply the result by 100 and round half up once. Exact fractions
preserve ties including the 32.5 confidence result for Post-punk. A dash
means unavailable. Style distance uses only the radio controls.

## Hypotheses and challenges

[Julia](signals.jl) recomputes all three fields from the aggregate rows
using sorted tie positions and exact arithmetic, then checks the JavaScript
values. See the [frozen output](signal-results.txt) for all comparisons.

1. Cross-source ranks better predict rare profile labels. Mixed evidence.
   On 14 common labels, mean absolute percentile error against the withheld
   profile order is 0.206 for the two-group average, 0.162 for recording
   metadata and 0.261 for references. The average beats one input and
   loses to the other. The sources measure different populations.
2. Arrangement distance and median play rank can disagree.
   Spearman correlation is -0.213 on 17 playable matches. A nonzero
   correlation gives no proof of statistical independence.
3. Large rank gaps may point to local or historical differences. Post-punk
   and Breakcore have the widest gaps. Their cause remains open. Differences
   in genre menus, parent tags and sample coverage are competing explanations.
4. Recurring pairs suggest combinations to audition. The strongest pair
   from each training set occurred again in validation. Compare Drum and
   bass with Jungle, Free improvisation with Free jazz, and Bebop with Hard
   bop. Many weaker pairs did not recur. Co-tagging can reflect taxonomy.
5. The rarity list survives source removal. Only partially supported.
   Replacing the recording splits reverses 13 of 551 initially ordered
   pairs. Omitting references removes 20 of 34 scores. Each omission
   compares common labels on the displayed scale and reports new ties
   separately. A loss of coverage matters even if surviving ranks agree.

Other leads remain outside the scores. We found no comparable frozen
genre-frequency sample in the [label study](https://github.com/bvitos/bandcamp_librarian),
[production archive](https://demozoo.org/pages/faq/) or [scene feeds](https://www.pouet.net/faq.php).
A general archive search would need a fixed collection and denominator.
A database of scene productions cannot by itself measure audience demand
for Demoscene. These gaps are open, including for Retrowave and Harsh noise.

## Replay

Run from the repository root with Ruby, bzip2, Julia, Node, Z3 and Lean.
The extracted table suffices after the optional first step. To replay
extraction, download the six train and validation files from the dataset
above as `tmp/genre-{lastfm,discogs,tagtraum}-{train,validation}.bz2` and
the linked vocabulary as `tmp/genre-vocabulary.csv`. The transcribed
order is in the extractor for comparison to figure 1.

```sh
ruby usr/reports/audio_mix/sample_genres.rb tmp | cmp - usr/reports/audio_mix/signals.tsv
ruby usr/reports/audio_mix/signals_test.rb
ruby usr/reports/audio_mix/measurements.rb signals | cmp - demo/sewing_patterns/genre-signals.mjs
julia --startup-file=no usr/reports/audio_mix/signals.jl | cmp - usr/reports/audio_mix/signal-results.txt
ruby usr/reports/audio_mix/genres.rb | cmp - usr/reports/audio_mix/genre-results.txt
lean demo/sewing_patterns/Genres.lean
(cd demo && npm run test:sewing)
(cd demo && node_modules/.bin/playwright test sewing_patterns_music.spec.js --workers=1)
```

Lean proves the midrank bounds and all-tied case, the union denominator
bound and how a zero vote differs from a missing vote. Z3 checks overlap,
group means, confidence bounds and the maximum change in a three-group
mean after removing one group. These results concern the equations.
They cannot establish representativeness, independence or artistic value.
