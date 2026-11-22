import assert from "node:assert/strict";
import test from "node:test";
import { calculateHolding } from "../calculator.mjs";

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);

test("equal-height cascades give the ballistic height, weight and mean contact force", () => {
  for (const [siteswap, height, force, peakMinimum] of [
    ["3", 0.44145, 1.962, 2.943], ["5", 2.40345, 3.27, 4.905],
  ]) {
    const { values, analysis } = calculateHolding({ siteswap, catchesPerMinute: 150, dwellPercent: 75, massGrams: 100 });
    close(values.throwHeight, height);
    close(values.weightNewtons, 0.981);
    close(values.meanContactForce, force);
    close(values.peakForceMinimum, peakMinimum);
    assert.equal(analysis.mechanics.continuousMixed, true);
  }
});

test("measured height can recover pacing or dwell, while force and weight can recover mass", () => {
  const pace = calculateHolding({ siteswap: "5", dwellPercent: 75, throwHeight: 2.40345, weightNewtons: 0.981 });
  assert.deepEqual(pace.mismatches, []);
  close(pace.values.catchesPerMinute, 150);
  close(pace.values.massGrams, 100);

  const dwell = calculateHolding({ siteswap: "5", catchesPerMinute: 150, throwHeight: 2.40345, meanContactForce: 3.27 });
  assert.deepEqual(dwell.mismatches, []);
  close(dwell.values.dwell, 0.6);
  close(dwell.values.massGrams, 100);

  const contact = calculateHolding({ siteswap: "3", catchesPerMinute: 150, massGrams: 100, meanContactForce: 2.943 });
  assert.deepEqual(contact.mismatches, []);
  close(contact.values.dwell, 0.4);
});

test("441 has different heights in its cycle and includes a visible short-pass trajectory", () => {
  const { analysis, values } = calculateHolding({ siteswap: "441", catchesPerMinute: 150, dwellPercent: 50, massGrams: 100 });
  const throws = analysis.mechanics.throws.toSorted((a, b) => a.beat - b.beat);
  assert.deepEqual(throws.map(({ height }) => height), [4, 4, 1]);
  close(throws[0].apex, 1.7658);
  close(throws[2].apex, 0.0004905);
  assert.equal(values.meanContactForce, undefined);
  assert.ok(values.peakForceMinimum > 3 * 0.981);
});

test("constraints distinguish the selected timing from a feasible alternative at the same pace", () => {
  const base = { siteswap: "5", catchesPerMinute: 150, dwellPercent: 75, massGrams: 100 };
  const canAdjust = calculateHolding({ ...base, heightLimit: 2 }).analysis.mechanics;
  assert.equal(canAdjust.selectedFits, false);
  close(canAdjust.feasibleDwell, 100 * (5 - Math.sqrt(16 / 9.81) / 0.4) / 2);
  const tooLow = calculateHolding({ ...base, heightLimit: 1.5 }).analysis.mechanics;
  assert.equal(tooLow.feasibleDwell, undefined);
  const tooWeak = calculateHolding({ ...base, forceLimit: 4 }).analysis.mechanics;
  assert.equal(tooWeak.feasibleDwell, undefined);
  assert.equal(tooWeak.forceExceeded, true);
  const noMass = calculateHolding({ ...base, massGrams: undefined, forceLimit: 4 }).analysis.mechanics;
  assert.equal(noMass.forceUnknown, true);
  assert.equal(noMass.selectedFits, undefined);
});

test("observations report measured capacity change and the break time without extrapolation", () => {
  const { values, analysis } = calculateHolding({
    siteswap: "5", massGrams: 100, initialForceCapacity: 6, finalForceCapacity: 4, observedBreak: 37,
  });
  close(values.capacityChange, -100 / 3);
  assert.equal(values.observedBreak, 37);
  assert.equal(analysis.mechanics.finalCapacityBelowMinimum, true);
});

test("held patterns omit flight heights and cannot reach a continuous mixed state", () => {
  const { values, analysis } = calculateHolding({ siteswap: "02", massGrams: 100, duration: 12 });
  assert.equal(values.throwHeight, undefined);
  close(values.peakForceMinimum, 0.981);
  assert.deepEqual(analysis.mechanics.throws, []);
  assert.equal(analysis.mechanics.continuousMixed, false);
  assert.equal(analysis.mechanics.feasibleDwell, undefined);
});
