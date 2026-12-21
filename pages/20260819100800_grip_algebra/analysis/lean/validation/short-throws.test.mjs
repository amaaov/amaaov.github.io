import test from "node:test";
import assert from "node:assert/strict";
import { analyse, enumerate, routeCycles } from "./words.mjs";
import { boundaries, eventCounts, immediateReturns, reverseTime } from "./short-throws.mjs";

test("the extended alphabet adds one-beat flights without changing the old default", () => {
  assert.deepEqual([...enumerate(1, 3, true)], ["1", "2", "3"]);
  assert.deepEqual([...enumerate(1, 3)], ["2", "3"]);
});

test("123 has no exchange at one but a double catch at one and a half", () => {
  assert.deepEqual(boundaries("123"), [0, 1]);
  assert.deepEqual([3,4,5,6,7].map(d => eventCounts("123", d)), [4,4,4,3,4]);
});

test("13 has both boundaries and 1 alone has neither", () => {
  assert.deepEqual(boundaries("13"), [1, 1]);
  assert.deepEqual(boundaries("1"), [0, 0]);
});

test("time reversal reads heights in reverse landing order", () => {
  assert.ok("73427342".includes(reverseTime("7423")));
  assert.equal(reverseTime(reverseTime("123")), "123");
});

test("a hidden change in order can alter which ball returns immediately", () => {
  assert.equal(immediateReturns("13", true) - immediateReturns("13", false), 1);
  assert.equal(immediateReturns("1", false), 1);
  assert.equal(immediateReturns("006", false), 0);
});

test("route periods accept ones while the uniform occupancy model excludes them", () => {
  assert.equal(routeCycles("123").period, 6);
  assert.throws(() => analyse("123"), RangeError);
});
