# Gravilator

Serve the repository root with `python3 -m http.server 8765` and open
[the studio](http://localhost:8765/demo/gravilator/index.html). The static
page runs locally with no build step. It uses the site's
[Holding Topology sign function](../../pages/20260819100800_grip_algebra/holding.js).

## Replay a puzzle

The [siteswap games](../siteswap_games/README.md) open a new editable
score under Imports. A link contains a bounded pattern or four routing
columns. The studio creates the score locally. An invalid puzzle link
leaves the current scene available.

- [531](index.html#siteswap=531) uses the usual held-two convention.
  [42 with a thrown two](index.html#throws=42) uses the same timing
  as Observer. Solo links accept 1–14 decimal heights and 1–7 balls.
- [Two jugglers](index.html#passing=10.01.10.01) alternate passes and
  self throws. Each dot-separated beat lists receivers in sender order,
  numbered from zero. Each beat permutes the same two to four players.
  The studio creates two hands and three labelled balls per player.
  Each beat lasts 0.36 seconds. A flight lasts 0.90 seconds, followed by
  0.18 seconds of dwell. The loop closes when the routing phase, hands
  and labelled balls return together. The display uses fixed hands and
  separate depth lanes. It does not certify collision-free human passes.

## Generate a score

Generate adds a separate draft. Choose another score to return to earlier
edits. Save a draft as Ruby, Elixir or JSON before closing the page.
The arrow beside Generate opens the pattern, inventory and seed controls.
On narrow screens it also reveals Numerology and Cosmology.

Leave Seed empty to draw from the browser's random source throughout
generation. Enter an integer from 1 to 2147483646 to repeat a draw with
the same generator version and settings. Shuffle current mix
takes the preview's ordered list of 1 to 20 types, applies a Fisher-Yates
shuffle, then uses the selected motion settings with Free numerology. A shuffle can
return the original order. To replay a seeded shuffle, start from the
same input order.

### Draw within a collection

Choose a collection and use the button at the top. Open the arrow beside it
to lock parameters or enter a seed. Each draw opens a separate editable
score in that collection. Select an earlier draft to go back.

- Spins → Draw petals combines one hand orbit with a rotating poi, club,
  ring or pipe. Choose 2–8 petals, inspin or antispin and a plane.
  With hand direction D = ±1 and petal count N, the prop turns
  D × (1 + N) for inspin or D × (1 − N) for antispin. Edit the hand's
  `circle` in metres and the two `angle` values in degrees to reshape
  and rotate the trace. Paths shows both curves. Trails follows the poi
  head or the centre of the rigid prop. For a held club, ring or pipe,
  specify `angle`, a plane and nonzero turns to spin around the grip.
  The grip is on the club handle, the ring rim or the end of the pipe.
- Cascades → Draw poi offers a three-poi cascade and two versions of
  `53`. Continuous assigns a direction to each poi. Reverse in hand
  assigns +0.5 to the three and −0.5 to the five. Watch the braking
  and return labels as the signed angular speed passes through zero.
  Keep the same seed and switch Catch between Early, Standard and Late.
  The release grid stays fixed. Early shortens the flight by 0.03 s for
  `3` or 0.02 s for `53`. Late adds the same amount, lowering the catch
  and shortening the dwell. See [Drive, support and limits](#drive-support-and-limits).
- Body turns → Draw turn samples a sequence and signed spins. Choose a
  specific sequence to vary the spins alone.
- Hands → Draw hands varies the tempo and leading hand of a chosen
  sequence or picks one of the [hand studies](#hand-paths).

### Driven flowers

In Spins, open Inspin flower or Antispin flower. Each loop starts
from rest, reaches a steady angular rate and brakes to rest. Draw
petals with the same seed to compare Arm and torso (`drive: :body`)
and Lock torso (`drive: :arm`). The first leans the upper body with the
wrist. The second keeps the shoulders in place. Both preserve the
prop path. The two uniform geometry examples retain the constant-rate
construction for comparison.

The two rotating radii specify the target centre. The [drive](drive.mjs)
differentiates this path in seconds. With centre acceleration a and
downward gravity vector g, the required applied force is F = m(a − g).
A poi cord can only pull. Its grip is one length from the head along F,
so the actual hand path can leave the nominal circle and even its plane.
Forces shows weight and tension. A rigid grip stays on the hand circle.
With r from grip to centre, its couple is Iα + r × F, using a thin hoop
for a ring and a uniform rod for a pipe or club. The grip readout gives
the signed component along the spin axis.

Shoulder load is the magnitude of the grip couple plus the moment of F
about the shoulder. It excludes the arm's own weight and inertia.
This inverse calculation estimates the effort required by the chosen
path. It does not predict muscle forces, fatigue or whether an edited
path is achievable. Use a pendulum scene to let the poi swing freely.

### Two hands, unequal radii and depth

Open Spins → Draw petals. Set Right prop to Poi, Right petals to 4
and Right spin to Antispin. Pick Ring, 3 and Inspin for the left hand.
Try Front, seed 23, right radii `13, 7, 11, 8`, left radius `9` and
depth wave `3.5`. The draw panel uses centimetres. Turn on Paths and
Forces, then orbit the view to see the motion normal to the plane.

Each hand completes one orbit during the same start, cruise and brake.
Four alignments against three make a 4:3 rhythm in loop phase. Varying
radius alone changes the shape, not the clock. Each side can have 2–8
petals. Leave Left prop off for a solo. One number sets all radii. A
list sets them in order and chooses the count when it is unspecified.

Scores use metres. Each hand has a `circle` and may have a `radii` list
starting at that value. List entries give the nominal hand radius at
each alignment. The projected centre then lies one additional lever
or cord length outward. A seventh-degree blend joins adjacent radii
with zero first, second and third derivatives at the joins. A signed
`wave` adds sinusoidal displacement normal to the plane. Its velocity
and acceleration enter the same force calculation as the radial change.
A flexible grip can move away from the nominal radius.

The generator searches a short list of lateral and vertical placements.
If none passes, the editor keeps the previous score. Reduce the sizes,
change the plane or choose closer rhythms. Manual edits never move
anchors automatically. Both paths use the same [clearance check](clearance.mjs).
The model allows a shoulder-to-grip distance of 0.10–0.695 m and
limits wrist and elbow displacement to 6 m/s between ticks, with a
rounding allowance. These are simulation settings, not measured human
limits. One retained prop occupies each active hand.

The check requires a separating projection for the swept capsules
between adjacent 0.01 s samples. It tests opposite arms and equipment,
cords, wrists and forearms against the body, and props against the
floor and body. A ring also has a thin bounding slab. A prop can touch
its own grip. The nearest 10.5 cm of that forearm is excluded for the
handle and cord, but the poi head is tested against the full forearm.
The test can refuse a near miss. It covers the linear sweep of these
proxies, not the exact curved mesh motion between samples, attached
decorations or all anatomical joint limits.

From `demo`, run `npm run verify:flowers` with Z3 on PATH. The
[solver checks](../../pages/20260819100800_grip_algebra/analysis/studies/checks/flowers.mjs)
prove real-arithmetic properties of timing, interpolation, 3D acceleration,
force balance, two-link reach, quantization and swept separation.
The file separately enumerates all count and spin pairs for a fixed
club/ring fixture. The [runtime tests](tests/duet.test.mjs) compare
rendered grips and numerical accelerations and exercise rejected scores.
The proofs concern the mathematical model. They do not establish full
equivalence of JavaScript floating-point execution, UI or rendering.

For related work see [VisualSpinner3D](https://infiniteperplexity.github.io/visual-spinner-3d/)
for multi-prop hybrids and DrexFactor on
[polyrhythm hybrids](https://drexfactor.com/weirdscience/2013/04/25/linear_extension_companion)
and [toroids](https://drexfactor.com/weirdscience/2014/05/13/mathematical_approach_classifying_poi_patterns_using_trigonometry_model_toro).
The depth wave translates a fixed plane. A toroid with a continuously
rotating plane would require a different orientation law.

### Catch preparation

Open Hands → Backcrosses. Select ⅒× speed. In Scene choose Scene →
Catch preparation. Compare Prepared with Late (advanced) five ticks
before the first catch, at 0.37 s. The same choice is available when
drawing a hand study or body turn. It has no effect on a retained weave.

Prepared is the default. The wrist starts matching the predicted grip
velocity up to 0.21 s before contact in keyed throws and 0.19 s in
body turns. The under-leg path reserves room for the lifted knee.
Late (`approach: :late`) leaves at most 0.09 s for the final approach.
This changes preparation, not the scheduled catch time. The Early and
Late options in Cascades change flight duration instead.

The planner shortens the transition where the neighbouring key, guided
poi stroke or sampled shoulder reach leaves less room. It aims to stay
within 0.675 m of the shoulder. This is a soft target. Positions specified
by the score remain fixed even when an edited route exceeds reach.
Both modes follow the same ballistic flight. No random tremor is added.
During playback the figure and the moving props use the same fractional
tick for these throws when collision response is off. Step and the
holding strip retain the 0.01 s clock.

The [approach checks](../../pages/20260819100800_grip_algebra/analysis/studies/checks/approach.mjs)
cover the contact and key joins, the jerk cost of an isolated velocity
correction and a bounded comparison of the two modes. From `demo`, run
`npm run verify:approach` with Z3 available. The [motion tests](tests/approach.test.mjs)
measure the third difference of wrist and elbow positions across a loop.
This is a kinematic measure of smoothness. The model does not estimate
muscle recruitment or joint stress.

### Full drop and recovery

Open Recovery and press Play. Jump to Drop, Floor, Pick up or Restart.
In Foot lift to cascade, Roll, Lift and Kick show the transfer at the
feet. Try ¼× speed and orbit the view to see the clearance. Draw recovery
chooses a restart and surface from the seed. Pick either or both in
Generation settings, or edit the current score in Scene → Scene.

- Stand then cascade collects A, B and C, straightens and throws A.
- Cascade while rising throws A from lower down while the torso is
  still moving. Both routes use the same release and pickup times.
- Foot lift to cascade collects A and B by hand. The left shoe rolls C
  to the right shoe. The toe scoops C up and the knee lifts. At 8 s the
  right foot releases C towards the left hand. A launches at 8.4 s,
  C arrives at 8.8 s and leaves the left hand again at 9.2 s.

Use `recovery: :stand`, `:rise` or `:foot` with the supplied 12 s
three-ball rig. The compiler builds the repeated crossing throws, three
misses and pickup events. The ground is y = 0. A ball on the floor,
bouncing or rolling against a shoe counts as free. A ball carried on the
foot counts as held from 7.75 s to 8 s. The three balls remain active
throughout, so the floor interval reads α. The scheduled arrivals include
the time on the ground. The two-ball hand uses separate ball centres.

The following floor choices apply to these missed throws only. They are
illustrative parameters. The prescribed hand and shoe paths take over
at pickup. General collision response is disabled for this score.

- `floor: :mat` stops each ball on impact.
- `floor: :spring` rebounds vertically at 36% of the incoming speed per
  impact. Rebound speeds at or below 0.04 m/s are discarded.
- `floor: :viscous` slows the descent over the last 0.15 m with linear
  drag at 48/s and a rigid base. Horizontal travel ends at the planned
  impact location. There is no buoyancy or fluid simulation.

For a future water, liquid or gas study, specify the volume occupied by
the medium separately from the contact surface. Measure sinking or
floating, drag on entry and exit, drift before pickup and whether the
planned grip can still reach the ball. A drifting target requires
replanning the pickup.

The [recovery checks](../../pages/20260819100800_grip_algebra/analysis/studies/checks/recovery.mjs)
cover ballistic endpoints, bounce and drag bounds, the double grip and
the overlapping foot and hand throws. Run `npm run verify:recovery` from
`demo`. The reach and full-loop distance tests sample the motion.
The model prescribes balance and foot contact. It does not solve friction,
ground reaction forces or every possible body collision.

### Hand paths

In Hands, try Mills Mess and step through the six beats. The hands
exchange levels while the three balls keep their identities. Compare
the steady cross in Cross-hand cascade with the opposing levels in
Under hand and Over hand. The three-beat weave moves both hands across
the body with two retained poi. Factory carries a ball across the top
and drops it from rest. Under leg times the knee lift to the release. Compare Behind the back
and Behind the head with Back under shoulder, where the hand sweeps
around the side before throwing from behind the torso.

For Froggy cascade (`fold: 1`), press 3 in the viewport. The torso
folds forward about the hips. The wrists pass between the bent legs
and throw on the rear side (+Z). Press 1 to look along the throws'
depth axis. Draw hands can mirror this sequence and change its tempo.
The named paths are motion studies. In particular, Seb’s Mess study
reverses and vertically reflects the Mills sequence as an approximation.

In Scene select a plain hand, seek past zero and choose Keyframe.
Edit the new grip's position and apply. Add more keys to combine
levels and crossings. A hand's initial position supplies the key at
zero and closes the loop. Each later time must be distinct for that
hand, in hundredths of a second and inside the loop.

```ruby
Gravilator.scene(duration: 2, turn: :still) do
  hand :L, at: [-0.3,1.3,-0.3]
  hand :R, at: [0.3,1.3,-0.3]
  grip :L, at: 1, position: [0.2,1.5,-0.4]
  grip :R, at: 1, position: [-0.2,1.2,-0.3]
  ball :A, hand: :L
  ball :B, hand: :R
end
```

Grip keys use quintic interpolation in body coordinates. Adjacent spans
share position, velocity and acceleration. For ball throws
the wrist matches the incoming and outgoing ballistic velocities in
room coordinates. A local correction on either side of contact preserves
the keyed positions, including at the seam. The elbow follows the
shoulder and wrist with two 0.35 m segments within reach.
Grip keys exclude release points, circle drives, simulated pendulums
and diabolo sticks on the same hand. Use `turn: :still` for a standing
figure with L and R hands. Add `raised: 1` for knee lifts.
The paths do not enforce joint limits or full body clearance.

### Direct a draw

Try Siteswap sequence, 8 beats, Exact mix, 2 balls and 1 club. Set
Temperature to 0, select Include under All held, enable Mix in
manipulation and enter seed 411. Choose Generate score. Read the two
words in the caption, then check the κ column in the full loop row.
Choose Avoid and generate again to compare the same releases.

- Props sets the total from 1 to 20 or lets the generator choose.
  Choose types restricts the draw to the checked types, with repetition.
  Exact mix takes a count for each type and displays their sum. The
  total must be between 1 and 20. Mirror needs pairs with at most one
  unpaired prop. A failed draw keeps the editor and selections intact.
- Free movement gives each prop its own path. The default combination
  of Auto beats, Either and temperature 100 retains the original draw
  with varied routes and assemblies. Setting a beat count, lowering the
  temperature or choosing a grip constraint uses individually timed paths.
- Siteswap loop repeats one word. Siteswap sequence connects two
  different rhythms. Beats sets the total length of the written pattern,
  1–16 for a loop or free movement and 3–16 for a sequence. Auto chooses
  4–12 for directed patterns. A word can contain a shorter repetition.
  Playback repeats the whole pattern until prop labels and hands return.
- Temperature runs from 0 to 100. Lower values reduce spin, hand travel
  variation, camera angles and the number of sources and background meshes.
  Higher values allow more exchanges of landing slots, wider exchanges
  and more varied free timing. A sequence still changes rhythms at zero.
  Colours, materials and other independent scene choices can still vary.
- Mix in manipulation adds travel from catch to release. Alternating
  throws can share two moving hands. Packet launches and early collection
  use separate grip paths so simultaneous catches can move independently.
  A lone throwable with Avoid turns in flight because it has no carry time.
- All held uses the studio's κ measurement. Include collects the props
  before the pattern repeats. Avoid keeps at least one prop in flight
  at every tick, using immediate rethrows when necessary. Either leaves
  the result open. Poi and diabolos remain held and move alongside
  the siteswap. A siteswap or Avoid needs at least one throwable prop.
  Simulated pendulums restart from their initial conditions on replay.

The [pattern generator](generate/pattern.mjs) permutes landing slots
within each word. Both words restore the same set of occupied slots,
so their transition preserves the inventory. Brackets mark simultaneous
throws. When a labelled return would exceed 120 beats, the generator
uses packets that return at each word boundary to bound the editable
score size. Generated twos are live throws. Most catches occur half
a beat before the next release. Include advances any flight crossing the
repeat boundary to leave at least half a beat with all props held. The
word records release order and destinations. Exact flight durations
are in the score. The timing model imposes no human grip capacity.

### Numerology and playback

Numerology uses the [number engine](../holding_numerology/src/engine.mjs)
when creating the score.

- Free draws from all ten types with replacement, with equal probability
  per type. Auto chooses a count from 1 to 20.
- Digit root adds digits repeatedly until one remains. It uses the seed
  or a fresh positive number. Prime draws a prime up to 19. Both set
  the Auto count, scene duration and throw offsets. A fixed count
  overrides only the count. In directed patterns the pulse influences
  the beat duration and automatic pattern length.
- Mirror reflects the type sequence. Each prop has its own settings.

The original draw samples four hand layouts, fixed routes or moving grips,
poi drives, paired sticks, up to two animated meshes, three lamps and
three sources. It varies materials, gravity, lighting, trails and camera,
fitting the camera to the motion before adding framing offsets. Each
throw route returns to its starting hand. A simulated poi resets at the seam.
Props can cross or overlap. Use Closest approach to inspect a draw.

Cosmology changes the preview during playback. Solar, Lunar, Storm and
Drift use an accelerated [court sky](../../pages/20260819100800_grip_algebra/court_weather.js)
with a random or seeded start. They vary the background, key and ambient
light and playback speed. Pause freezes this clock. Off restores the
score lighting and selected rate. Saved programs, GLB files and the grip
analysis use the unmodulated scene.

### Poi spins

Open Generate settings, choose Poi spins under Pattern, then select a
route. This mode supplies the hands, props and timings. Switching back
to Free movement restores the inventory and numerology controls.
Each draw creates an editable score.

- Choose `534 · by height` or `53 · by height`. With every field set to
  Either, seed 2 gives the [Cascades](#cascades) version with 3 up and
  5 down. In `534` the 4 keeps the original upward turn. Seed 6 flips
  only the 4. Both appear in Cascades under `3 up 5 down` with the
  suffixes `4 up` and `4 down`. To compare two versions directly, fix Throw 5 to Down
  and Throw 3 to Up and use seeds 1 and 2 for the remaining choice.
- Choose a route by poi to keep a direction with A, B, C, D or E
  across changes of hand. Wallplane signs refer to the unrotated
  front view. Positive is anticlockwise. The two side routes use
  positive for forward. Either half allows both no-beat directions.
  Any spin allows both signs of 0.5, 1, 1.5 and 2 turns in flight.
  The whole-turn options include a full turn in hand to keep moving.
- The four-poi fountains use alternating `4` or simultaneous `(4,4)`.
  In each case the receiving hand is the throwing hand. For simultaneous
  crossings choose `(4x,4x)`.

The draw counts labelled assignments. Multiply the number of choices
at each position, using 1 for a fixed choice, 2 for either half and
8 for any spin. With three, four or five independent directions this
gives 8, 16 or 32 assignments. Allowing all eight spins at every
position gives 512, 4096 or 32768. The by-height modes have 8 or 4
assignments because a repeated height always takes the same direction.

For a total of N assignments, seed s indexes `(s-1) mod N` with the
first field changing fastest. Successive integer divisions by each
field's size recover the remaining choices. Thus seeds 1 through N
visit the entire product once. A blank seed draws a uniform index.
The [exhaustive check](tests/check-poi-spins.mjs) compiles each maximal
grid and compares the spins actually flown. Run
`node demo/gravilator/tests/check-poi-spins.mjs` from the repository root.
There are `8³ + 7 × 8⁴ + 8⁵ + 2³ + 2² = 61964` route and spin
assignments. Two settings can yield the same motion. This count includes
neither changes to the camera nor physical feasibility constraints.
It is separate from the unrestricted Free recipe count below.

### What the counts mean

Open the totals under the generation settings. Counts describe the
selected size and numerology before fixing a seed. In Free mode, for
`n` props and `k` types, the number of unordered selections with
repetition is `C(n+k-1,k-1)`. The number of ordered type sequences is
`k^n`. Auto sums over the allowed sizes. For Mirror, count pairs with
the multiset formula and multiply by `k` for an odd centre. The first
`ceil(n/2)` slots determine the mirrored sequence. A draft caption
counts all distinct orders of its original mix, including orders
outside Mirror, as `n! / product(m_i!)` for type multiplicities `m_i`.

For a restricted draw, k counts only permitted types. When a throwable
is required, subtract selections made entirely of poi and diabolos.
Exact mix has one combination, with the distinct orders of its pairs
in Mirror. The exact Free recipe total appears for the original
unrestricted movement settings only. It uses integer arithmetic on the
[draw domains](generate/catalog.mjs). Alternatives add, independent
choices multiply and ordered lists sum the powers for allowed lengths.
Let `S` count scene, mesh, lamp and source settings, and `P` count the
alternatives for one prop with its motion. The contribution for size
`n` is `4 * S * P^n * 2^(n-1)`. Four layouts are available and only
the first prop is always visible. This finite grid counts choices.
Some recipes produce the same score or image, for example when no
throw uses the chosen layout. Branches with more parameters have more
recipes. The draw samples types equally, so recipes are not equiprobable.
A fixed numeric seed selects just one result for a given configuration.

## Work in 3D

Select Depth pass and open Scene. Follow one ball from the near hand to
the far hand, then toggle Perspective to Orthographic. Drag to orbit,
Shift-drag or enable Pan to translate, and use the wheel, pinch or zoom
buttons to change distance. The arrow keys rotate the focused viewport.
Shift and the arrows pan. Use 1, 3 and 7 for front, side and top, 5 to
toggle projection and Home to fit. The same camera works in Patch bay.
On touch screens, scroll outside the viewport.

Click a surface to select it or use Scene collection. Choose Move, Rotate
or Scale, then drag a coloured axis. The axes control individual position,
Euler angle or scale components. A ball's translation changes its grip
offset for all flights. Moving a hand with the handles also moves its
release point. Move a poi by its pivot. Use the fields and Apply changes
to set exact values or edit flight times and physical parameters. Undo
and Redo operate on scene edits within the current draft. Deleting a
ball removes its throws and deleting a mesh removes its keys.

New scene opens a separate draft. The included cube is scenery. Add a
prop to the hand or select the cube and set a keyframe on the timeline.
Change time, set another keyframe and edit its transform. The diamond
buttons jump to keys. A mesh with no key at zero starts with its base
transform. Each keyed transform defaults omitted components to the base.
Interpolation is linear in position, Euler degrees and scale, including
the final interval back to zero. Spin adds degrees per second and may
leave a discontinuity at the seam. The timeline samples every 0.01 s.

```ruby
Gravilator.scene(duration: 4, lens: 32, yaw: 20, pitch: 12) do
  mesh :Gate, shape: :ring, position: [0, 1, 0], radius: 0.5
  key :Gate, at: 2, position: [0, 1, -1], rotation: [0, 60, 0]
end
```

A scene accepts up to 32 meshes, each with a distinct name. Shapes are
sphere, box, ring, cylinder and club. Radius is the unit mesh multiplier
in metres, before scale. The unit box and cylinder are two units tall
and the club is four. Surface controls also apply to balls and poi.
Use six hexadecimal digits for color or background, for example
`color: "ff875a"`. Set visible to 0 or 1. Visibility and materials do
not change the simulation. Meshes have no grip identity. With no props
the sign is ∅ and the sampling comparison is hidden.

Select Scene in the collection to edit world and camera settings. Set
`trail` in seconds from 0 to 3. Trails stop at the beginning of a finite
score and repeat across the seam for cyclic scores. Axes hides or
shows the compass. With simulated pendulums, Forces shows weight in orange and tension
in mint. The arrows are projections onto the camera plane. The largest
force magnitude in the frame sets the scale before projection. A slack
cord contributes no tension. These arrows omit drag and impact impulses.

Use `near` and `far` in metres to clip the camera view. Near defaults to
0.01 m. Far adjusts to the camera unless specified. The same planes
apply to picking and export.
Save view to score records target, distance, yaw, pitch, lens and projection
in the Ruby or Elixir source. Otherwise the view is temporary. The camera
looks down local negative Z. For viewport height H, lens f in mm and a
24 mm vertical sensor, the perspective scale at camera depth D in metres
is Hf/(24D) pixels per metre. Orthographic mode substitutes the target
distance for D. The [camera](space/camera.mjs) and [renderer](space/render.mjs)
use the same axes and clipping planes. The WebGL 2 renderer uses
indexed surfaces, a depth buffer, per-pixel lighting and projected key shadows.
Without WebGL the [software fallback](space/software.mjs) uses the same
geometry and projection with flat shading and triangle sorting. Intersecting
surfaces and near-plane clipping can be less accurate in that mode.

### Lighting

Choose Depth pass and open Scene. Choose Rose or Ice to edit a light.
Select Lighting for the built-in key and ambient fill. Change a field
to preview it. Apply changes writes to the score. Discard preview or
switch selections to return to the saved settings. Drag a light marker
by its axes to commit a move. Undo restores the previous score.

```ruby
Gravilator.scene(duration: 2, power: 0.3, ambient: 0.1, shadows: 0) do
  mesh :Pearl, radius: 0.35, color: "ffffff"
  light :Rose, type: :point, color: "ff7257", intensity: 1, position: [-1, 0, 1]
  light :Ice, type: :spot, color: "69cbff", intensity: 2, position: [1, 1, 1], direction: [-1, -1, -1], cone: 30
end
```

Add up to eight named lights. Each takes a six-digit sRGB color, intensity
from 0 to 10000 and `visible` set to 1 or 0. Ambient adds uniform fill.
Directional uses parallel rays. Point and spot lights use inverse square
falloff with a minimum distance of 0.1 m in the preview. A spot fades
over the outer fifth of its half-angle (`cone`, 1 to 90 degrees).
The selected spotlight shows its cone. Light markers are editing guides.

A named light's `direction` follows its rays. The scene's existing
`light` vector points toward the key source. Set `key_color`, `power`
and `shadows` for the key and `ambient_color` and `ambient` for the fill.
Set both powers to zero to use only named lights. Only the built-in key
projects floor shadows in WebGL.

### Continue in Blender

Export 3D downloads a [binary glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)
scene. In Blender use File → Import → glTF 2.0. The export includes
visible meshes, materials, the current camera, active directional, point
and spot lights and
sampled transforms at 100 Hz. Set the frame rate to 100 before importing
to place each sample at an integer frame. Frame zero starts the score.
For a loop, exclude the closing endpoint from the playback range.

The export bakes trajectories. It does not carry the patch graph,
physics constraints, viewport guides or an editable score. World colour,
gravity and combined ambient RGB are scene metadata. Shading can differ in
other renderers. Keep the score or patch to edit the simulation. Use
Blender for mesh editing, rigging, additional lights and rendering.
The browser does not import Blender projects.

## Patch a loop

Choose Patch bay. Drag between sockets, or tap an output and an input in
either order. Enter and Space also select sockets. Escape cancels. Drag
a title or use its arrow keys to position a node on a wide screen. Narrow
screens stack the same nodes with the source beside each connected input
and a compact transport above them. Change gain or disconnect under Cables
and gain. Replacing an input leaves the other destinations intact.

- Try 531 and change one cell. Set Window to the number of juggler beats
  to sample before the controls repeat. Patched 441 reads cells 1, 4 and 3
  of 4014. Ping-pong plays the interior cells in reverse on its way back.
- Connect the divided clock to Steps, or use Random for a seeded walk.
  Breathe uses a triangle wave to change dwell and tempo in opposite
  directions. Add a Scope and connect it to the same source to see the
  sampled values. A Mixer adds its inputs and bias, clipping at ±12 V.
- Switch between Sign, Held and a named gate. Each beat button seeks to
  the corresponding release or rest. Orange marks a changed request.
  Swing lab and Early catch are worked examples in the
  [Toss Ornament study](../../pages/20260819100800_grip_algebra/analysis/studies/ornament.md).
- Save patch downloads a versioned JSON graph. Load patch restores that
  graph. Undo and Redo include presets, edits and wiring. Edit as score
  adds a separate Ruby draft for the current loop, including repeated
  throws needed to bring the named balls back to the same hands. A score
  export contains the resulting motion and carries no editable cables.

### Play the controls

Choose Live controls and start playback. Slider changes dwell from a base
of 15 percent by five percentage points per volt. Toggle adds 50 beats per
minute through a cable with gain 0.5. Press E or choose Perform to lock
wiring and placement while you play. Drag a numeric label up or down to
adjust it. Hold Shift for finer motion. A drag takes one Undo. Live edits
keep the playhead within the updated loop.

On a title, Space plays or pauses. Period or the clock's Bang button steps
one beat. Tap or drag a Scope to seek. With the Scope focused, arrow keys
move 0.01 s, Page Up and Page Down move 0.1 s, and Home and End jump to
the limits.

### Wire with the keyboard

- Press E to leave Perform. Focus a socket and press Enter or Space.
  Arrow keys cycle through compatible sockets. Press Enter to connect,
  Escape to cancel or Delete on a connected input to unplug it.
- Press N or / in the patch, or choose Type node. Type `slider 4` and
  press Enter. Selecting an input first connects the new slider to it.
  Slider covers 0 to 12 V in steps of 0.1 V. Toggle switches between
  0 and 10 V.
- Try `steps 441`, `toggle 1`, `constant 3`, `mixer -1`, `lfo triangle 8`,
  `random walk 6 37` or `scope`. Arguments follow the field order on each
  node. Omitted values use defaults. New Steps, LFO and Random nodes take
  the beat clock unless you supply another clock connection.
- Shift-click titles to select a group. On a wide screen, arrow keys on
  a title move the selection by 16 pixels, or one pixel with Shift. D
  duplicates the selection with its internal cables. Delete or Backspace
  removes it. Keep the single Clock and Juggler out of these selections.
- Use Ctrl+Z or Command+Z to undo a patch edit. Add Shift to redo.
  Text fields keep their normal editing shortcuts.

The [graph](patch/graph.mjs) adapts the two Toss Ornament prototypes. A
clock drives a fixed inventory of one to six balls on alternating hands.
Choose a ceiling up to 12. Each trigger takes one sample from the
modulators. A disconnected clocked source reads zero. Height rounds to
the nearest beat per volt. Dwell modulation adds five percentage points
per volt to a two-beat hand cycle, bounded to 5–90 percent. Tempo adds
10 beats per minute per volt, bounded to 60–300. With a divided juggler
clock the base interval spans two or three clock beats. Swing cancels
in a pair. A three-beat interval retains one swing offset.

The [queue](patch/engine.mjs) rests when the current slot is empty.
Otherwise it chooses a free landing using the bend policy. Nearest breaks
ties down. Lower and Higher use the nearest boundary if no candidate
satisfies the requested direction. A held two skips the release. The
generator drops the transient and repeats the recurrent block until
labels and hand phase return. Timing uses actual scheduled gaps, with
dwell capped at 90 percent of the horizon. The clock rounds to 0.01 s.
Loops longer than 60 seconds cannot become scores. The previous loop
remains available while correcting an invalid edit.

The patch bay uses up to 16 nodes and 48 cables. Signals are virtual,
feed-forward and sampled at juggler beats, with grip and release
observations available to scopes every tick. There is no hardware or
audio output, dynamic addition or removal of balls during a loop, or
feedback from the juggler to the generators. Poi remain in Scores.

## Edit a score

Choose View in the editor toolbar to switch between Ruby, Elixir and a
read-only JSON preview. The check mark identifies the current view.
Switching leaves the playhead and camera in place. Switching back without
editing restores the original formatting. After an edit, switching
languages converts the latest draft. JSON shows the data that Save
writes to a JSON file. Return to Ruby or Elixir to edit.

Each example keeps its own draft and last valid preview until reload.
Restore example discards that example's edits. If a draft is incomplete,
fix the highlighted error or restore the original to use View and Save.

In Ruby or Elixir, put the cursor on a numeric argument or a coordinate.
The slider beside the editor shows its line and field. Moving it writes
the value directly into the score. Reset restores the value from when you
selected that number. Alt+Left and Alt+Right select adjacent numbers.
Alt+Up and Alt+Down adjust the selected value. Ctrl+Enter or Command+Enter
plays or pauses a valid score.

For throws, tap a release time to seek there and select its flight time.
The strip highlights simultaneous releases together. If a change makes
the score invalid, the last valid scene remains visible while you edit.

```ruby
Gravilator.scene(duration: 4, gravity: 9.81) do
  hand :right, at: [0.3, 1, 0]
  poi :p, hand: :right, length: 0.6, angle: 65
end
```

```elixir
scene(duration: 4, gravity: 9.81)
|> hand(:right, at: [0.3, 1, 0])
|> poi(:p, hand: :right, length: 0.6, angle: 65)
```

After `scene/1`, each pipeline stage takes a scene as its first argument
and returns a new scene. A single throw uses `|> toss(:a, ...)`. The converter collects
consecutive throws into a list of tuples. The 3D editor still lets you
select and edit each throw individually.

```elixir
scene(duration: 2)
|> hand(:left, at: [-0.3, 1, 0])
|> hand(:right, at: [0.3, 1, 0])
|> ball(:a, hand: :left)
|> tosses([
  {:a, from: :left, to: :right, at: 0, flight: 0.8},
  {:a, from: :right, to: :left, at: 1, flight: 0.8}
])
```

The [downloaded program](native.mjs) imports the functions once inside
`Score`. Its `tosses/2` folds the list with `Enum.reduce/3`, matching each
tuple against `{id, options}`. Each stage prepends one row at a time.
The final `rows/1` restores declaration order before JSON encoding.

The browser parses the declarative subset without evaluating host code.
Write one call or throw tuple per line. Use double-quoted names made of
letters, digits and underscores, or use Ruby symbols and Elixir atoms
such as `:right`. Quote the names true, false and nil. Use decimal
numbers, three-element coordinate arrays and # comments. Conversion preserves
the calls and comment text. It can change spacing and parentheses.

### Open and save scores

Choose Open or Save, then Ruby (.rb), Elixir (.exs) or JSON (.json).
Use the arrow keys to select a format, Enter to confirm and Escape to
close the menu. Save downloads a copy in the chosen format without
changing the editor language or draft. Fix any score errors before saving.

Open creates a separate draft and keeps the previous one in the library.
The file limit is 500 kB. Ruby and Elixir accept the editor's literal
score or the complete standalone program saved here. They preserve
comments. JSON contains the ordered score rows without comments and
opens as editable Ruby. Patch graphs and 3D exports have their own controls.

The browser reads scores without running uploaded code. To use loops
or functions beyond the editor syntax, save a Ruby or Elixir program,
edit it locally and run your own code. Choose Open and then JSON to load
the expanded result.

```sh
ruby gravilator.rb > score.json
elixir gravilator.exs > converted.json
```

For example, replace the scene in a saved Ruby file with this block, keeping
the builder and the final JSON output.

```ruby
score = Gravilator.scene(duration: 3) do
  hand :left, at: [-0.3, 1, 0]
  ball :a, hand: :left
  3.times do |beat|
    toss :a, from: :left, to: :left, at: beat, flight: 0.7
  end
end
```

In the saved Elixir file, replace the body of `Score.build/0` with
the following to generate the same three throws. The comprehension can
also filter beats or compute flight times. Import the resulting JSON for
an editable expansion.

```elixir
throws =
  for beat <- 0..2 do
    {:a, from: :left, to: :left, at: beat, flight: 0.7}
  end

scene(duration: 3)
|> hand(:left, at: [-0.3, 1, 0])
|> ball(:a, hand: :left)
|> tosses(throws)
|> rows()
```

## Explore the library

Choose Siteswaps and enter a word such as `531` in Find score. An exact
word takes priority over a substring such as the end of `97531`. Next score
opens the match. You can also search by name, for example Shower or Box.
The [shared collection](../siteswaps.mjs) covers 60 patterns for one to
seven balls. It reuses Cascade for `3`. Patch bay adds 39 presets for
decimal patterns within the six-ball limit, alongside the original nine.
Use Scores for simultaneous pairs, multiplexes and seven balls.

In these examples `0` leaves a hand empty, `1` is a quick transfer and
`2` stays in the hand. A pair gives the two hands simultaneous instructions.
An `x` changes the destination hand and `*` repeats with hands exchanged.
Brackets in a siteswap group actions in one hand. Compare `4` and `(4,4)`
to see the difference between alternating and simultaneous throws.

The [score builder](siteswaps.mjs) follows each ball until both the hands
and ball identities repeat. It allows half a beat for the catch before
the next action, using shorter beats for higher throws. It offsets the
new balls in depth for clearance. These are models of timing and routing.
Siteswap alone cannot specify a performer's arm path or guarantee reach.
The [checks](tests/siteswaps.test.mjs) compare schedules up to rotation,
hand exchange and repetition, verify catches and compare time in hand
against Holding Calculator at 25% dwell.

The 469 scores include [three recoveries](recovery-examples.mjs), [16 hand studies](hand-examples.mjs), [33 body turns](turn-examples.mjs), [66 cascade studies](cascades.mjs), [19 spin studies](spin-examples.mjs), 59 new siteswap scores, [nine equipment scenes](equipment-examples.mjs),
[five material studies](material-examples.mjs),
seven starting examples, [24 poi experiments](poi-examples.mjs),
[216 passing studies](studies.mjs) and [12 extreme ensembles](extremes.mjs).
Use Extreme to open Orbital foundry with 48 projectiles and 16 poi.
Try Pendulum wave for a row of 24 independent tethers, Tidal floor for
a ripple of 49 vertical throws or Cable loom for 10 shuttles weaving
across a curtain of 10 poi. The ensembles have 20 to 64 moving props.

Mixed selects 86 scores combining poi and throws. Passes cycles through
the [24 formations](formations.mjs) with Next score. Search within the
collection by title, formation, note or [release phrase](motifs.mjs).
All clears the filters. Each letter names a thrown prop, brackets group
simultaneous launches and a dot means a rest. The numbered route for A
refers to stations H0, H1 and so on. Each score opens as editable Ruby.

Large ensembles open with the prop list collapsed. Show props reveals
individual grips, speeds and tension. Names toggles the labels in the
viewport. The free and held totals count a poi by its handle, including
when its head is moving. Use Expand for a wider view.

The [distinctness tests](tests/library.test.mjs) compare the 216 compiled
passing studies in three ways.

- Compare the binary matrix of launches after removing rests, repeated
  periods, changes of origin, reversal and prop names.
- Compare the weighted, undirected graph of transfers between stations.
  Each station contributes a sorted profile of edge frequencies and
  neighbouring profiles. Divide frequencies by their common divisor.
  Different profiles rule out a relabelling or a repeated cycle.
- Project all transfers onto the floor and compare the sets of undirected
  segments, ignoring timing, height and repeated trips.

Each test distinguishes all 216 studies. At least 75% of each study's
throws travel more than 30 cm horizontally. At least two props are in
flight for at least half the study, measured on the 0.01 s grid. These
checks do not establish perceptual novelty, clearance or human feasibility.
The seven starting examples retain their simple experimental controls.

- Compare Cascade with Fixed hands using Closest approach. Their grip
  histories agree even though only one pair of paths intersects.
- Set Cascade to a 0.40 s interval and shift First snapshot by 0.20 s.
  Repeat with a 0.20 s interval.
- In Exchange change the first flight from 0.80 s to 0.79 s or 0.81 s.
  Check which extreme sign gains a tick.
- Compare Over the top, Interrupted turn and Inverted drop. Follow the
  tension through a swing, a slack fall and the next taut interval.
- Rotate Orbit and swing to see the plane of the second orbit.

## Coordinates and timing

Use metres with positive y upwards and z for depth. Give the scene
duration, release times and flight durations in seconds to two decimal
places. A scene has up to 64 hands, 64 props and 60 seconds. A ball's
`hand:` names its first throwing hand. The next receiver must match the next
release, including across the seam. A flight is [release, catch). A fixed
hand allows multiplexes and immediate rethrows. A ball's optional
`offset:` displaces both endpoints from the hand, keeping a grip slot
visible in a multiplex. A hand with a distinct `release:` point alternates
catches and releases, travelling between them with cubic smoothstep.

For a ball, pipe, club or ring with flight fraction u and duration T, the centre
interpolates linearly
between endpoints plus gT²u(1−u)/2 in the vertical direction. The browser
assumes catches succeed. Closest approach compares centres in 3D on a
0.01 s grid, before projection. Paths can intersect or exceed human reach.

## Dimensions, assemblies and collisions

Open Studio and choose Thread the bore. In Scene select Pipe Bore. The
outside diameter and wall thickness determine the clear opening. Select
Ring Inner to see its attachment to Ring Outer.

- Give either `diameter` or `radius` in metres. The editor links these
  fields. Use `height` for the local Y dimension before scale. A pipe
  opens along Y and a ring faces Z. A ring's `thickness` is the diameter
  of its circular rim. A pipe's is the radial wall thickness. Both must
  be smaller than the outside radius. On poi it sets the cord diameter.
- Give either `mass` in kilograms or `weight` in newtons. The compiler
  divides a specified weight by scene gravity. Keeping that weight fixed
  while changing gravity changes the mass. A fixed mass has a different
  weight under different gravity.
- `restitution` sets bounce from 0 to 1. `flexibility` ranges from 0 to
  1 and `viscosity` from 0 to 10. These two are simulation controls.
  They reduce rebound, control fabric compliance and damping, and affect
  cord bending and losses. They have no calibrated material units.

In Orbital assembly, one hand supports three connected parts. Attach to
sets `parent` to an earlier ball, pipe or ring on the same initial hand.
Throw the root. Children rotate their local offsets with the parent,
inherit its grip state and may spin locally. The grip histogram counts
each declared part. The [assembly study](../../pages/20260819100800_grip_algebra/analysis/studies/assemblies.md)
distinguishes inherited support from direct contact and counts
instantaneous rethrows hidden by the grip trace.
Internal contacts are excluded and the assembly's
mass is the sum of its parts.

```ruby
Gravilator.scene(duration: 2, contacts: 1) do
  hand :H, at: [0,1,0]
  pipe :Guide, hand: :H, diameter: 0.6, thickness: 0.03, height: 0.4
  ring :Rim, hand: :H, parent: :Guide, diameter: 0.68, rotation: [90,0,0]
  ball :Bead, hand: :H, parent: :Rim, offset: [0.24,0,0], mass: 0.04
end
```

Collisions (`contacts: 1`) enable [contact response](contacts.mjs).
Use `collide: 0` for a prop that should pass through others. Hidden
objects are excluded. The solver samples four times per 0.01 s tick.
It checks moving ring rims and open pipe walls in local coordinates.
Try Turning gate and use Next impact to seek to the nearest displayed
tick. Change the ring's Y spin from 250 to 180 degrees per second
to clear the ball.

At least one object must be in free flight. Grips, retained poi, supported diabolos
and meshes are prescribed boundaries. Inverse mass splits the separation
and rebound between free bodies. The velocity correction decays towards
the scheduled catch. The score prescribes spin throughout. This model
does not predict missed catches, angular impulses or frictional rolling.
Hollow pairs and long shapes use sampled contact points. Other solids
use bounding spheres. Thin or fast surfaces can cross between samples,
and nonuniform scaling and soft surfaces give approximate contacts.

## Equipment and sources

Choose Studio in the library. In Scene select a prop or Source from the
object menu and choose + Add. For a source, choose its type and apply
changes. For a throw, select a prop first and then add Toss. Adding a new
prop creates fixed grips when the existing hands are moving.

```ruby
Gravilator.scene(duration: 2) do
  hand :L, at: [-0.5, 1, 0]
  hand :R, at: [0.5, 1, 0]
  diabolo :Spool, hand: :L, other: :R, length: 1.4, travel: 0.6
  scarf :Silk, hand: :L, drag: 4, flutter: 0.09
  source :Fan, type: :wind, position: [-1, 1.6, 0], direction: [1, 0, 0]
  toss :Silk, from: :L, to: :L, at: 0, flight: 1.4
end
```

- A diabolo has two fixed stick tips. Its axle follows a prescribed
  oscillation on an ellipse with those tips as foci. The sum of string
  lengths equals `length` in metres. The fraction `travel` sets the
  excursion along the major axis from 0 to 0.98. The grip analysis counts
  the supported diabolo once. The model omits releases, wrapping and
  friction between string and axle.
- Use `club` and `ring` for throws with signed whole or half `turns` per flight.
  The club turns end over end and the ring flips about its local Y axis.
  Independent `spin` continues during holds.
- Use `scarf`, `cotton`, `paper` and `bubble` with `drag` in inverse seconds
  and `flutter` in metres. The [path calculation](motion.mjs) solves a
  linear drag trajectory between prescribed endpoints. Bubbles use 15%
  of scene gravity. Flutter and local drift taper to zero at both ends.
  The [fabric solver](space/fabric.mjs) advances an 11 by 11 scarf grid
  with a centre pin and a closed cotton shell with 14 points on each of
  11 latitude rows. Neighbour, diagonal and second-neighbour constraints
  model stretching, shear and bending. Local wind, drag, motion and
  gravity displace points. Cotton also has a stronger restoring force.
  Try Wind tunnel. Set flexibility to zero to compare a rigid surface.
  GLB stores up to 32 interpolated shape targets per soft object.
  The model omits tearing, cloth self-contact and bubble merging.

Use up to eight sources with at most 256 particles or segments in total.
Set `position` in metres and give directed sources a nonzero `direction`.
Use `visible: 0` to disable a source. The [defaults](equipment.mjs) list
the settings for each type. Source hardware, streams, rays and particles
do not enter the grip or closest-approach calculations.

- Wind, gas and steam produce directional currents. A radiator adds a
  warm point light and an updraft. These currents affect the four light
  materials during flight. Adjust speed in m/s, lifetime in seconds
  (`life`), spread and count. The particle phase resets with the score.
- Water samples a continuous ballistic jet. Rain distributes drops
  across a disc. A shower emits a diverging spray. Drops do not pool
  or collide with surfaces.
- Light creates a visible point source. Laser draws a parallel bundle
  along its direction with a separate spotlight for illumination.
  Each ray passes through the first lens aperture it intersects.
  The thin-lens approximation uses `focus` in metres. Only the displayed
  rays bend. The spotlight and camera do not refract.
- Radiation draws expanding circular wavefronts. The radiator, laser
  and radiation displays do not predict heat transfer, dose or exposure.

The [emitter renderer](space/sources.mjs) exports moving geometry to GLB.
The bubble film and soft edges of steam use browser shading. Other
renderers receive transparent materials. Ruby, Elixir and JSON preserve
the editable commands.

## Body turns

Choose Body turns and open Poi 3 · pirouette · backward to forward.
Watch the same poi through a complete 360° turn. Use the angle buttons
to compare stages, then press Play to see the transitions. The hands
move with the shoulders. Once a handle leaves a hand, the target is
where the other hand will be at the catch.

- At 0° the three poi make a backward no-beat cascade.
- At 90° the same plane lies across the chest. The wallplane halfshower
  alternates flights of 1.02 and 0.74 seconds.
- At 180° the cascade runs forward relative to the performer.
- At 270° a second wallplane halfshower leads back to the starting pose.

Each stage has six throws facing one way and three linking throws
during a 1.32 second quarter turn. The loop takes 36 throws and 15.84
seconds. Each poi makes a negative half turn in flight and another
in the hand. Its cord stays parallel to the same vertical plane in
the room. The labels forward and backward depend on the facing at release.

For each of balls, rings, clubs and poi, compare two half pirouettes
with one full pirouette during a cascade or a three-up flash.
For a frontflip or backflip, try the flash alone (`55500`) or start
with six cascade throws (`33333355500`). Each word repeats from the
other hand. The flip starts at the last release and ends at the first
catch, 0.68 seconds later. Inverted 1 and Inverted 2 pause at the
midpoints of the two flips.

In Generate settings choose Pattern → Body turns and select a sequence.
Set the signed flight turns for A, B and C independently. Any spin on
all three gives 512 assignments per sequence, or 16,896 across the
[33 templates](turn-examples.mjs). Different templates can generate
the same score. Check clearance after changing spins.

In Scene, select Scene to edit the turn. Use hands L and R with fixed
or circular paths. For `turn: :pirouette`, `steps` divides one revolution
into 1, 2 or 4 equal parts. For `:frontflip` and `:backflip` it counts
1 or 2 complete flips. Each part lasts `duration / steps` seconds.
Within each part, `begin` delays the turn and `span` sets its duration
in seconds. The figure follows prescribed motion. The tests sample
reach and clearances between props and around the head every 5 ms
for the presets. They leave gaps between samples and omit some body
parts. Neither these checks nor the schedule proofs establish that
a person can perform a variation safely.

Run the generator and Blender checks from the repository root.

```sh
node demo/gravilator/tests/check-body-turns.mjs
node demo/gravilator/tests/export-cascades.mjs tmp/gravilator/turns --turns
blender -b -t 2 --factory-startup --python-exit-code 1 --python demo/gravilator/tests/check_cascades.py -- --turns tmp/gravilator/turns
```

## Cascades

Choose Cascades and search for a prop, a word such as `534` or a direction.
Scrub one throw through the catch, then follow that same label to its
next release. There are 30 poi scores, 21 club scores, 11 ring scores
and four ball scores. Poi and clubs use signed half turns in these
presets. Rings stay parallel to the front wall. The grip follows the
centreline of the rim at the chosen material point. For an even count
from four to ten, try the [sprung cascades](#sprung-cascades).

- Compare forward and backward throws with three, four or five props.
  Direction refers to rotation relative to the body at release.
  In the six mixed triples, read the letters in prop order A, B, C.
  In FBB, A keeps turning forward even after it changes hands.
- With four props, the cascade uses simultaneous crossing throws
  [`(4x,4x)`](https://www.solipsys.co.uk/new/SiteSwapsWithFourBalls.html).
  The fountain uses `4`. Its hands alternate and each prop comes back
  to the hand that threw it. Both choices are available for rings too.
- Search for wallplane to compare the three-prop cascade and halfshower
  with four-prop `534`. In `534`, the five and three cross, the four
  returns to its own hand and the labelled schedule repeats after 18 beats.
- Search for `3 up 5 down` to compare `534` and `53` with four poi.
  The 3 starts at 45 degrees and turns +0.5 from below the handle to
  above it. The 5 starts at 135 degrees and turns -0.5 from above to
  below. Up and down describe initial motion relative to the handle
  and the change of side at catch. The head can change vertical
  direction during flight. The original `534` remains available.
  See [Poi spins](#poi-spins) for per-height and per-prop controls.
- Rings have cascades and halfshowers for all three counts.
  The high throw travels farther across the body than the low return.
  The odd halfshowers vary the time in hand within `3` or `5`.
  The four-ring halfshower uses `53`.

[Bow's lessons](https://poitutorials.com/series/no-beat-course-by-bow-juggler/)
give poi practice context. The
[three](https://libraryofjuggling.com/Tricks/3balltricks/Half-Shower.html)
and [five](https://libraryofjuggling.com/Tricks/5balltricks/FiveBallHalf-Shower.html)
ball examples illustrate the path choices. The timings and depths here
are model parameters. These wallplane exercises deliberately keep the
half turn even where the [poi quest](../../pages/20260802094500_poi_juggling_skill_quest.md)
calls for an extra turn.

### Sprung cascades

Choose Cascades, search for `sprung` and open Ball 4. Watch the gold
ball B. Each time one hand throws high across the body the other
passes B low in the opposite direction. At the next pair the hands
exchange roles. The same ball makes every low pass. Pause during
one to see the other three balls in their alternating cascade.

The [Library of Juggling](https://libraryofjuggling.com/Tricks/4balltricks/SprungCascade.html)
gives the four-ball pattern as `(6x,2x)*`. In
[synchronous notation](https://jugglinglab.org/html/ssnotation.html)
each pair occupies two beats, `x` sends the prop to the other hand
and the star appends the mirrored pair. Thus the four-beat word is
`(6x,2x)(2x,6x)`. The short `2x` is a throw. Both hands release together.

For even n, keep B on the two-beat return and let the other n−1 props
take turns on the high path. Each high prop returns after n−1 pairs,
an odd number, so it crosses to the hand due to throw high then. Its
height is 2(n−1). The labelled cycle takes 2(n−1) pairs to return
each high prop to its original hand. The larger words below follow
from this construction. Letters a, e and i stand for 10, 14 and 18.

| Props | Siteswap | Labelled cycle in beats | Low flight | High flight |
| --- | --- | ---: | ---: | ---: |
| 4 | `(6x,2x)*` | 12 | 0.20 s | 1.00 s |
| 6 | `(ax,2x)*` | 20 | 0.16 s | 1.44 s |
| 8 | `(ex,2x)*` | 28 | 0.14 s | 1.82 s |
| 10 | `(ix,2x)*` | 36 | 0.12 s | 2.04 s |

The [16 scores](sprung.mjs) use one beat in hand after each catch.
The low pass starts and ends at equal height, with a small ballistic
rise. For poi this refers to the midpoint between head and handle.
The ball uses its centre as the grip reference. Rings turn once on
high throws and half a turn on low passes. Clubs and poi use opposite
half turns for the high and low roles. These are animation choices.
The [motion tests](tests/sprung.test.mjs) check the paths and the
identity of B. Reach, tension and practical execution at these tempos
remain open, especially at the larger counts.

### Cascade verification and export

The [score tests](tests/cascades.test.mjs) compare all 66 compiled scores
with 13 distinct [Lean schedules](../../pages/20260819100800_grip_algebra/analysis/studies/checks/Cascades.lean).
The proof checks event times, labelled returns, the target permutation,
hand order and positive dwell below two beats.

In the ideal wallplane model each prop keeps its depth. The cord,
handle and head fit within 42 mm of the poi plane. A club extends
44.625 mm either side and the tube of a ring extends 8 mm. Subtract
twice these widths from the plane spacings of 110, 110 and 35 mm.
The [wallClearance proof](../../pages/20260819100800_grip_algebra/analysis/studies/checks/Launch.lean)
gives lower bounds of 26 mm for poi and balls, 20.75 mm for clubs and 19 mm for
rings throughout a cycle, conditional on those envelopes and fixed
depths. A front view can still show overlap. The score tests compare
the proof parameters to the compiled throws and sample the poses
every 10 ms. [Wheelplane clearance](tests/clearance.test.mjs) is
sampled every 5 ms. Body clearance, changes to geometry or depth and
the fidelity of the renderer remain outside this result.

To export editable Ruby, Elixir, JSON and animated GLB files, run these
commands from the repository root. The second imports the GLBs and
checks the grip at every release and catch.

```sh
node demo/gravilator/tests/export-cascades.mjs tmp/gravilator/cascades
blender -b --factory-startup --python-exit-code 1 --python demo/gravilator/tests/check_cascades.py -- tmp/gravilator/cascades
```

For all 164 signed half-turn assignments, including the two by-height
routes, use a separate folder. Its index lists each seed and its spins.

```sh
node demo/gravilator/tests/export-cascades.mjs tmp/gravilator/directions --directions
blender -b --factory-startup --python-exit-code 1 --python demo/gravilator/tests/check_cascades.py -- --directions tmp/gravilator/directions
```

## Spins and controlled poi

Choose Spins, then Scene and a prop. Scrub past the catch in Club · 1.5 turns.
The club stays inverted in the hand. Change Turns per throw to 2 and
compare the same catch. Negative counts reverse the turn. The grip trace
depends on releases and catches, so these changes leave it intact.

The score accepts signed multiples of 0.5 from -20 to 20. A `toss` can
override a prop's `turns` for one flight. The phase accumulates across
flights, even across tick zero. An odd net number of half turns leaves a different
orientation at the end. Loop then restores the initial pose. The readout shows accumulated turns, excluding
initial orientation and independent spin. The same fields work in Ruby
and Elixir scores. For example, try changing the second throw to -2.

```ruby
Gravilator.scene(duration: 3) do
  hand :H, at: [0, 1, 0]
  club :C, hand: :H, turns: 1.5
  toss :C, from: :H, to: :H, at: 0, flight: 1
  toss :C, from: :H, to: :H, at: 1.5, flight: 1, turns: -1.5
end
```

With no plane a club turns about Z, a ring flips about Y and a pipe
twists about Y. Independent `spin` adds degrees per second, including
during holds. A ball can take another shape. A sphere without markings
can rotate without a visible change. Use a box to see its orientation.
For a rigid prop, `style: :spin` defaults to one turn per flight.
World planes exclude extra rotation, independent spin and attached parents.

- `plane: :front` uses XY, `:side` uses YZ and `:horizontal` uses XZ.
  A positive quarter turn takes a downward radius towards +X in front
  or -Z at the side. In the horizontal plane it takes +Z towards +X.
- `style: :flat` fixes the long axis, ring face or cord parallel to XZ.
  `style: :flat_front` fixes it parallel to XY. Both use zero turns.
  For rotation within either plane, choose the plane and a signed count.
- Use `style: :no_beat` to connect a signed half turn in flight to
  [a moving grip](#guided-throws). For a half turn without preparation,
  specify `turns: 0.5` alone.

Scene `angular_drag` in inverse seconds controls the timing of a thrown
turn. A rigid prop may override it. With flight fraction u, duration T
and k = angular_drag times T, the fraction completed is
`(1-exp(-ku))/(1-exp(-k))`, or u at zero drag. This normalizes the
initial speed to hit the prescribed count. Gravity changes the arc.
The score supplies motion parameters. Geometry alone cannot determine
mass distribution, torque, spin transfer or the effect of air currents.
At 100 samples per second, a turn of half a revolution or more between
samples can obscure direction in playback and GLB interpolation.

### Guided throws

In Spins, open Poi · forward no-beat. At 0 s the weight is already
swinging. At 0.43 s the hand is driving the release. At 0.46 s the
handle leaves the hand. It returns at 1.10 s. Scrub the same instants
in Poi · reverse no-beat. Both have the same holds and flights.

```ruby
Gravilator.scene(duration: 2, facing: 0, yaw: -76) do
  hand :H, at: [0, 1.3, 0], circle: 0.17, plane: :side, angle: -90, turns: 1
  poi :P, hand: :H, length: 0.6, plane: :side, style: :no_beat
  toss :P, from: :H, to: :H, at: 0.46, flight: 0.64, launch: 45
end
```

- The scene's Body yaw (`facing`) defines forward as
  `[-sin(facing), 0, -cos(facing)]` with angles in degrees. The direction
  label uses the projection of the weighted end's rotational tangent at
  release onto that vector. A moving grip adds translation. Camera yaw
  only changes the view. For the reverse example use hand angle +90,
  hand turns -1, poi turns -0.5 and launch -45.
- Select a Toss in Scene. Launch sets the angle of the cord or the
  club's thick end from the base radius. Vertical down is excluded at
  release. The no-beat default is +45 or -45 degrees unless the poi's
  initial angle is supplied. These are editable study choices. On a
  conventional club, `launch: 90` with `turns: 1` starts the flight level.
- Plane tilt (`tilt`) turns a vertical plane about world Y or banks a
  horizontal plane about X. Between throws, the plane follows the
  shorter angular arc with zero steering speed at both ends. Try
  Poi · turning transition for a reversal with a 40 degree change.
  Flight itself stays planar. Substantial changes of plane may need
  more time than the score allows a performer.
- `extra` adds 0 to 8 whole turns during the hold after this catch.
  The basic carry connects the catch angle to the next launch angle
  in the incoming direction, modulo one turn. When reversing with
  no extra turns, take the shorter arc and pass through zero speed.
  At exactly half a turn, keep the incoming direction for the arc. The same repeating half throw needs another half in
  hand. A new launch angle can require a different carry.
- Grip depth (`depth`) shifts both endpoints of the toss along world
  +Z in metres. The hand changes depth between supported intervals.
  Wallplane scores use parallel planes, one per prop. Turn the camera
  to see the spacing. Simultaneous side-plane crossings use separate
  depths for the two throwing hands.
- For a ball, use Grip depth with a centred grip. The hand matches
  the velocity of the centre at release and catch. Launch, Plane tilt
  and Extra turns in hand require a lever.
- Any of these four Toss fields enables guidance for the whole club,
  ring or poi sequence. Use an unshifted grip and whole, nonzero hand circles.
  Leave at least three 0.01 s ticks for the three rate intervals.
  A release at zero inherits its preparation from the preceding cycle.

Poi · overhead cascade sends three poi between two hands every 0.4 s.
Each 0.68 s flight leaves 0.52 s for that poi's next hold. During the
hold it turns 1.5 times beside the head, including one extra revolution.
The hands follow curved paths near the body landmark. The head and
torso give a spatial reference. They do not measure shoulder reach
or guarantee clearance. The score prescribes the path through the hold.

#### Drive, support and limits

[Angular control](launch.mjs) matches the incoming and outgoing spin
rates. Each of three ramps blends rates a and b with
`a + (b − a) u²(3 − 2u)` for local time u from 0 to 1. The blend
integrates to `u³(1 − u/2)` before scaling by the rate difference.
The angular acceleration vanishes on the hold side of each endpoint.
Flight with angular drag can have a different acceleration there. The two interior rates are 0.8 and 1.2 times a common rate
(0.95 and 1.05 for reversals)
determined by this integral. These factors shape the example. They are
not measurements. The hand follows a corrected circle. At each event
the grip velocity equals ballistic centre velocity minus the rotational
velocity of the lever. A club's grip lies 1.55 scaled radii below its
centre for the default geometry. The model omits individual fingers.

The readout separates in-plane radial acceleration `rω²` from angular
acceleration `dω/dt`. The latter gives effective torque per unit inertia
for a fixed axis. For a point head in a fixed plane the effective moment
`τeff = mL² dω/dt` is relative to the translating hand. This includes
gravity and the acceleration of that frame. An ideal cord pulls along
its own direction. This value is not a couple transmitted by the cord
or a measurement of wrist effort. See OpenStax on
[circular motion](https://openstax.org/books/university-physics-volume-1/pages/4-4-uniform-and-nonuniform-circular-motion)
and [torque](https://openstax.org/books/college-physics-2e/pages/10-section-summary).

The standard poi cascades advance the hand phase by 18° so the grip
catches below its release height. The controlled cascade and `53`
scores set `max_drive: 150` on half-turn poi. This is an editable
study limit in m/s², chosen to admit the generator's timing range.
It is not a measured human capability. For a fixed vertical plane,
the compiler samples at least 64 intervals per hold, at most 5 ms
apart. The required tangential hand acceleration is
`−g sin(θ) − Lα`. A taut cord can only pull, so radial hand acceleration
cannot exceed `g cos(θ) + Lω²`. The peak magnitude using the tangential
component and the negative part of this radial bound is a lower bound.
The compiler rejects scores above the specified limit. A pass cannot
establish that the animated hand supplies that acceleration throughout
the hold. The guide also requires release before another guided catch.

[Local support](stroke.mjs) prescribes a positive pull `m L ω₀²` using
the angular speed at the nearest release or catch. With cord vector C
from grip to head, the required head acceleration is `g − ω₀² C`.
Five-point quadrature integrates it twice from the boundary. Subtract C
to recover the hand position. The interval lasts at most 60 ms, limited
also by angular speed, the ramp and adjacent hand events. Pull appears
only there. Quintic Hermite corrections join the orbit over at most
34 ticks per end. A reversal reserves up to one twelfth of the dwell for
local support at each end and limits the orbit correction to 18 ticks. The corrections match the position and numerical
estimates of slope and curvature at the edge of local support.
A smoother acceleration profile can require a higher peak hand speed.
That middle interval and the airborne midpoint remain kinematic models.
The solver does not establish positive tension throughout the trick.

[Lean checks](../../pages/20260819100800_grip_algebra/analysis/studies/checks/Launch.lean)
cover the rate integral, boundary velocity identities, fixed-plane
support algebra and Hermite endpoint coefficients. [Trajectory tests](tests/launch.test.mjs)
check motion in the implementation. Quadrature, collisions and physical
executability remain outside the proofs.

### Hand and cord as separate motions

```ruby
Gravilator.scene(duration: 4) do
  hand :H, at: [0, 1.3, 0], circle: 0.46, turns: 1
  poi :P, hand: :H, length: 0.6, turns: -3
end
```

Here `at` is the hand circle's centre and `circle` its radius in metres.
Remove both `circle` and the hand's `turns` for a fixed hand.
On a hand or retained controlled poi, turns span the scene. The cord
angle is measured in world coordinates, independently of the hand.
Use `angle` in degrees to change either initial phase. Add
`stop: 2, resume: 3, after: -1` to either row for a smooth stop,
one second of rest and one reverse turn. The first count finishes
at Stop. Omit Resume to stay still or omit After to repeat the count.
A stopped cord can translate with its hand.

- Butterfly uses two fixed grips with opposite turns. The front view
  mirrors their motion. Different depths separate the cords.
- For a flower with one hand turn and several signed whole cord turns
  in one plane, the number of outer reaches is the absolute difference
  of the counts. Hand +1 and cord +4 give three, +1 and -3 give four.
  For radii h and r and angles a and b, squared distance to the centre
  is `h² + r² + 2hr cos(a-b)`. Each alignment reaches h+r.
- For midpoint isolation set the hand radius to half the cord length,
  match signed turns and start 180 degrees apart. The head and handle
  then lie opposite each other around a fixed midpoint.

A controlled poi can also have tosses. Its count then applies per
flight. The light dot is the handle. The prescribed midpoint follows
a ballistic arc between the two endpoint midpoints. The handle and head
stay half a cord length from it. Only the handle determines the grip.
A flight across tick zero requires closed hand circles. A thrown poi
without guidance can use a pause on the hand. Reserve cord pauses for retained poi.

The straight cord model prescribes the distance. Outside guided support
intervals it supplies no force estimate. It excludes pendulum parameters
and Cord contact. The
[pendulum](#poi-dynamics) instead starts from velocity and forces.
See the [poi notes](../../pages/20260802120000_poi_as_sport_juggling_prop.md),
[practice sequences](../../pages/20260802094500_poi_juggling_skill_quest.md)
and [reverse no-beat exercise](../../pages/20261118_poi_workshops/poi-pois-homework.md).

[Lean](../../pages/20260819100800_grip_algebra/analysis/studies/checks/Spin.lean)
checks ideal real-valued geometry and phase laws. The petals theorem
identifies the exact outer contacts on a half-open aligned cycle with
positive integer relative winding. [Numerical tests](tests/spins.test.mjs)
compare sampled poses, labels and grip states. The proof does not verify
floating-point rendering or whether a performer can realize a score.

## Poi dynamics

A poi has an ideal massless inextensible cord and a point head. Supply
`length:` in metres. Defaults are 0.12 kg for `mass:` and zero for the
remaining options. Initial `angle:` starts at the downward vertical and
`azimuth:` sets the plane about the vertical, both in degrees. Use
`omega:` in rad/s and `sideways:` in m/s perpendicular to that plane.
The initial velocity is relative to the grip. Linear `drag:` in inverse
seconds damps relative velocity. Drive a dedicated grip by adding
`sway:` and `orbit:` vectors multiplying sine and cosine at a given
`cycle:` in seconds. A driven hand requires at least the sine vector.

The [solver](pendulum.mjs) uses fourth-order Runge–Kutta steps of at most
2.5 ms, shortening them for fast angular motion. It projects taut states
back to the sphere, locates changes of constraint by bisection and stores
samples every 0.01 s for seeking. A slack head can fall inside the sphere.
The next outward crossing loses radial velocity relative to the grip.
The [derivation and Lean checks](../../pages/20260819100800_grip_algebra/analysis/studies/sampling.md)
describe the force and impulse. The displayed force excludes the instantaneous
impulse.

The [cord](space/tether.mjs) follows the grip and head. A cord that goes
slack uses 24 equal links throughout the animation. At the start of each
slack interval, an arc gives the interior points their initial positions.
Each subsequent sample advances them with damped inertia and gravity,
softens tight folds and restores the link lengths with both ends fixed.
Tension straightens the cord. Seeking and GLB export use the same samples.
Try Inverted drop at 0.25 s or Moving drop at 3.70 s.

The independent shape model does not feed forces back into the head.

Turn on Cord contact (`tangles: 1`) for at least two visible solid poi.
The [coupled solver](cords.mjs) starts from the independent trajectories
and advances the grips, links and weighted heads together. Each 0.01 s
tick contains eight substeps. Each substep projects lengths, limits tight
bends and separates nearby segments of different cords. Contact adds
damping. The force arrow follows the last link. A wrapped cord can pull
without straightening. Try Braid and release at 2 s and again at 4.5 s.

The independent pendulum derivation above applies only to independent
poi. The coupled model approximates tension and contact. It can miss
very fast crossings, omits same-cord knots and head-to-head response,
and offers no guarantee that a tangle will persist or release. Computing
all pairs on long scores with many poi can slow editing.

The handle stays held even when tension vanishes. Ball schedules cycle.
Loop is on by default. Switch it off to stop on the last sample.
A simulated pendulum can end in a different state. Replaying it resets
the initial conditions. Closed controlled turns repeat continuously. The
contact signs alone can still repeat over that observation window.

## Verification

Run from `demo/` with Node 22 or later, Ruby with JSON, Elixir with the
built-in JSON module and Playwright. The native tests run the library with
both interpreters and compare every emitted row with the browser parser.

```sh
npm run test:gravilator
GRAVILATOR_PREVIEWS=../tmp/gravilator npx playwright test gravilator
```

The optional integration check imports seventeen generated files in a fresh
background Blender process. It verifies materials, mesh geometry, camera,
light, motion, coordinate conversion and the connections along a cord
as it tightens. It checks a club after 1.5 turns and verifies a guided club grip, both poi directions and six overhead catches, then saves editable copies.
Tested with Blender 5.0.1. From the repository root run

```sh
node demo/gravilator/tests/export-scenes.mjs tmp/gravilator
blender -b -t 2 --factory-startup --python-exit-code 1 --python demo/gravilator/tests/check_blender.py -- tmp/gravilator
```

The [study](../../pages/20260819100800_grip_algebra/analysis/studies/sampling.md)
also gives the exact sampling criterion and the real-time separation
proof. The delivery gate stages the complete runtime including the shared
holding, number and sky modules against a 416 KiB file budget.

The studio adapts the sibling Gravilator project's live coding concept,
ball and poi examples and uniform-acceleration calculation. The original
React workspaces, older scene grammars, radial gravity and general rigid-body
engine are separate from this static edition.
