import assert from "node:assert/strict";
import test from "node:test";
import { scheduleEvents } from "../../../pages/20260819100800_grip_algebra/siteswap.js";
import { retentionMetrics } from "../../../pages/20260819100800_grip_algebra/siteswap_metrics.js";
import { calculateHolding } from "../calculator.mjs";

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);
}

test("the default cascade uses the animator's tempo and dwell", () => {
  const { values, mismatches } = calculateHolding({ siteswap: "3", catches: 200 });
  assert.deepEqual(mismatches, []);
  assert.equal(values.objects, 3);
  assert.equal(values.catches, 200);
  close(values.duration, 80);
  close(values.ak, 80);
  close(values.a, 0);
  close(values.k, 0);
  close(values.dwell, 0.6);
  close(values.average, 1.5);
  assert.equal(values.minimum, 1);
  assert.equal(values.maximum, 2);
});

test("catch count and duration determine tempo while measured dwell determines occupancy", () => {
  const { values, mismatches } = calculateHolding({
    siteswap: "3", catches: 200, duration: 100, dwell: 0.25,
  });
  assert.deepEqual(mismatches, []);
  close(values.average, 2.5);
  close(values.a, 50);
  close(values.ak, 50);
  assert.equal(values.minimum, 2);
  assert.equal(values.maximum, 3);
});

test("state durations can recover total duration and dwell", () => {
  const { values, mismatches } = calculateHolding({
    siteswap: "3", catches: 200, a: 50, ak: 50, k: 0,
  });
  assert.deepEqual(mismatches, []);
  close(values.duration, 100);
  close(values.dwell, 0.25);
});

test("at the dwell boundary, isolated event instants do not affect the extrema", () => {
  const { values } = calculateHolding({ siteswap: "3", duration: 80, catches: 200, average: 2 });
  close(values.dwell, 0.4);
  assert.equal(values.minimum, 2);
  assert.equal(values.maximum, 2);
});

test("441 includes a short all-unheld interval after each 1 at a one-beat dwell", () => {
  for (const dwell of [undefined, 0.45]) {
    const { values, mismatches } = calculateHolding({
      siteswap: "441", catches: 200, duration: 90, dwell,
    });
    assert.deepEqual(mismatches, []);
    close(values.dwell, 0.45);
    close(values.a, 1.5);
    close(values.ak, 88.5);
    close(values.k, 0);
    assert.equal(values.minimum, 2);
    assert.equal(values.maximum, 3);
  }
});

test("a measured dwell for higher throws can coexist with a short 1", () => {
  const { values, mismatches } = calculateHolding({
    siteswap: "441", catches: 200, duration: 80, dwell: 0.6,
  });
  assert.deepEqual(mismatches, []);
  close(values.dwell, 0.6);
  close(values.a, 80 / 60);
  assert.equal(values.maximum, 3);
});

test("441 can infer dwell when the quick pass reaches its minimum flight", () => {
  const { values, mismatches } = calculateHolding({
    siteswap: "441", catches: 200, duration: 90, average: 2.03,
  });
  assert.deepEqual(mismatches, []);
  close(values.dwell, 0.441);
});

test("multiplex and synchronous catch rates count individual objects", () => {
  const { values } = calculateHolding({ siteswap: "([44],4)(0,0)([22],2)", catches: 60 });
  close(values.duration, 48);
  assert.equal(values.objects, 3);
  assert.ok(values.a > 0);
  assert.ok(values.k > 0);
  close(values.a + values.ak + values.k, values.duration);
});

test("a held pattern has zero catches and can retain for an entered duration", () => {
  const { values, mismatches } = calculateHolding({ siteswap: "02", k: 12 });
  assert.deepEqual(mismatches, []);
  assert.equal(values.catches, 0);
  close(values.duration, 12);
  close(values.average, 0);
});

test("a blank pattern can suggest a compatible pattern and infer catches from duration", () => {
  const { values, mismatches } = calculateHolding({ duration: 40, average: 3.5 });
  assert.deepEqual(mismatches, []);
  assert.equal(values.siteswap, "4");
  assert.equal(values.objects, 4);
  assert.equal(values.catches, 100);
  close(values.dwell, 0.2);
});

test("impossible constraints and invalid patterns are reported", () => {
  const { values, mismatches } = calculateHolding({ siteswap: "441", catches: 200, duration: 80, dwell: 0.9 });
  assert.deepEqual(mismatches, ["dwell"]);
  assert.ok(values.dwell <= 0.8);
  assert.throws(() => calculateHolding({ siteswap: "52" }));
  assert.throws(() => calculateHolding({ siteswap: "3", catches: -1 }));
});

test("known duration and dwell can infer tempo and catch count from occupancy", () => {
  const { values, mismatches } = calculateHolding({ siteswap: "3", duration: 100, dwell: 0.25, average: 2.5 });
  assert.deepEqual(mismatches, []);
  assert.equal(values.catches, 200);
  close(values.a, 50);
});

test("consistent observations still determine timing when one state duration is impossible", () => {
  const { values, mismatches } = calculateHolding({
    siteswap: "3", catches: 200, a: 50, ak: 50, k: 1,
  });
  assert.deepEqual(mismatches, ["k"]);
  close(values.duration, 100);
  close(values.dwell, 0.25);
});

test("calculator and article agree on occupancy across pattern families", () => {
  const beatSeconds = 0.4;
  for (const siteswap of ["3", "441", "55500", "5(2,4)1", "2[22]", "([44],4)(0,0)([22],2)"]) {
    const schedule = scheduleEvents(siteswap);
    const throwsPerCycle = schedule.events.filter(({ beat, hold }) => beat >= 0 && beat < schedule.cycleLength && !hold).length;
    const catches = 300 * throwsPerCycle / schedule.cycleLength;
    const highestSharedRatio = schedule.events.some(({ height }) => height === 1) ? 0.45 : 0.5;
    for (const dwellRatio of [0, 0.25, highestSharedRatio]) {
      const { values } = calculateHolding({ siteswap, duration: 120, catches, dwell: 2 * dwellRatio * beatSeconds });
      const metrics = retentionMetrics({ schedule, dwellRatio, beatSeconds });
      close(values.a / values.duration, metrics.pAlpha);
      close(values.ak / values.duration, metrics.pPolymorphy);
      close(values.k / values.duration, metrics.pKappa);
      close(values.average, metrics.objectCount * (1 - metrics.meanNormalizedRetention));
    }
  }
});

test("changing dwell alone retains the default tempo when it fits", () => {
  const { values, mismatches } = calculateHolding({ siteswap: "3", catches: 200, dwell: 0.2 });
  assert.deepEqual(mismatches, []);
  close(values.duration, 80);
  close(values.a, 40);
});
