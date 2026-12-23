// Reproduce the draft's budget in cents and its timing bounds in microseconds.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const balls = 7;
const board = 1718;
const perBall = 1500 + board + 1200 + 1200 + 2500;
const shared = board + 3000 + 4000 + 5000 + 10000;
const total = balls * perBall + shared;
const ceiling = 100000;

test("budget and alternatives at the displayed prices", () => {
  assert.deepEqual([perBall, balls * perBall, shared, total, ceiling - total],
    [8118, 56826, 23718, 80544, 19456]);
  assert.equal(total - 1500 * balls, 70044);
  assert.equal(total + 1000 * balls, 87544);
  assert.equal(total + 4 * 5000, 100544);
  assert.equal(total - (balls + 1) * (board - 1090), 75520);
  const reused = total - (balls + 1) * (board - 1090) - balls * 1500;
  assert.deepEqual([reused, reused + 6 * 5000, reused + 7 * 5000], [65020, 95020, 100020]);
  assert.equal(total - board + 1074, 79900);
  assert.ok(total + balls * 2779 < ceiling && total + balls * 2780 >= ceiling);
});

const frame = 24 + 1 + 3 + 4 + 7 + 4;
const header = 1 + 1 + 4 + 4 + 4;
const protection = 8 + 8;
const period = 2000;
function burst(n, extra) {
  // At 1 Mbit/s each bit takes one microsecond.
  return balls * 8 * (frame + header + extra + 2 * n);
}

test("fixed blocks on a single channel, aligned senders and latest delivery", () => {
  for (const extra of [0, protection]) {
    const possible = [];
    // Five sampling intervals already take the entire deadline.
    for (let n = 1; n <= 5; n++) {
      const work = burst(n, extra);
      if (work <= n * period && n * period + work <= 10000) possible.push(n);
    }
    assert.deepEqual(possible, extra ? [] : [2, 3]);
  }
});

test("one sample per change, with separate 50 Hz snapshots", () => {
  const changes = burst(1, protection);
  assert.equal(changes * 50, 210000);
  assert.equal(period + changes, 6200);
  // A full round of snapshots queued ahead could consume the margin.
  assert.equal(period + 2 * changes, 10400);
});

test("published table reports both bounds for each block size", () => {
  const draft = readFileSync(new URL("./seven-props.md", import.meta.url), "utf8");
  for (let n = 1; n <= 4; n++) {
    const values = [n];
    for (const extra of [0, protection]) {
      const work = burst(n, extra);
      values.push((100 * work / (period * n)).toFixed(1) + "%",
        ((period * n + work) / 1000).toFixed(3) + " ms");
    }
    assert.ok(draft.includes("| " + values.join(" | ") + " |"), values.join(" "));
  }
});
