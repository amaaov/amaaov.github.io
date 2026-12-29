# Stitch Studio

Serve the repository root with `python3 -m http.server 8765 --bind 127.0.0.1` and open
[Stitch Studio](http://127.0.0.1:8765/demo/sewing_patterns/index.html).
New projects start as rectangular knitting charts. Choose Embroidery under
Craft for counted hand embroidery. Dimensions specify the intended fabric
area. Allow separately for borders and finishing. The studio does not design
garment shaping, increases, decreases, seams or machine commands.

## Make a chart

1. Choose a motif from Library. Enter up to 64 UTF-16 code units as the seed.
   Keep the same settings to repeat a design. Copy link includes the entire
   versioned recipe in the URL fragment. Anyone with the link can read the seed.
2. Add up to seven layers in total. The first is the base. Select a layer to
   resize, rotate, offset or reorder it. Higher numbers are applied later.
   Opacity and blend mode apply only above the base. Stencil keeps the base
   at or above the midpoint of the incoming tone and uses tone zero elsewhere.
3. Pick a palette or edit the swatches. Each layer has 2 to 12 colors. The final key assigns one symbol per shade.
   Colors are screen references. Compare physical samples before buying thread.
4. Choose a stitch, density and size. Zoom into Chart to read the letters.
   Download chart saves a scalable SVG with numbered ten-cell divisions,
   stitch instructions and the key. Keep the link for later editing.
5. Choose a guide level. Practice a corner offers up to 5, 10 or 15 cells per
   side. Time this sample to set a personal pace. Change the thread reserve
   manually after checking your swatch.

## Knit a swatch

### Gauge and picture

New designs start with two yarns in flat stockinette. Swatch in the intended
texture and colorwork, on the same needles, in the same direction. Wash and
block as for the final piece. Measure both gauges away from the edges.
[Brooklyn Tweed's swatching guide](https://brooklyntweed.com/pages/swatching-101)
explains why flat and circular samples can differ.

In Gauge & stitch, enter G stitches and R rows per 10 cm. A stitch occupies
100/G mm horizontally and 100/R mm vertically in the preview. At 20 by 28,
a square 10 by 10 chart block spans about 50 by 36 mm. Making R larger fits
more rows in the same height. A one-row detail then occupies less height.
The motif sampler scales vertical coordinates by G/R. Text and number boards
keep their stitch coordinates, so check their proportions in Preview.

For W by H cm, round W G / 10 and H R / 10 to the nearest integer, halves up.
Mosaic rounds the height to the nearest pair of rows, at least one pair.
The reported size and preview use the resulting count and measured gauge.
The letter chart keeps square cells for counting.

Enter the effective width of the yarn bundle in mm. Preview scales stroke
width with yarn width divided by stitch pitch. Bloom softens the boundaries.
[Brooklyn Tweed's yarn comparison](https://brooklyntweed.com/pages/woolen-and-worsted-yarn%20)
discusses stitch definition and how fibers can fill gaps after washing.
The stroke limits, softening and dominant-yarn emphasis are drawing choices.
Only the measured gauge changes the grid. Enter it again after changing the
yarn, number of strands, needle size, tension or stitch structure. The preview
does not predict elasticity, rib contraction, drape or puckering.

### Work the chart

Start at bottom right. Read flat rows right to left on odd rows and left to
right on even rows, turning after each row. Read every round right to left.
See [Knit Picks on chart directions](https://www.knitpicks.com/learning-center/how-to-read-knitting-charts).
Stockinette, garter, seed stitch and 1×1 rib describe the face. The row
guide converts that face to actual K and P instructions on the working side.
For example, `K3 A, P2 B` means knit three in A and purl two in B.
An odd stitch count interrupts a two-stitch texture at a circular join.

The preview draws [knit legs and purl bumps](https://brooklyntweed.com/pages/reading-your-knitting-101).
At a purl color change the rendering shows the adjoining shades together.
The row guide flags these positions because a [color boundary in ribbing](https://tessknits.com/5331/knitting-ribbing-solutions-clean-color-changes/)
can look different from a solid stripe. Work the letter on the chart.

### Choose colorwork

Colorwork, yarn appearance, dominance, float limit and sample basis stay
fixed during Generate. Layer colors describe the requested picture. After
composition, [yarn.mjs](yarn.mjs) builds the work plan. The preview, layer
comparisons, practice, row guide, SVG and booklet use the resulting chart.

- Stranded carries idle colors behind the stitches. Hold the selected
  dominant yarn below the other one to emphasize its stitches. Tight floats
  can draw the fabric in. Check stretch on the swatch as described in
  [Stranded Colorwork 101](https://brooklyntweed.com/pages/stranded-colorwork-101).
  The plan follows each color from one use to the next across a turn or
  into the next round. [Circular work follows a spiral](https://nimble-needles.com/tutorials/knitting-jogless-stripes-in-the-round/).
  A whole row without that color ends the carry. Rejoin it next time.
  The first and last uses have no dangling spans. For a gap longer than L,
  catch at skipped positions L, 2L and so on strictly before its end.
  The row guide numbers these from the start of each working row. Five is
  an editable default. [Tin Can Knits describes different catching practices](https://blog.tincanknits.com/2021/09/24/how-to-knit-colourwork/).
- Intarsia uses [separate supplies per panel](https://nimble-needles.com/tutorials/intarsia-knitting-for-beginners/).
  A–B–A needs three supplies along that row. At each change, bring the
  new yarn under the old to [join the blocks](https://blog.tincanknits.com/2013/01/29/intarsia/).
  Switching between K and P in the same color adds no join. The peak count
  describes one row. Plan bobbin reuse, splits and tails by hand. This
  implementation works flat. [Circular intarsia](https://nimble-needles.com/tutorials/how-to-knit-intarsia-in-the-round/)
  requires a different working sequence.
- Mosaic uses a flat garter variant of [Heather Storta's paired-row rules](https://heatherstorta.com/2021/10/01/mosaic-knitting/).
  Use the first two colors of layer 1. Knit the first two rows in A, then
  alternate pairs in B and A. Work the same needles on both passes. Knit
  letters and slip dashes purlwise with yarn on the wrong side, behind on
  odd rows and in front on even rows. Always knit both edges. A slip keeps
  the other color from below. It cannot repeat at that column on the next
  pair. The generator permits at most two consecutive slips across a row.
  Going right to left, it slips only if this reduces the sum of squared RGB
  differences over both target cells. This is a local choice. Check the
  changed count and inspect text, paths and number boards after conversion.
  Their original structure may no longer be readable.

### Estimate yarn and time

Measure one strand in cm per 100 positions in a representative stranded
sample with floats included, or measure per 100 worked loops without
carries. Choose the matching sample basis. In the first mode the plan
uses that average for every shade. In the second it adds 10/G cm per
skipped position to the yarn carried. Intarsia and mosaic use the second
mode. Intarsia has no across-block carries. A slipped position consumes
no new loop and adds one carry width to the working yarn.

Multiply each color's centimetres by the number of strands held together
and the reserve factor, then divide by 100 for metres. Allow separately
for tails, catches, slack, casting on and finishing. Time counts every
position once, including slips. Measure a typical row including joins and
catches to set the hourly pace. No physical sample was measured for the
defaults.

For a comparison, start with Snow stars, seed 27491, flat Garter, 24 by
20 cm, gauges 20 and 28, one strand, plain sample 140 cm and 20% reserve.
The 48 by 56 chart has a longest stranded gap of eight stitches before
catching. Intarsia reaches 29 blocks on one row. Mosaic changes the shade
at 672 of 2,688 positions. Use these numbers to compare plans before
swatching.

Two-yarn generation draws one shared pair for the chart, ground and inks.
It starts with one strand. A locked color, palette size, ink or strand count
takes precedence and can add more colors. Turn off this option to generate
independent palettes. Manual palette edits remain available in either mode.

## Shapes and layer measurements

Choose Circle, Square, Triangle, Stripe, Diamond or Solid in Library.
Shape & detail interpolates from the base contour at 0% to the selected
preset at 100%. Change the fill, repeat count, grain on dye patterns or
scale and rotation. Cut out low tones leaves the underlying fabric visible
below the midpoint. The eight new repeats use separate geometry for snow
stars, honeycomb, Truchet paths, pine trees, fish scales, pinwheels, staggered
dots and herringbone. The formulas live in [geometry.mjs](geometry.mjs).

Select a layer to compare the final chart against a second render with that
layer omitted and all pane positions held fixed. [contrast.mjs](contrast.mjs)
counts differences in final color values, even when palette slot numbers
change. A fully covered layer can have zero impact. For a grid of W by H
cells there are (W−1)H + (H−1)W horizontal and vertical pairs. The edge
percentage counts pairs of different colors. An isolated cell has neighbours
but none with its own color. A single cell has zero pairs and zero isolation.

Under Arrange & generate, Min. change and Max. isolated apply to automatic
additions. The starting values of 2% and 12% are editable design choices.
An exact duplicate with no visible effect is always rejected. Each proposed
addition must fit and all layers added in this draw must still pass the
thresholds in the resulting chart. Existing layers and explicit additions
remain under manual control. A checkerboard can reach full contrast and
isolation by design. These measurements do not establish aesthetic value,
perceptual color distance or a universal noise threshold.

## Sewing radio

Press Play below the preview. Pause and Resume hold the position. Stop to
change the seed, its source or the mood. The music follows the pattern seed
by default. Type a separate music seed or press New music seed to play an
independent score. Use pattern seed restores the default.

On a phone, open [Sewing radio](index.html#music) and press Play before
switching apps or locking the screen. If the browser offers installation,
the [Stitch Studio manifest](manifest.webmanifest) opens the radio with
playback stopped. The studio needs a connection to load from the site.

The radio requests a playback audio session and registers Play, Pause and
Stop with the system where supported. The browser generates the music
locally. It queues whole bars at least 2.5 seconds ahead while visible and
12 seconds ahead while hidden. Score changes after returning can take
longer to hear until those bars finish. The phone can still suspend audio
or delay the next bar beyond the queue. If sound stops, return to the
radio and press Resume. If the browser closed the audio session, Play
starts a new performance.

The timer starts with the first bar, after any nature introduction.
There is no fixed end time. Use −4 bars or +4 bars while playing or paused.
The timer shows the new position. Four bars take different lengths of time
as the tempo and meter change.

The [timeline](timeline.mjs) keeps the last 128 composed bars in memory,
including the bars already queued for playback. Back stops at the oldest
one. Forward composes any missing bars with the current settings. Stop
clears the history. Replaying a bar restores the notes and automatic
movements. Edits to the score and new trance cues take effect when the
radio composes again. Each jump clears sounding notes and effect tails.
Nature continues on its own clock. Volume, patch and EQ remain live.

### Deep stereo

Under Mood & instruments, open Deep stereo. The five instruments share
a set of four fading reflections. Switch Shared room off and on to compare
the same passage. The original delay, reverb, pan and nature controls
continue to work. A browser without audio worklet support keeps playing
the regular mix.

- Depth sets the return level. Spread moves the return from a shared centre
  to two different reflections. Breathing pulls the return down during
  strong notes and lets it rise between phrases.
- The Grains control redistributes short fragments across the stereo field.
  The Resonators control lets notes and drum strokes excite four pitches related to
  the tonic. Tape adds a softened, slightly uneven copy of the signal.
  Pitch drift brings two copies in and out of tune. Radio haze adds
  filtered noise that follows the music and starts at zero by default.
- Press Hold spectrum while a note sounds. The radio sustains up to twelve
  prominent frequencies from the combined instruments. Lower other voices
  before capturing to isolate one. Release spectrum lets the held tones
  fade. Pause keeps them. Reset room, switching the room off, lowering
  Depth to zero, jumping or stopping clears the hold.

To try the [listening comparison](../../usr/reports/audio_mix/field.md),
start with seed `pulse`, Wistful, Genre blend at 98 bpm and Nature sounds
at zero. Listen for the handpan and clarinet exchanging the theme.
The first eight bars use the same notes in both comparison files.
The spatial effects use two channels. The player does not track the
listener's head or encode individual sound objects.

### Echo patches & EQ

Open Mood & instruments, then Echo patches & EQ. Start with Cross stitch
at 50% Return. Listen for the handpan on alternate sides. To bring out
the clarinet, try Mid at +2 dB and move Mid freq. while it plays. Reset
patch & EQ switches the extra echo off and returns all three bands to
0 dB. The score still controls its own bass lift, delay and room.

The [patches](patches.mjs) take a parallel send after the voice faders,
with less bass in the send. Return blends in the extra echoes. The
[mix](mix.mjs) applies EQ to the instruments and their returns before
the moving low-pass filter, parallel drive, compression and final soft
clipping. The shelves sit at 120 Hz and 3.6 kHz. The middle band sweeps
from 200 Hz to 4 kHz. Each band allows a cut or boost of up to 6 dB.

The EQ sits outside the feedback loops, so a boost applies once to the
mix. Each patch filters the send to keep the low end clear.

- Tape slap adds one soft, saturated repeat after 104 ms. The delay
  varies by up to 0.9 ms, giving the repeat a slight pitch wobble.
- Cross stitch delays the left channel by 310 ms and the right by
  470 ms. Each side sends 42% of its filtered echo to the other side.
  Each pass rolls off more treble.
- Drift uses two longer delays of 1.37 and 2.11 seconds. Each moves
  at its own rate, so the echoes shift against each other. Feedback
  is 55%. Try it on a sparse phrase to hear the tail fade.

### Ensemble & materials

Try music seed `shuttle`, Wistful and Genre blend with tempo at 112 bpm.
After Drift, the handpan picks up the final pitch of the clarinet call.
Open Ensemble & materials to see Energy, Tension and Density at the current
bar. The readouts describe the score before the volume faders. Stop clears
them. Changes apply when the player writes the next unscheduled bar.

- Evolution starts at 65%. The [conductor](conductor.mjs) remembers the
  last melodic call, recent chord roots, rhythmic overlap and activity by
  section. An answer borrows an interval and touch in the current harmony.
  A captured part keeps its own written notes. At zero, automatic progression
  and rhythm return to the piece's seeded choices and new answers stop.
  Earlier choices already made for this piece stay in place.
- Listening starts at 75%. When a support note overlaps a solo, the
  [player](performance.mjs) estimates shared partials from the score. It
  lowers one band of the support note by at most 6 dB before effect sends.
  At zero it leaves the band unchanged. The estimate uses scheduled notes
  and ignores mixer mutes. It needs no microphone.
- Strike position, Material damping and Stiffness start on Auto. Drag one
  to hold its value across bars. Check Auto to release it. Try increasing
  damping on a sparse handpan part, then moving the strike point while a
  drum pattern repeats. These controls affect new attacks. Experiment at
  zero removes the added modes and restores the original pad spectrum.

The [material model](materials.mjs) adds up to six damped modes to attacks
on bass, handpan and drum. A plucked string has progressively stretched
partials. Adjacent steel modes exchange energy at the strike. The drum
responds to contact position and wetness. Sustained bass glides retain the
continuous oscillator. New atmosphere notes use a variable spectral slope.
The weather trajectory shapes wind, rain, resonance damping and the room.
These are sound design parameters. See [model assumptions, equations and
checks](../../usr/reports/audio_mix/ensemble.md).

### Genre blend

Genre blend starts on. The player previews the first piece's two style
names. Press Play to hear it. To change the mix, stop playback and open
Mood & instruments → Genre blend. Move a slider to keep its value across
pieces. Auto releases one slider. Reset to Auto releases all sliders,
clears the starting style and stops the tour.
Uncheck Generate a blend for each piece to play the ambient dub
score. Stop returns the preview to the opening piece.

Try the seed `warp` with Tempo at 168 bpm and Breaks at 95%. Leave the
other sliders on Auto. Turn Breaks down to hear the opening with fewer
drum subdivisions. Then alternate Cross-rhythm between 0% and 100% to
compare the regular bass line with three bass notes across two beats.

Choose a **Starting style** to play one of 63 arrangements. Select
**Next style each piece in list order** to start a tour there. After the
last item the tour continues from the top of the list.
Browse by family or sort by one of five measures. For a listening
comparison, choose Most distinct first, leave the starting point at
First in list and hold Tempo at 120. Harsh noise and Musique concrète
open the tour. Rarest labels first starts with Synthwave and Speedcore.

- Style distance compares each arrangement's starting controls with the
  nearest other arrangement. Changing a slider leaves this ranking intact.
- Popularity ranks median track plays within the matched genres of one
  [archive snapshot](../../usr/reports/audio_mix/genres.md).
- Rarity compares label frequencies across recording metadata, reference
  counts and musicians' genre choices. A high score means the label
  appears infrequently relative to other matched styles.
- Tag isolation compares how much a style overlaps with its most closely
  associated tag. High isolation means weaker overlap.
- Confidence describes coverage and agreement on rarity. A commonly
  used tag can have high confidence and low rarity.

A dash means insufficient evidence. The list puts styles missing the
selected score last. A popularity rank of zero means the lowest observed
median. Speedcore has a rarity score but no play-count estimate.
See the [sources, tests and data terms](../../usr/reports/audio_mix/signals.md)
for coverage and limits. None of the rankings measures current listeners.

The [blend](blend.mjs) draws the original sixteen values from the music
seed and piece number. The selected [style](styles.mjs) sets some of those
values and can introduce the five controls below. A manual setting wins
even at zero. With Seeded blend the two names describe the strongest
affinities of the original controls. All styles use the same five
instruments. A name describes the starting point for an arrangement.

- Improvisation loosens the timing of free handpan and reed phrases
  and lets the players pick fresh scale degrees, even over repeating bars.
- Quarter tones raises the handpan and lowers the clarinet by up to
  50 cents each outside Theme. An answering player can still resolve
  to a chord tone. The Scale menu remains independent.
- Polytempo gives the clarinet a separate pulse up to 1.5 times the
  main tempo. Its position carries across bars. Try it alongside
  Cross-rhythm to hear three clocks. Theme keeps its original melody.
- Chip wave blends the atmosphere with odd harmonics of a square wave.
  Noise replaces a share of that mix with seeded noise. These textures
  rearticulate sustained chords at each bar line.
- Tempo sets 60–180 quarter notes per minute. Seeded blend favours
  tempos around 120 and visits both ends of the dial. The two style
  hints weigh tempo alongside the other traits. Pin a tempo or choose
  a style to keep its tempo. Swing delays the second
  eighth up to the last triplet. Syncopation moves bass, chords and melody
  off the beat. The Breaks slider adds subdivisions and ghost strokes. Half-time
  moves the backbeat toward beat three and thins the accompaniment.
- Chord pace holds each harmony for one to four bars. Chord color adds
  voices and extensions. Drone and PLR keep their own voicings.
- Raise Melodic runs to add passing notes and lengthen solos. A linked chart
  keeps its four theme notes. Attack shortens notes and favors plucked
  bass, muted handpan, tongued clarinet and a stronger kick.
- Repetition brings back one-, two-, four- or eight-bar figures over
  changing chords. At zero each bar draws fresh decisions. Above 60%
  the whole ensemble returns for a second Together section.
- Cross-rhythm increases the chance of a 3:2 bass figure. Raise Gaps to leave
  space in the kick and chord patterns. Dense breaks with a sharp attack
  add short ghost strokes between sixteenths.
- Interlock lets the handpan and clarinet alternate attacks in Together
  and Theme. Phase shift rotates the answering pitches in steps as the
  section unfolds. The chart keeps its lead contour.
- Sustain lets a chord ring through a bar and connects matching tones
  across bars with Cloud. Ambience scales the delay return and reverb
  before the individual effect trims.

The [players](groove.mjs) start on a four-beat grid. Choosing a Rhythm
replaces that grid and its swing and drum subdivisions with the selected
accents. An explicit instrument entry takes over that part. Collective
trance keeps the tempo and uses its own patterns until the group returns.

#### Listening references

Each link explains one musical idea behind the controls. The mappings
and weights are choices for this radio. These sketches leave out the
original instruments, repertoire and performance traditions.

- [Footwork percussion](https://www.mcgill.ca/timbre-orchestration/research/projects/collaborative-student-projects/footwork-percussion) contrasts triplets in the low end
  with binary subdivisions above. [Gqom](https://norient.com/stories/soundtrack-of-the-townships-gqom-from-durban) offers an example of a
  four-beat pulse with space in the kick part. [Breakcore processing](https://www.ableton.com/fr/blog/mentalist-selector-instant-breakcore-max-live-ned-rush/)
  inspired the short fills here, which use generated drum strokes.
- [Gong kebyar](https://www.citystgeorges.ac.uk/__data/assets/pdf_file/0004/876775/Music-and-Dance-from-Bali-Programme-notes-29th-May-2025.pdf#page=1) uses interlocking embellishments.
  [Shona mbira](https://mbira.org/what-is-mbira/mbira-music/shona-mbira-music/) weaves melodies through a repeating cycle.
  [Ghanaian highlife](https://www.cambridge.org/core/journals/popular-music/article/ghanaian-highlife-sound-recordings-of-the-1970s-the-legacy-of-francis-kwakye-and-the-ghana-film-studio/CC4AE025388AA3CA6ED5CCEC9C99AB4D) provided a reference for balancing bass,
  midrange parts and high percussion.
- [Minimalist phase shifting](https://musictheory.pugetsound.edu/mt21c/PhaseShifting.html) inspired the shifting replies.
  Phase shift rotates degrees at bar boundaries. Polytempo independently changes the reed pulse.
- [Dub techno](https://www.ableton.com/en/blog/designing-dub-chords-in-ableton-live-with-el-chooppizza-hotline/) places echoes around chords.
  [Drone music](https://www.ableton.com/de/blog/drone-tutorials/) explores continuous pitches.
  [Shoegaze](https://www.guitarworld.com/gear/guitar-pedals/these-5-pedals-offer-a-shortcut-to-shoegaze-tones) suggested combining sustain, distortion and reverb.

### Link music to stitches

With playback stopped, open Mood & instruments and check Link music to
stitches. The [chart seed](chart-music.mjs) comes from the stitch type,
grid dimensions, final colors in cell order and mosaic slips. Changing
a motif or recoloring a thread can change the score even when the pattern
seed stays the same. Zoom, pace, unused colors and hidden layers have no
effect if the chart stays the same.

Listen for the handpan and clarinet in Theme with both entries on Auto.
The radio reads four vertical bands from left to right. Their average
brightness sets four scale positions on an absolute dark-to-light scale.
Equal brightness gives the same position. Charts narrower than four stitches reuse columns. The theme
answers in reverse and resolves on the root every fourth bar.

Edits leave playing and paused music alone. Stop and play again to hear
the latest valid chart. Unchecking the link restores the previous seed
choice. Pattern links and history omit radio settings. To replay a score,
open the same chart and enable the link again, or enter its `chart-` music
seed directly with the same starting settings. The seed includes the four
theme values. Different charts can share a seed.

New chart seeds separate the arrangement clock (stitch and dimensions)
from four bands of local expression. Edges, color diversity, vertical
contrast and a stitch detail value shape touch. Repetition and mirror
symmetry lengthen notes. Slipped stitches soften them. The band data
travels with a copied seed. Editing one band can change its echoes and
later answers without rerolling the whole arrangement. The older short
chart seeds still supply their four theme positions.

### Independent seeds

Open Mood & instruments, choose Wistful, turn off Genre blend and set
Evolution to zero. Leave the other controls on Auto. Earlier versions produced
different arrangements for the same seeds.

- `pond` starts with solo bass and moves in quarter tones.
- `rain` opens with all five players on a two-bar son clave.
- `canopy` starts in just major and moves by fifths in 7/8.

### Harmony, rhythm & pauses

Each piece shuffles Drift, Solo, Together, Theme and Free play. The [score](music.mjs)
chooses the length of each section, the register, playing styles and tempo.
With Evolution above zero, section order and duration respond to earlier
activity. Auto progression searches the selected scale for common tones,
small steps and a change of tension. With Genre blend off, Auto rhythm can
distribute three to seven pulses over sixteen slots. A named progression
or rhythm takes precedence. Journey rotates through the three moods. Auto often pairs Joyful with major,
Wistful with Dorian and Sad with minor, and also draws from the full palette.
The [phrases](phrases.mjs) give each instrument a solo turn before the next
shuffle. In Theme the handpan passes a four-bar figure to the clarinet.
With Evolution above zero, Genre blend gives Solo and Together at least
four bars and Drift at least two. At 80% Repetition or above, all three
get at least six bars. With Genre blend off the minimum is three bars.
An occasional short Drift can bridge longer sections in either mode.
Evolution at zero keeps the earlier form.

Try Journey and Seeded blend with music seed `listen39`. The djembe
enters just before the six-second mark. Drift lasts three seconds before
the whole ensemble comes in. A resting djembe can play the last beat
of Solo or Drift ahead of the next section. A named rhythm or manual
djembe entry takes priority.

With Evolution above zero, closely spaced djembe, handpan and plucked
bass strokes get lighter after the first attack in each bar. The rhythm
stays intact. For a gentle opening, try music seed `pearl` with Journey
and Seeded blend. The two leads trade places before the theme. Try
`bloom` for the whole ensemble first. See the [listening notes and
measurements](../../usr/reports/audio_mix/listening.md).

To hear the [conversation](conversation.mjs) immediately, choose Journey
and the default Seeded blend. Leave Rhythm and all entries on Auto.
Music seed `loom0` opens with the clarinet and a six-bar cycle. Try
`loom23` for a handpan opening and a seven-bar cycle.

Each Free play exchange grows from the piece's theme. Listen for the last
note of one instrument becoming the first note of the other. The players
also share the opening call, briefly separate by a small interval on
different rhythms and finish on the tonic. The seed sets the leader, the
number of replies, the point of disagreement and the length of the cycle.
On the second pass the pad plays the chord in reverse order with shorter
notes. When the two players share a line, listen for handpan harmonics
and tongued clarinet. Manual technique choices still take priority.
With Genre blend off the slower arrangement plays one pass.

The atmosphere marks the units of the generated meter. A 3/5 bar lasts
three fifths of a whole note. The generator favours odd eighth-note groups
from 3 to 11 and also draws other meters. Plucked bass and djembe count
independently. They might play three against five or carry part of a pulse
across a bar line. Both clocks return to the downbeat at the cycle boundary.
The displayed tempo still counts quarter notes per minute.

Try `loom0` with Polytempo at 66%, Improvisation and Quarter tones at
100%, Noise at 40% and Chip wave at 70%. The clarinet counts through
changing meters and rests. It can reach the same pitch as the handpan on
a different beat. Each answer picks up the pitch the other player actually
played, including any quarter-tone inflection. Improvisation varies the
solo lines. The shared melody and final tonic keep their tuning.

A named rhythm sets the accompaniment and takes priority over Polytempo.
A manual entry replaces that instrument’s part. Loop and Cycle keep the
piece meter so a recorded pattern fits. Unique and Aperiodic can follow
changing meters. If either melodic part is manual, the radio only marks
a reply when both the call and the answer were automatic. Noise and Chip
wave apply to the atmosphere in all sections, including captured parts
and collective passages. Changing scale or setting Evolution to zero ends
the current exchange. Technique choices still apply.

Drift can pair any two different players.
With Dub, the melodic figure can start on any of three sixteenth-note
positions in each beat while the drum accents retain their named pattern.
See the [generator rules and timing checks](../../usr/reports/audio_mix/ensemble.md#repetition-and-exchange).

Silence chance defaults to 40%. At 0% the next piece starts on the next
downbeat. At 100% each piece ends with four beats of echoes followed by
a musical rest of 0.5 to 12 beats. The outgoing tempo sets these durations.
Fade out covers the last 0 to 4 beats of echoes. Fade in covers 0 to 4 beats
at startup and after a rest, up to the length of the opening bar. Set either
fade to zero for a direct cut. Pause and Stop keep their own short ramps.

The [harmony controls](harmony.mjs) separate the pitch set from root motion.
Try Rast or Bayati with Drone to hear half-semitone inflections above a
fixed bass, or Stepwise to move the chords through a chosen tuning. The
five- and seven-way equal divisions and just major also use fractional
pitches. The named scales are pitch sketches. They leave out the melodic
grammar, ornamentation and tuning variations of individual traditions.

Fifths and Fourths move the root by seven and five semitones respectively.
The Coltrane circle option is an interpretation. It visits three roots a
major third apart, then moves the starting point up a fourth to the other
whole-tone collection. Quarter tones shifts the root by half a semitone per
bar. Neo-Riemannian PLR changes one voice of a major or minor triad at a
time while the pad holds the other two. In PLR the scale guides the melody
and the transformations determine the accompaniment.

The [rhythms](rhythms.mjs) use quarter-note tempo. Try Aksak (2+2+3 eighth
notes), Karşılama (2+2+2+3), the 12/8 bell or alternating groups of two and
three in 6/8. Euclidean 5/8 places five attacks in eight eighth-note slots.
Under each instrument's technique selector, Auto entry follows the section.
Loop repeats a captured bar. Cycle plays two captured bars and sits out the
third. Aperiodic skips bars independently and uses flexible timing. Unique
generates new onsets every bar. An explicit entry choice can bring a player
into a sparse section. Captured parts keep their original notes over changing
chords. They reset at a new piece or a change of scale, progression or rhythm.
Changing entry or technique resets the affected instrument alone.

### Collective trance

Open Mood & instruments, then Collective trance. Play trance starts with
the selected texture. During playback, Enter trance inserts a passage at
the next unscheduled bar. A pending rest finishes first. Return together
cues the two-bar resolution, skipping any remaining loop and solo bars.
The player schedules ahead, so a cue can take several seconds to be heard.

Loop chance starts at 50%. The [score](music.mjs) can insert one automatic
passage per piece once both Theme and Together have played. Set it to 0%
for manual cues only. A manual entry replaces any remaining automatic
entry for that piece. The music seed chooses the texture, players and
duration on Auto. The [loop](trance.mjs) lasts 10 to 120 seconds.
Auto usually lets a sparse opening linger and brings a busy pattern
back to the solo sooner. Occasionally either can be brief or very long. Fixed
lengths use the closest whole bar count inside that range at the current
tempo and meter. The display reports time left at each downbeat.
With Texture on Auto, Evolution bends the interior of successive loop bars
while preserving each downbeat. Choosing a texture keeps its rhythmic grid.
The musical memory pauses during the passage. Weather and resonance
continue to evolve.

Small group keeps two to four players in the loop while handpan or clarinet
improvises. All players brings the ensemble onto the same cycle. The drum
rests during Drone and Glide. Try these textures with techniques on Auto.

- Trance repeats the selected rhythmic accents with interlocking chord tones.
- Techno doubles the pulse with a falling kick, ghost strokes and offbeat bass.
- Drone holds a bass note and a chord across bar lines.
- Glide slides the bass between pitches under a connected clarinet line.
- Sparse leaves space around two attacks.
- Scale runs through the selected scale to the octave and back. When both
  melodic instruments play, they move in opposite directions.
- Chords changes harmony twice per bar over a two-bar cycle. Auto uses
  fourths. An explicit progression takes precedence.

After the loop, one of the five players improvises for two to four bars.
Reunion brings everyone onto the downbeat and resolves to the tonic chord.
The solo and reunion add time beyond the loop length. The interrupted
phrase resumes with its saved position and captured parts. Entry modes
pause during the passage. Meter, scale, progression and loop choices stay
fixed until the return. Volume, techniques, effects and pan remain available.
Playback still follows the chart seed when Link music to stitches is on.

### Nature mix

Nature sounds starts 1.2 seconds before the first notes and continues
between pieces. Set it to zero before Play to skip the introduction and
hear complete silence during rests. Lower all five instrument volumes to
hear the landscape alone. Master volume, Pause and Stop affect the whole mix.

The [soundscape](nature.mjs) has six independent levels. Bird calls use
frequency modulation with sliding pitch. Turbulence drives a damped air
resonance that follows wind speed. Swells excite short bubble resonances
above filtered surf. Leaf rustle and impacts on two wood resonances form
the forest. Rain includes occasional low rolls of thunder. A separate
level controls pulsed insect sounds. These are synthetic approximations. The player crossfades
successive 12-second stereo passages over three seconds, outside the delay loop.

### Instruments and effects

Each instrument has a volume and a technique selector. Auto lets the player
change approach by section. Select a technique to keep it. The atmosphere can
swell, pulse or break a chord into individual notes. Bass can sustain, slide
or pluck. Handpan strikes ring, damp quickly or emphasize harmonics. Djembe
uses bass, tone, slap and ghost strokes. Clarinet plays the theme an octave
below its original register. Auto uses Breathy, Legato and Tongued for
ordinary phrases and occasionally adds one extended gesture to a solo bar
in Free play. Choose a technique to apply it to every clarinet note.

- Clicks pairs a tongue release with a sharper mouthpiece tap.
- Whistle slides into a high tone over the low reed.
- Multiphonics sustains two resonances together.
- Voiced adds a synthesized hum to the player's breath pressure. It uses
  no microphone.

Open Clarinet colours. With the radio stopped, Preview A3 plays a 220 Hz
note through the clarinet and master volumes. The preview uses Legato when
the technique is Auto, a one-second span, fixed touch and neutral room and
cutoff. It uses pinned genre controls and the wind setting. It bypasses the
ensemble effects and automatic phrase selection.

Colour depth interpolates from the written reed at 0% to the
[resonator output](reed-colour.mjs) at 100%. The other controls act together.
Moving one pins it for every clarinet note. Check its Auto box to release it.
Try setting the five percentage controls below to zero, then move them slowly.

- Reed edge closes the reed asymmetrically. Even harmonics emerge from a
  flute-like sustained tone as the edge increases.
- Reed spread opens a second slot and widens the tuning difference. Listen
  for a beating sound reminiscent of accordion reeds.
- Turbulence feeds fluctuating pressure into the cavities. Damping turns
  a sustained rush into a short noise burst.
- Impact increases the share of a plucked tongue. Add damping to shorten
  the vibration until the initial tap dominates.
- Harmonic focus pins the second cavity at 2 to 12 times the note frequency,
  including fractional ratios. Compare 3 and 7 with a strong impact.
  Auto lets the resonance move as the tongue decays or the air fluctuates.

With every box on Auto, the [player](reed-score.mjs) can change the last
clarinet onset in a solo bar of Solo, Drift, Free play or Improvisation.
The next bar skips automatic changes. A pinned entry or technique,
an extended gesture or zero Experiment disables this automatic intervention.
A pinned sound control instead applies the shape to the whole clarinet part.
Unpinned values follow the last onset and the musical setting of that bar.

Swing, attack, filter brightness, sustain, breaks and repetition influence
the continuous controls. Short notes favor impact. Nearby drum attacks
suppress automatic impacts. More overlapping parts, a larger space or
stronger wind reduce automatic depth. The [equations and checks](../../usr/reports/audio_mix/reed.md)
separate model guarantees from listening hypotheses.

Volume changes apply immediately. Other changes enter
when the next unscheduled bar is composed, which may take several seconds.

[Percussion](percussion.mjs) uses the [Grip Algebra synthesizer](../grip_game/timbre.mjs).
It generates the steel modes and drum transients locally and reuses the
resulting buffers. Djembe wetness slows playback by up to 27% and filters
the attack. This is a sound design control. It does not measure moisture or
predict how an individual drum responds. Auto wetness chooses a value per
piece. Moving the slider overrides it.

The [clarinet](clarinet.mjs) models a single reed and a cylindrical bore at
48 kHz. Breath pressure and the wave returning from the open end determine
airflow through the reed. The pressure difference moves the reed, changing
the opening for the next sample. Seeded turbulence enters with the flow.
Breathy increases turbulence, Legato sustains the pressure and Tongued
starts and releases it quickly. Vibrato varies pressure and pitch together.
Reed motion shapes a separate contact noise, and a broad resonance brings
out the low register's upper partials. For Whistle and Multiphonics the
main pressure wave drives a second, shorter simulated air column. This
approximates the split tone without modelling a particular fingering.

Experiment increases the range of modulation and effects, especially during
free passages. In Shape the sound, 100% follows the score. Each trim scales
its generated value above a minimum. At zero, compression reaches a 1:1
ratio and cutoff reaches 600 Hz. Other trims can fall to zero. The
[instruments](instruments.mjs) apply pitch-tracking FM with a decaying
index to oscillator tones. On clarinet the FM control changes vibrato depth.

### Fader movement

Open Shape the sound and adjust Fader speed from 50% to 200%. The music
seed repeats the [fader movements](faders.mjs) for the same settings and
cues. The tempo, passage and each instrument's role set the pace. Drift,
Drone and Glide favor long moves. Free play and Techno favor shorter ones.
With Occasional quick drops enabled, the ensemble can briefly dip in
volume as cutoff, echo and drive fall more quickly. Uncheck it to keep
the regular transitions. The separate fade and silence settings still apply.

Each voice's Auto percentage multiplies its volume setting before the dry
sound and effects sends split. The percentage describes gain, so it can
remain above zero while a player rests. Moving the volume slider or muting
a voice still works during an automatic sweep.

The readouts follow the audio clock and freeze on pause. Each move eases
in and out and carries its last value across the bar line. Delay time
changes by at most 150 ms per second. Faster sweeps reduce feedback, which
recovers more slowly than it falls. Compression and bass pan also have
speed limits. Filter frequencies move on a logarithmic scale. Notes take
their FM settings and drum wetness at the instant they start.

### Pan & space

The [stereo positions](stage.mjs) follow separate paths for the five
instruments. A music seed repeats the paths. Even a captured loop keeps
moving. Auto shows the moving center of each part before width
scaling. Chord tones fan out around that center. Bass travels over a
narrower range. Drag a pan slider to lock the entire part from L 100 through
Center to R 100. Check Auto to follow the score again.

Stereo width scales both fixed and moving positions. At zero the direct
instruments meet in the center. The room and nature can still sound in
stereo. Pan motion controls the range of automatic travel. Pan period sets
a reference cycle of 2 to 16 bars. Each player takes a slightly different
time to complete it. Like other score controls these changes apply to the
next unscheduled bar.

Space size varies automatically until you move its slider. The [mix](mix.mjs)
changes the timing of the first reflections and blends a short room response
with a longer hall response. Reverb under Shape the sound controls how much
of this room you hear. Deep stereo has a separate return.

The output is two-channel stereo. Headphones or two speakers reproduce the spatial mix. The score
automates filter cutoff and resonance, compression, distortion, echo and
reverb. The reflections stay outside the delay loop. Delay feedback
stays below 0.8 even with maximum trims. The master has soft limiting.

## Generate with locks

Enter a Seed and press Generate. The first draw uses the entered seed.
Each further press derives the next seed and displays it in the Seed field.
Typing another seed or using the shuffle icon starts a new sequence.
The link records whether the current seed has been drawn. Reopening a
generated pattern resumes its sequence. A new seed can still look similar
when many settings are locked.
Generate draws project settings and settings for every layer in one pass.
It preserves existing layer order and written text. On new projects Generate
can append up to two layers per draw, trying up to four candidates per slot
until there are seven layers. A split that cannot fit a previously single
pane can fall back to Stack when layout is unlocked. Uncheck Let Generate
add layers or lock Layer count to keep the count fixed. Text styling participates
when a layer has text. Locked settings
can hold custom values outside the generator's menu.

Open Generation locks and check a project or selected layer value to keep
it through generation. Search by label or value. Check the motif and leave
the colors free to explore palettes on the same pattern. To vary just one
setting, lock everything and uncheck that setting. Direct edits change the
value of a lock. Copy link saves the settings and locks.

Generate colors cycles the selected layer only. It keeps the palette length
and every checked slot, drawing distinct shades from the built-in palettes.
Lock this palette fixes its length and all its slots. A partial check means
some slots or the length are fixed. The link stores the local variation
number. Global generation starts a fresh color sequence.

The size and pace controls each offer eight starting points from
a 3 × 3 cm mini motif to a 150 × 200 cm bedspread. Select either group
independently. Selection locks that group and leaves its fields editable.
The sizes, strand counts, reserves and speeds are examples for planning.
Use your own fabric and timed practice sample to calibrate them.

### Local pattern history

Generate and Generate colors save the starting design and result, including
the seed, locks, layer text and selected layer. Open History and select a
thumbnail to restore a pattern, or use Save current to keep a manual edit.
The browser keeps up to 24 distinct recipes, newest first. Identical previews
can have different settings. The history list stays out of shared links.

Earlier embroidery links keep their stitch settings. Automatic additions
are off for those links. Older recipes exceeding seven layers cannot open.
Their original links are left intact until an edit, and their saved records
remain in browser storage until history is cleared.

The studio saves recipes in local storage on this site. Anyone using the
same browser profile can see them. Clear history removes these saved
recipes after confirmation and leaves the open pattern in place. If browser
storage is blocked or full, new entries stay in the current tab until reload.
Copy a link to keep a particular design elsewhere.

### Counting choices

[choices.mjs](choices.mjs) lists finite generator choices. [domains.mjs](domains.mjs)
builds branches shared by the draw and count. Independent settings multiply,
alternatives add, and a checked field contributes one choice. Dependencies
include the fabric cell limit, enabled overlays, outline and fill, and the
pair of grid sums. Fixed pane sizes exclude repeats that cannot fit. A free
frame uses its largest possible extent for that check. The seeded search
tests up to 48 geometry candidates. If none fit it leaves the design intact.

For a palette with `m` free slots and `n` available built-in colors after
excluding pinned shades, combinations use `n! / (m! (n-m)!)`. Permutations
use `n! / (n-m)!`. The count sums over allowed palette lengths and multiplies
across the existing ordered layers. Locking a slot sets a lower bound on
palette length. The compact display rounds the ordered count up. Open
How many settings? to read both integers. With growth enabled, the upper
bound includes zero through two additional slots up to the cap. Each can
take eight repeats, four orientations and three scales. The paired knitting
mode counts its shared pair once.

These are upper bounds for parameter choices. Some layouts or overlays
will fail the final fit check and different choices can produce identical
stitches. The seed selects one draw from a 32-bit initial state, so at most
2³² different parameter draws are reachable by changing only the seed.
Seed-dependent grain, maze paths and the separate Generate colors sequence
are outside the count.

## Try a pattern in 3D

Select 3D beside Preview and Chart. Choose a hat, shirt, jacket, hoodie,
pair of pants or socks. The [fitting view](fitting.mjs) uses your current
stitch preview, including its lettering and layers. You can keep editing
in the settings panel. Switching views preserves the flat design.

- Repeat tiles the swatch around the garment. At 100% its nominal size
  comes from the stitch and row gauges or the embroidery density.
- Single motif centers one copy on each main panel. Use Across to move it
  around the garment and Down to move it along the panel. Very large
  motifs can extend beyond a panel.
- Wrap once stretches the chart to cover each selected piece once at 100%.
  The left and right edges meet at the back seam. Adjust Scale to compare
  smaller repeats and larger crops.
- Apply to isolates a part such as the sleeves or hood. Plain areas and
  ribbing use the first color of the base layer.

Drag or use the arrow keys to turn and tilt the model. Front and Back
give straight views. Zoom with the plus and minus buttons. Select the
hand to pan instead of turning. Reset view recenters the camera and
resets pattern scale and position.

The [garment forms](models.mjs) use approximate dimensions. Each piece
has its own surface coordinates, so a motif can stretch over curves or
break at a seam. The view does not simulate tension, fabric drape or
tailoring. Fitting settings last until reload. They do not change the
shared recipe, printout, stitch count, material estimate or music seed.

## Design on the canvas

Choose Hat, Shirt, Jacket, Hoodie, Pants or Socks in 2D mask. The
[template](garments.mjs) clips the design to that silhouette. The trim
uses a contrasting shade from the base layer. Background stitches outside
the outline still count toward the rectangular chart, yarn and time.
Switch back to Rectangle to see the complete pattern. The 3D view skips
this global mask so the full design wraps around the model. Use Add element
and choose Clothing to place an individual garment over another pattern.

Add element also offers text, shapes, presets, mazes and all the siteswap
patterns. Each new element gets its own layer and can move across the
whole canvas without changing existing tiles. Turn off Place across the
whole canvas under Layer size & position to include it in the layout.
Library changes a shape or preset on the selected layer.

- In Preview or Chart, select a stitch to edit the top layer that supplied
  it. Transparent areas let you pick through to the layer below. Use the
  element list for covered layers. Edit opens the settings. Canvas returns
  to the work area on a phone.
- Drag an element to move it. Pull the lower right corner to resize its
  frame. Escape cancels a drag. Use the arrow keys on the selected canvas
  or the corner control to move or resize in stitch increments. A motif
  filling a pane moves inside its frame. Dragging text on a patterned
  layer moves the text anchor. Font size is a separate setting.
- Duplicate element copies the selected layer. Change its settings separately.
  Move up, Move down and Remove are under Layer size & position. The
  seven-layer limit includes free elements.
- Turn on Pan canvas to scroll a zoomed view without moving elements.

The link and saved recipes include the outlines, placement and ink settings.
Generate keeps the chosen outlines, free placement switch and color merge
modes. Use generation locks to keep the size, position or other settings.

## Compose layers

Select a numbered layer before changing its motif, palette, text, maze or
rhythm. Its size in cells appears beside its name. Width and height are
percentages of the allocated pane. The position sliders place smaller frames
inside the pane. Gaps and uncovered cells use the background thread.
Only text, maze and rhythm leaves the rest of the pane transparent to
earlier layers.

Choose a Layout and open Arrange & generate. Generate layers appends seeded
motifs and palettes to the existing stack. The starting layer count and seed
determine the additions. The layout recalculates as layers move.

- Stack overlaps the panes. Cascade offsets overlapping panes.
- Tile left and Tile top put the first layer beside a stack of the others.
- Grid fills rows using the column count. The last row shares out unused space.
- Spiral splits the remaining rectangle in clockwise order. Seeded split
  repeatedly divides the largest remaining rectangle.
- Main pane adjusts the first split, spiral split ratio or cascade size.
  Gaps separate tiles. If the panes become too small, reduce the gap, switch
  layouts or increase the fabric size.

Text & outline accepts up to 240 UTF-16 code units, including line breaks.
Choose the typeface, size in cells, weight, italic, alignment, position,
fill and outline. The browser samples the glyphs inside the selected pane.
Text can cover other artwork. Character coverage and metrics depend on device
fonts. The share link includes the text. Keep a chart SVG or PDF to preserve
the exact stitches on another device.

Text color merge applies to both the fill and outline in every typeface.
Numeral color merge controls the foreground and any opaque background
of Digits, Crossword, Sudoku and Sum grid. Normal uses the chosen inks.
Contrast chooses the shade furthest from the underlying stitch in RGB.
Multiply, Screen, Difference, Lighten and Darken combine the channels
and select the nearest available shade. The [ink choices](ink.mjs)
are the applied ink, layer palette and underlying stitch. On an ink-only
layer, the underlying stitch comes from the layers below or the ground.

## Labyrinth and siteswap

Open Labyrinth & siteswap on a layer. Earlier shared palettes are copied
to every layer. The earlier global maze and rhythm move to the last layer.
Choose wall and route colors separately, and choose light and dark inks for
the rhythm. Match inks to layer colors restores automatic selection.

- Walls draws the maze, Route keeps only its solution and Solved combines
  them. The generator shares the [game's path algorithm](../siteswap_games/labyrinth.mjs).
  The seed selects a spanning tree and a longest route through it. Choose
  2 to 16 rooms per side. The grid needs at least five cells in each direction.
  Smaller charts reduce the room count to fit. The square maze stretches to
  the finished rectangle. Strength interpolates between palette indices.
- Enter an asynchronous siteswap with one digit per beat, up to 16 beats.
  Try `423`, `531` or `441`. Generate siteswap uses the
  [shared generator](../../pages/20260819100800_grip_algebra/siteswap_generator.js)
  to choose a valid sequence for 2 to 7 balls and 2 to 5 beats. Repeated
  presses cycle through alternatives. Links store the selected sequence.
- Crossword repeats a solved [game board](../siteswap_games/crossword.mjs).
  Each interlocking entry is a siteswap. Empty positions reveal the motif.
- Sudoku uses the [nine-by-nine generator](../siteswap_games/sudoku.mjs).
  Every row and column is a siteswap of sum 45. Each box contains 1 through 9.
- Sum grid offers sums 15 on a 5 × 5 grid, 21 or 42 on a 7 × 7 grid, and
  custom grids with 2 to 9 rows and columns. Edit either total. The other
  follows from the same mean height. A 6-column, 5-row grid with row sum 18
  has column sum 15. Both axes require whole means from 1 to 9.
- Choose Pixel, Wide or Slant numerals and a scale from 1× to 4×. The
  generator centers complete boards. If one board cannot fit, the editor
  shows its minimum size. The small number preview shows the original
  board before subsequent layers cover any stitches.
- Digits repeats a framed stripe of stitched numerals. Throws draws stylized
  parabolas from each launch to its landing, with light crossings and dark
  same-hand arcs. A two is a hold and a zero skips a launch.
- Holding topology uses the [animator's schedule](../../pages/20260819100800_grip_algebra/schedule.js)
  at dwell ratio 0.5. Each ball has its own horizontal band. Each column
  samples the middle of a quarter beat at 1× scale. Light means held and
  dark means airborne. Read down the bands for the holding state at that time.

Choose a palette with contrasting light and dark shades. The rhythm is applied
last and can cover maze passages. Use Route alone to keep a path unobstructed.
All overlays change the actual thread assignments. Grid size and front stroke
count stay constant, so timing changes only if you change the pace or stitch.

### Exact sums and landing beats

For a line of length n the occupied landing beats are (i + height[i]) modulo n.
They must be distinct. A cyclic shift preserves this property. The generator
swaps landing slots while keeping every height between 0 and 9 and preserving
the total. It tiles rotations of the resulting word along both axes using a
period that divides both dimensions.

When the dimensions are coprime, the generator searches nonuniform rows by
varying up to three heights per candidate. It rejects column collisions,
computes the final row from the remaining totals and checks all resulting
lines. It tries up to 150,000 candidates per shape and mean. If that search
has no result, a uniform rhythm still satisfies both sums. The editor labels
that case. The bound does not establish that no other grid exists.

## Print a folded booklet

Choose Print booklet to preview both sides of each sheet. Chart sections use
20 × 30, 30 × 40 or 40 × 50 cells per A5 page. Section size changes the
printed symbols, leaving the intended embroidery dimensions unchanged.
Embroidery sections run from the top left. Knitting sections start at the
bottom right. Follow each row across sections before starting the next row,
reversing direction for flat wrong-side rows. The yarn or thread key ends on the back cover, with up to 12 shades per page. Spare pages hold swatch, row or finishing notes.

1. Choose color or black symbols, binding side, duplex flip edge and paper
   thickness. The booklet uses the [zine page order](../../assets/zine/pagination.js)
   and [print styles](../../assets/zine/paper.css). Inner pages shift toward
   the fold by one paper thickness per nested sheet. A total shift over
   12 mm requires a more compact layout or thinner stock.
2. Select Print or save PDF. Use landscape A4, actual size, one page per side,
   no margins, headers or footers. Enable duplex and match the flip edge.
   Long-edge printing rotates the backs in the output. The preview stays upright.
3. Print one test sheet to check the back orientation. Stack front sides up
   with the first sheet on top. Fold the stack with the cover facing out.

## Calculation contract

Widths and heights are whole centimetres from 2 to 200. Each side is limited
to 400 cells. Embroidery density is 2 to 8 cells per centimetre. For embroidery
width W, height H and density D the chart has W D columns,
H D rows and W H D² cells. The generator samples each centre in row order.
The seed controls phase, repeat offsets and grain. The spiral combines two
angular turns per revolution with radial bands, angular ripples and cell noise.
The same seed may produce different results with different settings, and
different seeds can collide. Preserve the SVG for exact archival reproduction
across math libraries or future recipe versions.

[pattern.mjs](pattern.mjs) maps each field to an integer from 0 to 1000.
Blends operate on these tones before choosing thread. Lighten and Darken take
the higher and lower palette position respectively, irrespective of RGB.
For base a, mode target t and opacity p the result is
`floor((a (100 - p) + t p) / 100)`. A palette of n entries uses index
`floor(result n / 1001)`. Where different palettes overlap, the generator chooses which thread
occupies each cell by an ordered opacity mask. Lettering and overlays
contribute their own colors. The final grid deduplicates shades and counts
each cell once. The preview adds shading separately.

[estimate.mjs](estimate.mjs) uses these distances in cell widths for one embroidery cell.

- Cross has two diagonal fronts and two unit returns.
- Half cross has one diagonal front and one unit return.
- Upright cross has two unit fronts and two half-diagonal transfers.
- Straight has one unit front and a diagonal return.

A diagonal is √2. Upright crosses require holes halfway along the cell edges.
For each letter, multiply its count by the combined distance, the number
of strands and `1 + reserve/100`. Divide by `100 D` for total single-strand
metres. Divide that length by the number of usable strands in a bundle for
the corresponding bundle length. Each displayed length rounds up separately
to a hundredth of a metre. Counts include every cell once. The estimate
assumes short continuous rows. Isolated colors can need much more thread
for tails and carries. Fabric thickness, tension, border and finishing are
unmodelled. Starter values for reserve and pace are adjustable examples.

Minutes equal 60 times the cell count times the number of front strokes per
cell divided by strokes per hour. Use pace rounds the swatch rate to a whole
number. The displayed duration rounds up to whole minutes.

## Verification

Run from `demo/sewing_patterns/` with Lean 4.19.0, Julia and Node.

```sh
lean Stitch.lean
lean Genres.lean
lean Knitting.lean
node tests/samples.mjs | julia --startup-file=no check.jl
cd ..
npm run test:sewing
node_modules/.bin/playwright test sewing_patterns
```

[Stitch.lean](Stitch.lean) proves bounds for eight blend targets, both opacity
endpoints, bounded composition for arbitrary finite stacks and safe indexing
for nonempty palettes. It proves cell conservation by partition and across
all slots, uniform integer cost conservation and monotonic reserve scaling.
For two lists of before/after colors, the layer proofs bound the difference
count and characterize zero change and maximum edge contrast. When the rows
and columns enumerate the same cells, each changed cell can add at most
four contrasting edges. The threshold proofs reject zero changes and reject
full isolation for a positive grid and a cap below 100%. The remaining proofs
cover the seven-layer addition bound and gauge rounding. Replay assumes a pure
sampling function. These theorems do not verify
JavaScript execution, trigonometry, floating-point rounding or physical usage.

[Knitting.lean](Knitting.lean) proves reversal is an involution for positions
inside a row, face inversion is reversible, and splitting positive gaps
at a positive interval preserves their length and bounds each span.
For a nonempty intarsia row, the panel count equals one plus the color
changes. In the two-yarn transition, a slip requires an interior needle,
the other shade below and a run of less than two prior slips. The next
pair must work that needle. Two passes count every position twice across
the worked and slipped sets.

[check.jl](check.jl) independently recomputes 960 blend cases and checks
histograms, thread and time against 72 JavaScript charts. For four single
spirals it also regenerates every letter from the seed. Other motifs use
the JavaScript cells as inputs. Another 24 cases check the siteswap landing
permutation and ball count, visit every tiled cell once and recount threads.
Julia also checks the row and column sums and landing permutations for 18
additional number grids and checks 88 palette counts using binomial coefficients
and factorials for every palette size and number of locked slots. Eight
knitting fixtures cross-check gauge, yarn, time, isolation, omitted-layer
differences and the four-edge bound.
[check_paths.jl](check_paths.jl) reconstructs 32 flat, circular, intarsia
and mosaic paths from generated cells and slip masks. It checks catches,
peak panel counts, pair rules, active yarn and per-color metres.
Node tests pin a small v1 chart. Browser tests compare printed symbols with
the generated grid and exercise duplex layouts. The Lean results concern
the base model. The overlays and print layout have executable checks.
Score tests cover seed replay, solo rotation, meter, entry patterns, pitch
sets, moving roots, common tones, pauses and parameter bounds. Blend tests
check slider independence, rhythmic displacement, harmony, form, chart
themes and replay. Browser tests compare two rendered blends at the same tempo.
Clarinet tests check tuning, harmonic balance, beating, cavity focus, noise
and transient decay. They compare score events across settings. Browser tests
check mixed and extreme settings through the radio graph, compare zero
depth to Legato and exercise the preview. They render a full piece
in an offline audio context to compare side and mid energy and check peak
amplitude, echo decay, silence with nature muted and return. Separate
renders check pan locks, reflection timing, room decay and fades. They also
isolate the six nature layers and check the background across transitions.
Muting the five instruments and the nature bus silences the output.
The audio tests compare the open handpan attack and tail with Grip Algebra,
measure the shift in djembe resonance and check a full free passage with
maximum effect trims. Additional renders check all seven collective textures,
bass pitch during a glide and the phase of a panning drone across a bar line.
Fader tests cover continuity, speed limits, feedback recovery and rare
drops. Browser tests measure a level sweep against a steady tone and check
the moving readouts, manual controls, pause and resume.
Canvas tests cover garment masks, transparent selection, text and numeral
merging, moving and resizing, duplicate tiles, touch, drag cancellation,
recipe replay and printing.
Fitting tests check depth, seams, panel selection, projected colors, touch
and keyboard controls, zoom, invalid input and the return to a flat chart.
Delivery checks stage the studio files (357 KiB ceiling including knitting, geometry, the gallery and radio) and shared game,
percussion, schedule and zine files (100 KiB ceiling) with separate size and timing reports.

## Sources and rights review

[Radio data credits and licences](genre-credits.html) travel with the demo.
The bundled tag statistics are for noncommercial use only under CC BY-NC-SA
4.0. The archive play ranks use CC BY 4.0. Preserve the separate notices
when sharing the radio. See the [data exception](../../LICENSE).

Reviewed 2026-12-27. The motifs, palette values, thread rendering and icons
are drawn here in code. No chart scans, vendor shade databases, imported
artwork, external fonts or runtime packages are bundled. The original software follows
the [repository license](../../LICENSE).

- The Met marks its [Log Cabin, Straight Furrow quilt](https://www.metmuseum.org/art/collection/search/13901)
  public domain. The demo studies diagonal light and dark strips with its own
  formula. The other repeats and dye effects are original constructions.
  The [US Copyright Office, chapter 900](https://www.copyright.gov/comp3/chap900/ch900-visual-art.pdf)
  distinguishes common shapes from creative arrangements. No blanket public
  domain claim applies to modern charts or generated arrangements.
- The Royal School of Needlework describes the [cross stitch return row](https://rsnstitchbank.org/stitch/cross-stitch)
  and the [vertical reverse of half cross](https://rsnstitchbank.org/stitch/half-cross-stitch).
  The length and speed assumptions above are specific to this calculator.
- A limited screen compared claim 1 in each linked publication. This app
  omits the physical tracing sheet of [US5263862A](https://patents.google.com/patent/US5263862A/en),
  the bitmap capture workflow of [CN104700349B](https://patents.google.com/patent/CN104700349B/en)
  (translated text), and the combined-color candidate search in
  [US20200399804A1](https://patents.google.com/patent/US20200399804A1/en).
  It has no sewing mechanism as in [US5740748A](https://patents.google.com/patent/US5740748A/en)
  or actual thread sensor and feedback adjustment as in
  [US20220106720A1](https://patents.google.com/patent/US20220106720A1/en).
- The system and method claims in
  [EP3978673B1](https://patents.google.com/patent/EP3978673B1/en#claims)
  describe measuring actual needle thread consumption during embroidery
  and adjusting consumption. The [estimator](estimate.mjs) calculates
  supplies from the design and settings. It has no thread sensor or machine
  control loop.
- [WIPO explains territorial limits](https://www.wipo.int/en/web/patents/faq_patents).
  This screen leaves other claims, patent families, current legal status and
  jurisdiction-specific freedom to operate unresolved. Recheck active claims in
  intended markets before relying on patent clearance.
