# Demo Playwright suite

Shared browser tests for interactive demos.

## Setup

```bash
cd demo
npm install
npm run install-browsers
```

## Run

```bash
cd demo
npm test
```

Covers:

- [Stitch Studio](sewing_patterns/README.md) with knitting charts, seeded embroidery layers, text, tiling layouts, siteswap grids, swatch practice, generative ambient dub and folded booklet printing. Run `npm run test:sewing` for generator, export and delivery checks.

- `trainer`
- `chord_progressions`
- `running_entropy`
- `scenes/kompone/kompone`
- `holding_topology_fm1`
- `holding_topology_animator`
- `holding_calculator`
- [Holding Numerology](holding_numerology/README.md) and its arithmetic lab. Run `npm run test:numerology` from `demo/` for the mathematical checks and offline page budget.
- [Gravilator](gravilator/README.md) with a perspective 3D scene editor, animated GLB export, a touch-friendly node editor, Ruby and Elixir scores, poi dynamics and a grip comparison. Run `npm run test:gravilator` for the language, library, motion and delivery checks. The demo pretest now needs Ruby and Elixir with their JSON modules.
- [Grip Algebra](grip_game/README.md)
- [Nine siteswap games](siteswap_games/README.md) with generated levels, local history, shared-screen passing and editable Gravilator results. Run `npm run test:puzzles` for generator and delivery checks.
- `juggling_video`

Run `npm run test:holding` from `demo/` to check the calculator formulas and report line, branch, and function coverage for its calculation modules. The tests compare the calculator with independently expanded event intervals. `npm test` runs those checks before Playwright.


## Basic siteswaps

[Gravilator](gravilator/README.md#explore-the-library) shares its
[pattern list](siteswaps.mjs) with Grip Algebra, Holding Topology Animator
(Settings, Examples), Holding Calculator and Juggling Video Lab (model).
Holding Numerology includes decimal examples under Inspect. Rebuild its
offline page with `node demo/holding_numerology/build.mjs` from the repository
root after editing the list.

The selection draws on [Tapani Raiko’s lessons](https://gist.github.com/amaaov/0ba12f4b61e02b8e7c8d13f8052a3bf8),
[the author’s practice records](https://gist.github.com/amaaov/5c8d40bcd5d489c11d260397a6860dcd),
[the siteswap collection](https://gist.github.com/amaaov/8647059)
and [Allen Knutson’s Siteswap FAQ](https://www.jonglage.net/theorie/notation/siteswap-avancee/refs/Allen%20Knutson%20-%20Siteswap%20FAQ.html).
Several tricks can share the same notation. Changes in style alone do not
create extra entries.

## Juggling Video Lab

Serve the site from the repository root with `python3 -m http.server 8765`.
Open `http://localhost:8765/demo/juggling_video/index.html`. Use a local video
file or grant camera access on localhost or HTTPS. The lab processes frames
and records camera replay in the current tab. Motion trails, a measurement
window, and an editable list of releases and catches help review the results.

For a recording the browser cannot decode, create an H.264 MP4 copy locally.

```sh
ffmpeg -i input.mov -c:v libx264 -pix_fmt yuv420p -movflags +faststart input.mp4
```

Use a stationary camera and set the tracking area around the flight paths.
Preview colour layer dims pixels that fail the colour test. Adjust Exposure
and pick samples in light and shadow. The original video stays untouched.
The preview shows the colour test alone. During analysis the lab also
compensates for global light changes, rejects stationary regions and matches
detections to tracks using motion, relative colour and recent size. The
number beside a trail is a track ID. A new ID can appear after an occlusion.
During playback after analysis, only points on accepted arcs remain.

Choose a shape in Tracking setup. The corresponding reference keys are
`settings.shape`, `settings.levels` (50 to 250, default 100), `settings.mode`,
`settings.colors` and `settings.minimumFlight` in seconds.

- `compact` suits balls. With hand positions it discounts portions of the
  arc carried near a hand. Start at the default 0.27 s. Raising Minimum
  flight excludes shorter fitted arcs and can remove a whole pattern.
- `end` follows a rotating club or poi end. For white poi heads use pale
  mode. An end can travel while the handle remains held. The lab lists
  these arcs for review and leaves them out of the default holding evidence.
- `ring` finds holes in moving coloured rims. Sample the rim for colours
  other than yellow and green. Inspect the fitted ellipses during crossings.
- `any` uses the general moving region detector.

Sample the prop colours or use the pale-prop setting when the default misses
them. The lab proposes flight intervals from visible arcs. Rotating props,
overlap, short throws, and poor contrast can split tracks or hide a flight.
Review the IDs and timings before treating the results as counts. Use windows
with a fixed number of objects in play. The observed holding states use
half-open flight intervals and count catches after the start through the end.
The repeating calculator provides the full timing and mechanics model.

### Interpreting contact evidence

Enter a fixed object count. For each half-open interval the lab counts
visible flights and linked holds. All objects flying gives α, all held gives
κ, and one confirmed flight plus one confirmed hold suffices for ακ even
if the remaining objects are missing. That last case determines the sign
without determining the exact number held. It contributes to `partialMixed`
inside `ak` and stays out of the unheld-count histogram.

Time without a determined sign goes into `unobserved`. The report's
`bounds` give separate possible durations for each sign. A known hold
excludes α, a known flight excludes κ, and a single object excludes ακ.
These limits assume correct labels and intervals. They do not measure
tracker accuracy or enforce siteswap timing. Conflicting counts require
review before the lab can give ranges.

Use **Assume every flight in this window is listed** only after reviewing
the whole window. This explicitly treats the complement of the flights as
held. Loading a report, editing flights or changing the window clears that
assumption. The command-line report always uses evidence mode. A rotating
end or an unverified ring trajectory is a candidate for review. A close
total alone cannot establish that the right catches were found.

Known values can be added by hand or loaded as JSON. A reference file contains
a `references` array with one entry per `file`. Each entry has a `values`
array with `field`, `value`, and optional `tolerance` on each measurement.
For example, `{"references":[{"file":"run.mp4","values":[{"field":"catches","value":100}]}]}`
matches a file named `run.mp4`. Use the same base name for a MOV or MP4
conversion to reuse its reference values and hand positions.

Run `npm run test:video` from `demo/` for the tracking and measurement checks.
Run `npx playwright test juggling_video.spec.js` for the file, live-stream, and
error flows.

Run the same flight tracker offline using FFmpeg and ffprobe when a format
works locally but fails in the browser, or to compare a full clip. The report
prints JSON and leaves the video unchanged.

```sh
node usr/reports/juggling_video.mjs input.mov --reference reference.json
```

### Hand-guided flights

On macOS, generate a file of the primary performer's hand positions with
Apple Vision. Swift calls Vision and AVFoundation through the macOS SDK.
The browser uses its existing JavaScript tracker, with the hand positions
as an additional check on each flight.

```sh
swiftc -O -parse-as-library usr/reports/juggling_hands.swift -o /tmp/juggling-hands
/tmp/juggling-hands input.mov > hand-positions.json
node usr/reports/juggling_video.mjs input.mov --hands hand-positions.json > analysis.json
```

Open the same video and choose **Load analysis report** to review the
FFmpeg results. To run the browser analysis instead, choose **Load hand
positions**, then analyse a window
covered by those positions. You can also add the generated data to the
matching entry in a reference file under `hands`. The preview displays the
left and right hands separately from the accepted flight trails. Use
**Compact (balls or poi heads)** to reject long, narrow patches of motion.
The camera can be analysed with the motion-based tracker or recorded for
later review.

A hand-guided flight must have observations near a tracked hand at both ends
and separate from the hands during flight. Proximity in one camera view is
an estimate of contact. When both hands could account for a contact, the
side stays open. A same-object dwell estimate requires a compatible
catch-to-release pair with visible hand proximity through that interval.
The timeline marks incomplete evidence separately. Spinning props and occlusion can still interrupt a
track or hide short throws.

For a detector upgrade, evaluate prop detection, continued object identity,
and release and catch timing on separately annotated clips. Include legs,
bystanders, held props, motion blur, and occlusion in those clips. Aggregate
catch counts can match even when individual events differ. Relevant starting
points are [TrackNet](https://arxiv.org/abs/1907.03698) for small fast targets,
[SAM 3](https://arxiv.org/abs/2511.16719) for detection and tracking with
image examples, and the [2023 juggling measurement study](https://doi.org/10.3390/s23146542)
for hand and flight evidence.

### Ring-shaped props

The browser ring mode and the optional offline Python detector look for a coloured rim enclosing
an empty center. Each detector can follow two touching rims if their holes
remain distinct. The hand check measures distance to the rim. An open or edge-on rim may become unobservable. Keep the plant
or other similarly coloured background objects outside the tracking area.
The default colour filter favours yellow and green rims. Use the
`settings.colors` RGB samples in a reference file for other colours.

```sh
node usr/reports/juggling_video.mjs input.mov --ring --reference reference.json > ring-analysis.json
```

Open the video and load the report in Juggling Video Lab. The ellipse
overlay marks the visible rim. A visible flight can remain in the event
list while hand contact and holding time stay unresolved.

Run the detector checks with `npm run test:rings` from `demo/`. The Python
detector uses the standard library and the existing FFmpeg decoder.
