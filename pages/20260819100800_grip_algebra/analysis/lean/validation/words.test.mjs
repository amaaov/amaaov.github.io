import test from "node:test";
import assert from "node:assert/strict";
import { analyse, isRepresentative, enumerate } from "./words.mjs";

test("the small alphabet reproduces the previous independent counts", () => {
  const cases = [...enumerate(6, 5)];
  assert.equal(cases.length, 526);
  assert.equal(cases.filter(word => analyse(word).exchanges > 0).length, 378);
});

test("rotation and whole repetitions give one shortest representative", () => {
  const words = ["0246", "2460", "02460246", "024602460246", "0642", "3", "33", "333"];
  assert.deepEqual(words.filter(isRepresentative), ["0246", "0642", "3"]);
});

test("the same digits permit a constant count with exchanges or a varying count without them", () => {
  const a = analyse("0246"), b = analyse("0642");
  assert.deepEqual(a.counts[1], [1,2,1,0]);
  assert.deepEqual(b.counts[1], [1,1,1,1]);
  assert.deepEqual([a.exchanges, b.exchanges], [0,2]);
});

test("a permanent hold needs a complete chain of twos", () => {
  assert.deepEqual(["2", "222", "42", "028242", "022842"].map(w => analyse(w).fixed), [2,2,1,1,0]);
});

test("identical occupancy can hide different labelled periods", () => {
  const a = analyse("23456"), b = analyse("25364");
  assert.deepEqual(a.counts, b.counts);
  assert.deepEqual([a.period, b.period], [30,10]);
});
