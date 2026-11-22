import assert from "node:assert/strict";
import test from "node:test";
import { parseDuration } from "../duration.mjs";

test("durations accept clock, spaced and unit-labelled minutes and seconds", () => {
  for (const text of ["1:30", "01:30", "1.30", "01.30", "1 30", "1 minute 30 seconds", "1m 30s", "1 min 30 sec"]) {
    assert.equal(parseDuration(text), 90, text);
  }
  assert.equal(parseDuration("12 minutes 6 seconds"), 726);
});

test("plain seconds and explicit fractional seconds are accepted", () => {
  assert.equal(parseDuration("90"), 90);
  assert.equal(parseDuration(" 1.30 s "), 1.3);
  assert.equal(parseDuration("1,30"), 1.3);
  assert.equal(parseDuration("1:30.5"), 90.5);
  assert.equal(parseDuration(".25 s"), 0.25);
});

test("dwell accepts decimal seconds alongside unambiguous clock forms", () => {
  assert.equal(parseDuration("0.25", { dottedClock: false }), 0.25);
  assert.equal(parseDuration("0:00.25", { dottedClock: false }), 0.25);
  assert.equal(parseDuration("0 minutes 0.25 seconds", { dottedClock: false }), 0.25);
});

test("invalid or out-of-range durations are rejected", () => {
  for (const text of ["1:60", "1.85", "1 99", "1:30:00", "1 minute sixty seconds", "-12", "90 ms", "1000000001"]) {
    assert.ok(Number.isNaN(parseDuration(text)), text);
  }
});
