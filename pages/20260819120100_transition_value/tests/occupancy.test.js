import assert from "node:assert/strict";
import test from "node:test";
import {
  HOLD_SIGN,
  MIXED_SIGN,
  RELEASE_SIGN,
  occupancyFromPositions,
  occupancyLamps,
  occupancyState,
} from "../holding.js";
import { cascadeStaysMixed, flightBeats, sampleOccupancy } from "../schedule.js";
import { classifyTransition, compressOccupancyPath } from "../transition.js";

test("occupancy maps holding vectors onto four freeze signs", () => {
  assert.equal(occupancyState([]), "∅");
  assert.equal(occupancyState([true]), HOLD_SIGN);
  assert.equal(occupancyState([false]), RELEASE_SIGN);
  assert.equal(occupancyState([true, false]), MIXED_SIGN);
});

test("occupancy lamps follow the two existentials", () => {
  assert.deepEqual(occupancyLamps(HOLD_SIGN), { held: true, unheld: false, polymorphy: false });
  assert.deepEqual(occupancyLamps(RELEASE_SIGN), { held: false, unheld: true, polymorphy: false });
  assert.deepEqual(occupancyLamps(MIXED_SIGN), { held: true, unheld: true, polymorphy: true });
});

test("occupancy from positions keeps object identity", () => {
  const positions = [
    { held: false },
    { held: true },
    { held: false },
  ];
  assert.equal(occupancyFromPositions(positions), MIXED_SIGN);
  assert.equal(occupancyState(positions.map((position) => position.held)), MIXED_SIGN);
});

test("flight time follows Ploeger a - 2r in beat units", () => {
  assert.equal(flightBeats(3, 0.75), 1.5);
  assert.equal(flightBeats(3, 0.4), 2.2);
});

test("siteswap 3 stays mixed at human dwell and enters α when dwell drops", () => {
  assert.equal(cascadeStaysMixed(0.7), true);
  assert.equal(cascadeStaysMixed(0.4), false);
  assert.equal(cascadeStaysMixed(0.49999), false);
  assert.equal(cascadeStaysMixed(0.5), true);
  const flashing = sampleOccupancy({
    throws: [3],
    dwellRatio: 0.4,
    holdTwos: true,
    durationBeats: 8,
    step: 0.05,
  });
  const states = new Set(flashing.map((sample) => sample.state));
  assert.ok(states.has(MIXED_SIGN));
  assert.ok(states.has(RELEASE_SIGN));
});

test("hold pattern 02 stays κ under the hold convention", () => {
  const samples = sampleOccupancy({
    source: "02",
    dwellRatio: 0.75,
    holdTwos: true,
    durationBeats: 12,
  });
  assert.ok(samples.every((sample) => sample.state === HOLD_SIGN));
});

test("periodic 55500 visits mixed occupancy and total release", () => {
  const samples = sampleOccupancy({
    source: "55500",
    dwellRatio: 0.75,
    holdTwos: true,
    durationBeats: 20,
  });
  const states = new Set(samples.map((sample) => sample.state));
  assert.ok(states.has(MIXED_SIGN));
  assert.ok(states.has(RELEASE_SIGN));
});

test("occupancy changes alone cannot establish exchange or recovery", () => {
  assert.equal(classifyTransition(HOLD_SIGN, MIXED_SIGN), "release");
  assert.equal(classifyTransition(MIXED_SIGN, RELEASE_SIGN), "enter-total-release");
  assert.equal(classifyTransition(RELEASE_SIGN, MIXED_SIGN), "acquire");
  assert.equal(classifyTransition(MIXED_SIGN, HOLD_SIGN), "return-to-hold");
  assert.equal(classifyTransition(MIXED_SIGN, MIXED_SIGN), "same-sign");
  assert.equal(classifyTransition(RELEASE_SIGN, RELEASE_SIGN), "same-sign");
  assert.equal(classifyTransition(RELEASE_SIGN, HOLD_SIGN), "return-to-hold");
});

test("occupancy path compression keeps runs of the same snapshot", () => {
  assert.deepEqual(
    compressOccupancyPath([MIXED_SIGN, MIXED_SIGN, RELEASE_SIGN, MIXED_SIGN]),
    [MIXED_SIGN, RELEASE_SIGN, MIXED_SIGN],
  );
});
