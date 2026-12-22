// Run from the site checkout with node --test. No hardware input.
import assert from "node:assert/strict";
import test from "node:test";
import { occupancyState } from "../20260819100800_grip_algebra/holding.js";
import { summarizeFlights } from "../../demo/juggling_video/measurements.mjs";

function completions(row) {
  const unknown = row.indexOf(null);
  if (unknown < 0) return [row];
  return [false, true].flatMap(value => completions(row.with(unknown, value)));
}

function possibleSigns(row) {
  return new Set(completions(row).map(occupancyState));
}

test("all three-prop observations, independently completing missing decisions", () => {
  const histogram = { "α": 0, "ακ": 0, "κ": 0, "?": 0 };
  let single = 0;
  let resolved = 0;
  for (let index = 0; index < 27; index++) {
    const row = Array.from(index.toString(3).padStart(3, "0"), n => [false, true, null][n]);
    const signs = possibleSigns(row);
    const certain = signs.size === 1 ? [...signs][0] : "?";
    histogram[certain]++;
    assert.equal(certain === "ακ", row.includes(true) && row.includes(false));
    if (row.filter(value => value === null).length === 1) {
      single++;
      if (signs.size === 1) resolved++;
    }
  }
  assert.deepEqual(histogram, { "α": 1, "ακ": 12, "κ": 1, "?": 13 });
  assert.deepEqual([resolved, single], [6, 12]);
  assert.equal(occupancyState([]), "∅");
});

test("video lab timing for a catch followed by a release and the delayed replay", () => {
  function exchange(catchTime, release) {
    const flights = [{ object: 1, release: 0, catchTime }, { object: 2, release, catchTime: 200 }];
    const { values } = summarizeFlights(flights, 90, 120, 2, { observedOnly: false });
    return [values.a, values.ak, values.k];
  }
  assert.deepEqual(exchange(100, 106), [0, 24, 6]);
  for (const [catchDelay, releaseDelay, expected] of [[9, 1, [2, 28, 0]], [1, 9, [0, 16, 14]]]) {
    const caught = 100 + catchDelay;
    const released = 106 + releaseDelay;
    assert.deepEqual(exchange(caught, released), expected);
    assert.deepEqual(exchange(caught - catchDelay, released - releaseDelay), [0, 24, 6]);
  }
});

test("end markers can hide a clock error midway through a take", () => {
  const camera = [50, 5059, 10060];
  const recorder = [0, 5000, 10000];
  const scale = (camera[2] - camera[0]) / (recorder[2] - recorder[0]);
  assert.deepEqual(recorder.map((time, i) => Math.round(camera[i] - camera[0] - scale * time)), [0, 4, 0]);
});

test("a single held prop can have two different handover histories", () => {
  const transfer = [[true, false], [true, true], [false, true]];
  const steady = [[true, false], [true, false], [true, false]];
  const trace = history => history.map(hands => occupancyState([hands.some(Boolean)]));
  assert.deepEqual(trace(transfer), trace(steady));
  assert.deepEqual(trace(transfer), ["κ", "κ", "κ"]);
});

// Each 5 returns to the same phase. Mark the three half-beats before each release.
function schedule(releaseSlots) {
  return Array.from({ length: 10 }, (_, slot) => releaseSlots.map(release =>
    [1, 2, 3].includes((release - slot + 10) % 10)));
}

function mixedRange(rows, capacity = 3) {
  const signs = rows.map(row => {
    const allowed = completions(row).filter(bits => bits.filter(Boolean).length <= capacity);
    assert.ok(allowed.length > 0);
    return new Set(allowed.map(occupancyState));
  });
  const possible = signs.filter(set => set.has("ακ"));
  return [possible.filter(set => set.size === 1).length, possible.length];
}

function eraseOne(rows, capacity = 3) {
  return rows.flatMap((row, slot) => row.map((_, prop) =>
    mixedRange(rows.with(slot, row.with(prop, null)), capacity)));
}

test("mixed duration under one missing half-beat for one prop in each take", () => {
  const clustered = schedule([0, 2, 4]);
  const spaced = schedule([0, 4, 8]);
  for (const rows of [clustered, spaced]) {
    assert.deepEqual([0, 1, 2].map(prop => rows.filter(row => row[prop]).length), [3, 3, 3]);
  }
  assert.deepEqual(mixedRange(clustered), [7, 7]);
  assert.deepEqual(mixedRange(spaced), [8, 8]);
  const left = eraseOne(clustered);
  const right = eraseOne(spaced);
  assert.deepEqual([left.length, right.length], [30, 30]);
  assert.deepEqual([left[12], right[12]], [[7, 8], [8, 9]]);
  const separated = (a, b) => a[1] < b[0];
  assert.equal(left.filter((a, i) => separated(a, right[i])).length, 15);
  assert.equal(left.filter(a => a[1] === 7).length, 21);
  assert.equal(right.filter(b => b[0] === 8).length, 22);
  assert.equal(left.flatMap(a => right.filter(b => separated(a, b))).length, 462);
  const limited = eraseOne(spaced, 2);
  const limitedLeft = eraseOne(clustered, 2);
  assert.deepEqual([right[22], limited[22]], [[7, 8], [8, 8]]);
  assert.equal(limitedLeft.filter((a, i) => separated(a, limited[i])).length, 16);
  assert.equal(limitedLeft.flatMap(a => limited.filter(b => separated(a, b))).length, 483);
});
