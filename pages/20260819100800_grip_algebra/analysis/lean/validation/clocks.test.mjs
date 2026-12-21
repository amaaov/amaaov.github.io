import test from "node:test";
import assert from "node:assert/strict";
import { events, compare } from "./clocks.mjs";

test("the inversion creates two immediate returns in four labelled beats of 13", () => {
  const change = compare("1313",16,5,3);
  assert.equal(change.gain,2);
  assert.equal(change.distinct,true);
  assert.equal(compare("3131",16,5,3).gain,2);
});

test("equal numbers of simultaneous events can have opposite signs", () => {
  const result = compare("13",17,3,3);
  assert.equal(result.fixed.groups,result.early.groups);
  assert.equal(result.fixed.pairedCatches,1);
  assert.equal(result.early.pairedReleases,1);
  assert.ok(result.distinct);
});

test("long flights spanning several copies cannot return in the first copy", () => {
  assert.equal(events("9",16,5,3,false).immediate,0);
  assert.equal(compare("2",10,5,3).distinct,false);
  assert.equal(compare("0134",17,2,3).distinct,false);
  assert.equal(compare("0413",17,2,3).distinct,true);
  assert.throws(()=>compare("13",18,5,3),RangeError);
});

test("the destination hand controls the inversion, including a catch across the seam", () => {
  assert.equal(compare("13",[14,16],5,3).gain,0);
  assert.equal(compare("13",[16,14],5,3).gain,1);
  assert.equal(compare("31",[14,16],5,3).gain,1);
  assert.throws(()=>compare("13",[10,17],5,3),RangeError);
  assert.throws(()=>compare("13",[16],5,3),RangeError);
});
