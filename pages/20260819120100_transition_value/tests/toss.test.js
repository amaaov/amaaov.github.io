import assert from "node:assert/strict";
import test from "node:test";
import { trajectoryPositions } from "../toss.js";

const HANDS = [
  { x: 0.32, y: 0.84 },
  { x: 0.68, y: 0.84 },
];

function displacement(before, after, index) {
  const left = before.positions[index];
  const right = after.positions[index];
  return Math.hypot(right.x - left.x, right.y - left.y);
}

test("held 02 object travels continuously across a throw-beat boundary", () => {
  const before = trajectoryPositions({
    source: "02",
    dwellRatio: 0.75,
    holdTwos: true,
    timeBeat: 1.99,
    hands: HANDS,
  });
  const after = trajectoryPositions({
    source: "02",
    dwellRatio: 0.75,
    holdTwos: true,
    timeBeat: 2.01,
    hands: HANDS,
  });
  assert.equal(before.positions[0].held, true);
  assert.equal(after.positions[0].held, true);
  assert.ok(displacement(before, after, 0) < 0.04);
});

test("cascade occupancy follows actual held flags on the court", () => {
  const pictured = trajectoryPositions({
    source: "3",
    dwellRatio: 0.7,
    holdTwos: true,
    timeBeat: 18.2,
    hands: HANDS,
  });
  const held = pictured.positions.filter((position) => position.held).length;
  assert.equal(pictured.held, held);
  assert.equal(pictured.state === "ακ" || pictured.state === "α" || pictured.state === "κ", true);
});
