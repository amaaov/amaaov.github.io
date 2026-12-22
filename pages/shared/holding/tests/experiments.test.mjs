import assert from "node:assert/strict";
import test from "node:test";
import { groups } from "../classics.mjs";
import { inspect } from "../atlas.mjs";
import { cycle, contacts, phase } from "../contact.mjs";
import { walks, absences, untilHeld } from "../../../20261221163750_the_mathematics_of_juggling/experiments/the_geometry_of_return/walks.mjs";
import { slots } from "../../../20261221163750_the_mathematics_of_juggling/experiments/when_simulators_disagree/slots.mjs";
import { readFileSync } from "node:fs";

test("a full labelled cycle includes every ball and repeats at the next beat of the score", () => {
  for (const [source, beats, names] of [["441",18,"ABC"], ["531",6,"ABC"], ["(4x,4x)",8,"ABCD"],
      ["744",30,"ABCDE"], ["[33]",6,"ABCDEF"], ["9",18,"ABCDEFGHI"]]) {
    const trace = cycle(source, 1);
    assert.equal(trace.length, beats*4, source);
    assert.equal([...new Set(trace.join(""))].sort().join(""), names, source);
    trace.forEach((state,i)=>assert.equal(state, contacts(source,1,beats+(i+.5)/4), source));
  }
});

test("every preset matches the animator and the decimal calculator where applicable", () => {
  const sources = groups.flat();
  assert.equal(new Set(sources).size, sources.length);
  for (const [i,group] of groups.entries()) {
    for (const source of group) {
      const decimal = /^\d+$/.test(source) && inspect(source);
      if (decimal) {
        assert.ok(decimal.valid,source);
        assert.equal(decimal.balls,i+1,source);
      }
      for (const dwell of [.25,.5,.75,1,1.25,1.5]) {
        const trace = cycle(source,dwell);
        if (decimal) assert.equal(trace.length,4*decimal.period,source);
        assert.equal(new Set(trace.join("")).size,i+1,source);
        trace.forEach((state,j)=>assert.equal(state,contacts(source,dwell,(j+.5)/4),source));
      }
    }
  }
});

test("441 and 531 share occupancy at one beat of dwell but divide the work differently", () => {
  for (const [source,shares] of [["441",[20,20,20]],["531",[6,8,6]]]) {
    const trace=cycle(source,1);
    assert.deepEqual([..."ABC"].map(ball=>trace.filter(s=>s.includes(ball)).length),shares);
    assert.equal(trace.filter(s=>s.length===1).length*6,trace.length*5);
    assert.equal(trace.filter(s=>s.length===0).length*6,trace.length);
  }
});

test("equal occupancy shares conceal a permanently held prop", () => {
  for (const [source, dwell, size, fixed] of [["3", 1.5, 6, 0], ["42", 1, 3, 1]]) {
    const trace = cycle(source, dwell);
    assert.equal(trace.filter(s => s.length === 1).length, trace.length/2);
    assert.equal(trace.filter(s => s.length === 2).length, trace.length/2);
    assert.equal(new Set(trace).size, size);
    assert.equal([..."ABC"].filter(p => trace.every(s => s.includes(p))).length, fixed);
    assert.equal(contacts(source, dwell, 0.125), contacts(source, dwell, trace.length/4+0.125));
  }
});
test("cascade splits a simultaneous exchange, 42 has no exchange at this boundary", () => {
  assert.deepEqual([0.75,1,1.25].map(d => phase("3",d).changes), [12,6,12]);
  assert.deepEqual([0.75,1,1.25].map(d => phase("42",d).changes), [4,4,4]);
  assert.deepEqual(phase("3",1).range, [1,1]);
});
test("both walks cover the middle levels including the last-to-first step", () => {
  for (const walk of walks) {
    assert.equal(new Set(walk).size,20);
    walk.forEach((mask,i) => {
      assert.ok([2,3].includes(mask.toString(2).split("1").length-1));
      const change=mask ^ walk[(i+1)%walk.length];
      assert.ok(change && (change & (change-1)) === 0);
    });
    for (let prop=0; prop<5; prop++) {
      const expected=walk.length===20?7:5;
      assert.equal(Math.max(...absences(walk,prop)),expected);
      assert.equal(Math.max(...walk.map((_,t)=>untilHeld(walk,t,prop))),expected);
    }
  }
});
test("replay uses measured releases and keeps holds distinct from empty slots", () => {
  const {witnesses}=JSON.parse(readFileSync(new URL("../../../20260819100800_grip_algebra/analysis/lean/validation/external/observations.json", import.meta.url)));
  assert.deepEqual(slots(witnesses["gswap 13"]), ["1","[31]","3","0"]);
  assert.deepEqual(slots(witnesses["jlab 13"]), ["1","3","1","3"]);
  assert.deepEqual(slots(witnesses["jlab 2"]), ["2H","2H"]);
});
