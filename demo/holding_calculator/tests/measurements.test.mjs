import assert from "node:assert/strict";
import test from "node:test";
import { calculateHolding } from "../calculator.mjs";

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);

test("tempo and relative dwell determine time, flight and throughput", () => {
  const { values, mismatches } = calculateHolding({ siteswap: "3", catches: 120, tempo: 180, dwellPercent: 25 });
  assert.deepEqual(mismatches, []);
  close(values.duration, 40);
  close(values.dwell, 1 / 6);
  close(values.dwellPercent, 25);
  close(values.catchesPerMinute, 180);
  close(values.shortestFlight, 5 / 6);
  close(values.averageFlight, 5 / 6);
  close(values.longestFlight, 5 / 6);
});

test("catch pace sets beat timing through the pattern's catch density", () => {
  const { values, mismatches } = calculateHolding({ siteswap: "55500", catches: 300, catchesPerMinute: 120, dwellPercent: 75 });
  assert.deepEqual(mismatches, []);
  close(values.duration, 150);
  close(values.dwell, 0.45);
  close(values.catchesPerMinute, 120);
});

test("a zero catch pace fits a hold but conflicts with a repeating throw", () => {
  const hold = calculateHolding({ siteswap: "02", duration: 10, catchesPerMinute: 0 });
  assert.deepEqual(hold.mismatches, []);
  assert.equal(hold.values.catchesPerMinute, 0);
  assert.deepEqual(calculateHolding({ siteswap: "02", catchesPerMinute: 100 }).mismatches, ["catchesPerMinute"]);
  assert.deepEqual(calculateHolding({ siteswap: "3", catchesPerMinute: 0 }).mismatches, ["catchesPerMinute"]);
});

test("the held share per object changes at the same catch pace and dwell", () => {
  const timing = { duration: 80, catches: 200, dwellPercent: 75 };
  const three = calculateHolding({ ...timing, siteswap: "3" }).values;
  const five = calculateHolding({ ...timing, siteswap: "5" }).values;
  close(three.catchesPerMinute, five.catchesPerMinute);
  close(three.dwell, five.dwell);
  close(three.heldPercent, 50);
  close(five.heldPercent, 30);
});

test("the calculation distinguishes a non-crossing 2 hold from a toss", () => {
  const hold = calculateHolding({ siteswap: "2", duration: 4, tempo: 150 });
  assert.equal(hold.values.catches, 0);
  close(hold.values.k, 4);
  assert.equal(hold.values.averageFlight, undefined);
  const toss = calculateHolding({ siteswap: "2", duration: 4, tempo: 150, holdTwos: false });
  assert.equal(toss.values.catches, 10);
  assert.equal(toss.values.holdTwos, false);
  close(toss.values.averageFlight, 0.2);
  close(toss.values.average, 0.5);
});

test("441 exposes the exact short alpha step and its share and longest bout", () => {
  const { analysis } = calculateHolding({ siteswap: "441", duration: 90, catches: 200 });
  const step = analysis.timeline.segments.find((segment) => segment.unheld === 3);
  close(step.start, 0.9);
  close(step.end - step.start, 0.0225);
  close(analysis.distribution[3], 1 / 60);
  assert.equal(analysis.bouts.a.count, 1);
  close(analysis.bouts.a.longest, 0.0225);
  assert.ok(analysis.sensitivity.some((point) => point.dwellPercent === 50 && point.a > 0));
});

test("a short measurement changes with start phase, including catch count", () => {
  const settings = { siteswap: "441", tempo: 150, dwellPercent: 50, duration: 0.02 };
  const quiet = calculateHolding({ ...settings, phase: 0 });
  const pass = calculateHolding({ ...settings, phase: 2 });
  close(quiet.values.ak, 0.02);
  assert.equal(quiet.values.catches, 0);
  assert.equal(quiet.values.a, 0);
  close(pass.values.a, 0.02);
  assert.equal(pass.values.catches, 1);
  close(pass.values.catchesPerMinute, 150);
  close(pass.values.windowCatchesPerMinute, 3000);
  assert.equal(pass.values.minimum, 3);
  close(pass.analysis.distribution[3], 1);
});

test("phase measurements include the final catch packet as a whole", () => {
  const { values, mismatches } = calculateHolding({
    siteswap: "([44],4)(0,0)([22],2)", tempo: 150, dwellPercent: 50, phase: 0, catches: 1,
  });
  assert.equal(values.catches, 3);
  close(values.duration, 1.2);
  assert.deepEqual(mismatches, ["catches"]);
});

test("long window totals and bout counts use every cycle", () => {
  const { values, analysis } = calculateHolding({
    siteswap: "441", tempo: 150, dwellPercent: 50, duration: 1200000, phase: 0,
  });
  assert.equal(values.catches, 3000000);
  assert.equal(analysis.bouts.a.count, 1000000);
  close(values.a / values.duration, 1 / 60);
  close(analysis.bouts.a.longest, 0.02);
});

test("an exact mixed bout can continue across the cycle boundary", () => {
  const { values, analysis } = calculateHolding({
    siteswap: "441", phase: 2.9, duration: 0.08, tempo: 150, dwellPercent: 50,
  });
  close(values.ak, 0.08);
  assert.equal(analysis.bouts.ak.count, 1);
  close(analysis.bouts.ak.longest, 0.08);
});

test("a positive window shorter than the timing tolerance still has occupancy", () => {
  const { values } = calculateHolding({ siteswap: "02", tempo: 150, phase: 1, duration: 1e-12 });
  assert.equal(values.minimum, 0);
  assert.equal(values.maximum, 0);
  assert.equal(values.k, values.duration);
});

test("the result exposes other matching timings alongside the chosen default", () => {
  const { values, analysis } = calculateHolding({ siteswap: "3", catches: 200 });
  assert.equal(values.tempo, 150);
  assert.equal(values.dwellPercent, 75);
  assert.ok(analysis.alternatives.some((choice) => choice.dwellPercent !== 75));
  const measured = calculateHolding({ siteswap: "3", tempo: 150, dwellPercent: 75, catches: 200 });
  assert.deepEqual(measured.analysis.alternatives, []);
});

test("an observed window can finish between catches when inferring tempo", () => {
  const examples = [
    { siteswap: "441", duration: 0.42, phase: 1.9, catches: 1, a: 0.104, ak: 0.316, k: 0, dwell: 0.296, tempo: 150 },
    { siteswap: "([44],4)(0,0)([22],2)", duration: 7.3, phase: 0.45, catches: 9, a: 4.215, ak: 0, k: 3.085, dwell: 0.52, tempo: 120 },
  ];
  for (const { tempo, ...input } of examples) {
    const { values, mismatches } = calculateHolding(input);
    assert.deepEqual(mismatches, []);
    close(values.tempo, tempo);
  }
});
