import test from "node:test";
import assert from "node:assert/strict";
import { summarizeFlights, studyParameters, compareExpected } from "../measurements.mjs";
import { detectionSettings, detectProps, makeBackground } from "../detection.mjs";
import { PropTracker } from "../tracking.mjs";
import { findFlights } from "../flights.mjs";
import { calculateHolding } from "../../holding_calculator/calculator.mjs";

const flight = (release, catchTime, object) => ({ release, catchTime, object });

test("clips flight intervals but counts catches only after the start through the end", () => {
  const result = summarizeFlights([flight(0, 1, 1), flight(0, 2, 2), flight(1.5, 3, 1), flight(2, 4, 2)], 1, 3, 2);
  assert.equal(result.values.catches, 2);
  assert.equal(result.values.windowCatchesPerMinute, 60);
  assert.equal(result.values.a, 1.5);
  assert.equal(result.values.ak, 0.5);
  assert.equal(result.values.k, 0);
  assert.equal(result.values.average, 1.75);
  assert.equal(result.values.heldPercent, 12.5);
  assert.equal(result.values.dwell, 0.25);
  assert.deepEqual(result.segments.map(({ unheld }) => unheld), [1, 2]);
});

test("leaves occupancy open for an unknown count, overlaps on the same object, and impossible simultaneous flights", () => {
  assert.equal(summarizeFlights([flight(0, 2, 1)], 0, 3).values.average, undefined);
  assert.equal(summarizeFlights([flight(0, 2, 1), flight(1, 3, 1)], 0, 3, 2).issue, "overlap");
  const conflict = summarizeFlights([flight(0, 2, 1), flight(1, 3, 2)], 0, 3, 1);
  assert.equal(conflict.issue, "count");
  assert.equal(conflict.values.unknown, 1);
  assert.equal(conflict.values.a, 2);
  assert.equal(conflict.values.average, undefined);
  assert.deepEqual(conflict.segments.filter(({ conflict }) => conflict).map(({ start, end }) => [start, end]), [[1, 2]]);
  assert.equal(summarizeFlights([flight(0, 3, 1)], 0, 3, 1).values.dwell, undefined);
  assert.equal(summarizeFlights([], 0, 3, 1).values.k, 3);
});

test("measured occupancy agrees with the calculator on an independently expanded regular cascade", () => {
  const measured = summarizeFlights(Array.from({ length: 8 }, (_, index) => flight(index * 0.5, index * 0.5 + 1, index % 3)), 1.5, 3.5, 3);
  const model = calculateHolding({ siteswap: "3", catchesPerMinute: 120, duration: 2, phase: 0, dwell: 0.5 });
  for (const field of ["catches", "a", "ak", "k", "minimum", "maximum", "average", "dwell", "heldPercent"]) {
    assert.equal(measured.values[field], model.values[field], field);
  }
});

test("suggests a repeating siteswap only when two cycles of regularly spaced throws agree", () => {
  const flights = Array.from({ length: 9 }, (_, index) => flight(index * 0.4, index * 0.4 + 0.7, index % 3));
  const result = studyParameters(flights);
  assert.equal(result.siteswap, "3");
  assert.ok(Math.abs(result.dwellPercent - 62.5) < 1e-8);
  assert.equal(studyParameters(flights.filter((_, index) => index !== 4)).siteswap, undefined);
  assert.equal(studyParameters(flights.slice(0, 4)).siteswap, undefined);
});

test("compares missing values separately from zero and respects the requested tolerance", () => {
  assert.deepEqual(compareExpected({ catches: 0, a: 1.05 }, [{ field: "catches", value: 0, tolerance: 0 }, { field: "a", value: 1, tolerance: 0.06 }, { field: "dwell", value: 0, tolerance: 0 }]).map(({ matches }) => matches), [true, true, undefined]);
});

function frame(width, height, dots = []) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let position = 0; position < width * height; position++) {
    const x = position % width;
    const y = Math.floor(position / width);
    const color = dots.find((dot) => Math.hypot(x - dot.x, y - dot.y) < dot.radius)?.color ?? [28, 37, 40];
    pixels.set([...color, 255], position * 4);
  }
  return pixels;
}

test("finds a moving color sample within the crop and rejects a matching stationary object", () => {
  const width = 120;
  const height = 100;
  const color = [180, 224, 32];
  const fixed = { x: 25, y: 40, radius: 6, color };
  const background = makeBackground([frame(width, height, [fixed]), frame(width, height, [fixed]), frame(width, height, [fixed])]);
  const pixels = frame(width, height, [fixed, { x: 60, y: 40, radius: 6, color }, { x: 105, y: 40, radius: 6, color }]);
  const settings = detectionSettings({ colors: [color], region: [0, 0, 0.75, 1] });
  const found = detectProps(pixels, width, height, background, settings);
  assert.equal(found.length, 1);
  assert.ok(Math.abs(found[0].x - 0.5) < 0.02);
});

test("tracks two crossing objects through a short occlusion and distinguishes their flights from linear motion", () => {
  const tracker = new PropTracker();
  for (let index = 0; index <= 32; index++) {
    const time = index / 30;
    const arc = 0.35 + 2 * (time - 0.5) ** 2;
    const dots = [{ x: 0.3 + time * 0.4, y: arc, area: 80, rgb: [224, 25, 30] },
      { x: 0.7 - time * 0.4, y: arc + 0.008, area: 95, rgb: [40, 224, 30] },
      { x: 0.2, y: 0.3 + time * 0.2, area: 70, rgb: [30, 40, 224] }];
    tracker.update(time, index === 15 ? dots.slice(1) : dots);
  }
  const tracks = tracker.all();
  assert.equal(tracks.length, 3);
  const flights = findFlights(tracks);
  assert.equal(flights.length, 2);
  assert.ok(flights.every(({ release, catchTime }) => release < 0.15 && catchTime > 0.88));
});

test("accepts a flight that departs and returns to hands and rejects a similar motion below them", async () => {
  const { handGuide, flightEvidenceFrames } = await import("../hand-guide.mjs");
  const samples = Array.from({ length: 11 }, (_, index) => ({
    time: index / 10,
    left: [0.28, 0.50], right: [0.72, 0.50],
  }));
  const hands = handGuide({ samples, aspect: 1, radius: 0.065 });
  const tracks = [1, 2].map((id) => ({
    id, points: Array.from({ length: 31 }, (_, index) => {
      const time = index / 30;
      return { time, x: 0.28 + 0.44 * time, y: 0.50 - 0.19 * 4 * time * (1 - time) + (id === 2 ? 0.25 : 0) };
    }),
  }));
  const flights = findFlights(tracks, { hands });
  assert.equal(flights.length, 1);
  assert.equal(flights[0].object, 1);
  assert.equal(flights[0].releaseHand, "left");
  assert.equal(flights[0].catchHand, "right");
  assert.ok(flights[0].release < 0.14 && flights[0].catchTime > 0.86);
  assert.equal(hands.at(2).length, 0);
  const rawFrames = new Map([[2, [{ id: 1 }, { id: 2 }]], [14, [{ id: 1 }, { id: 2 }]], [40, [{ id: 1 }]]]);
  const evidence = flightEvidenceFrames(rawFrames, flights, 30);
  assert.deepEqual(evidence.get(14), [{ id: 1 }]);
  assert.equal(evidence.has(40), false);
});

test("leaves uncertain holding time open when a hand-guided flight has no established contact match", () => {
  const first = { ...flight(0.25, 0.75, 1), releaseHand: "left", catchHand: "right" };
  const wrong = { ...flight(1, 1.5, 1), releaseHand: "left", catchHand: "right" };
  const next = { ...wrong, releaseHand: "right" };
  assert.equal(summarizeFlights([first, wrong], 0, 2, 1).values.dwell, undefined);
  assert.equal(summarizeFlights([first, next], 0, 2, 1).values.dwell, 0.25);
});

test("compact-prop mode rejects a limb-shaped region with the same colour as the prop", () => {
  const width = 130;
  const height = 100;
  const color = [198, 228, 35];
  const background = frame(width, height);
  const pixels = frame(width, height, [{ x: 47, y: 32, radius: 6, color }]);
  for (let y = 38; y < 72; y++) {
    for (let x = 85; x < 92; x++) pixels.set([...color, 255], (y * width + x) * 4);
  }
  const options = { colors: [color] };
  assert.equal(detectProps(pixels, width, height, background, detectionSettings(options)).length, 2);
  const compact = detectProps(pixels, width, height, background, detectionSettings({ ...options, shape: "compact" }));
  assert.equal(compact.length, 1);
  assert.ok(Math.abs(compact[0].x - 47 / width) < 0.02);
});

test("hand-guided occupancy leaves missing prop evidence unresolved and uses linked contact intervals", () => {
  const flights = [
    { ...flight(0, 1, 1), source: "hand-guided", releaseHand: "left", catchHand: "right", holdUntil: 1.5 },
    { ...flight(1.5, 2.5, 1), source: "hand-guided", releaseHand: "right", catchHand: "left" },
  ];
  const one = summarizeFlights(flights, 0, 3, 1).values;
  assert.equal(one.a, 2);
  assert.equal(one.k, 0.5);
  assert.equal(one.unobserved, 0.5);
  assert.equal(one.average, undefined);
  const two = summarizeFlights(flights, 0, 3, 2).values;
  assert.equal(two.unobserved, 3);
  assert.equal(two.a + two.ak + two.k, 0);
});

test("matching hands at two endpoints leave holding open when the intermediate track leaves the hand", () => {
  const caught = { ...flight(0, 1, 1), source: "hand-guided", catchHand: "right", holdUntil: 1.17 };
  const thrown = { ...flight(1.5, 2.5, 1), source: "hand-guided", releaseHand: "right" };
  const result = summarizeFlights([caught, thrown], 0, 3, 1);
  assert.equal(result.values.dwell, undefined);
  assert.equal(result.values.k, 0);
  assert.equal(result.values.unobserved, 1);
});

test("reuses hand positions when only the MOV or MP4 container name changes", async () => {
  const { sameVideoName } = await import("../hand-guide.mjs");
  assert.ok(sameVideoName("take.mov", "take.mp4"));
  assert.ok(!sameVideoName("take.mov", "another.mp4"));
  assert.ok(!sameVideoName("take.mov", "take.wav"));
});

test("loads local analysis evidence for the corresponding encoded copy only", async () => {
  const { readAnalysisReport } = await import("../analysis-report.mjs");
  const data = {
    source: "run.mov", window: { start: 0, end: 3 }, handGuided: true,
    flights: [flight(0.1, 0.6, 1)],
    evidence: [[8, [{ id: 1, x: 0.4, y: 0.7 }]]],
  };
  const report = readAnalysisReport(data, "run.mp4", 5);
  assert.equal(report.flights[0].catchTime, 0.6);
  assert.deepEqual(report.evidence.get(8), data.evidence[0][1]);
  assert.equal(report.handGuided, true);
  assert.throws(() => readAnalysisReport(data, "other.mp4", 5));
  assert.throws(() => readAnalysisReport({ ...data, flights: [flight(0.6, 0.1, 1)] }, "run.mp4", 5));
});

test("rings can be tracked through a clean arc while missing hand contact remains open", () => {
  const points = Array.from({ length: 31 }, (_, index) => {
    const time = index / 30;
    return { time, x: 0.3 + time * 0.45, y: 0.4 + 1.4 * (time - 0.5) ** 2 };
  });
  const estimates = findFlights([{ id: 1, points }], { ring: true });
  assert.equal(estimates.length, 1);
  assert.equal(estimates[0].source, "ring-estimated");
  const report = summarizeFlights(estimates, 0, 1, 3);
  assert.equal(report.values.unobserved, 1);
  assert.equal(report.values.dwell, undefined);
});

test("for a ring, the eligible hand is near the rim rather than the empty center", async () => {
  const { handGuide } = await import("../hand-guide.mjs");
  const samples = [0, 0.08].map((time) => ({ time, left: [0.5, 0.5], right: [0.57, 0.5] }));
  const guide = handGuide({ samples, aspect: 1 });
  const ring = { time: 0.04, x: 0.5, y: 0.5, rim: [0.07, 0.05, 0] };
  assert.equal(guide.nearest(ring).side, "right");
  assert.ok(guide.nearest(ring).distance < 0.001);
});
