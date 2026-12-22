import test from "node:test";
import assert from "node:assert/strict";
import {compare} from "../../../20261221163750_the_mathematics_of_juggling/experiments/switching_clocks/switching.mjs";

test("the two scores have one two-tick labelled switching window at every common dwell", () => {
  const gripCounts = [3600,2715,1980,1449,1024,705,548];
  for (const [d, count] of gripCounts.entries()) {
    const {cells} = compare(d);
    const matches = key => cells.filter(cell => cell[key]);
    assert.equal(cells.length,3600);
    assert.equal(matches("sign").length,[3600,2768,2192,1896,1792,1880,2080][d]);
    assert.equal(matches("heldSet").length,[3600,2724,2016,1512,1120,840,704][d]);
    assert.ok(cells.every(c=>(!c.grip||c.heldSet)&&(!c.heldSet||c.occupancy)&&(!c.occupancy||c.sign)));
    assert.equal(matches("grip").length,count);
    assert.equal(matches("occupancy").length,[3600,2744,2096,1668,1376,1220,1200][d]);
    assert.deepEqual(matches("events").map(c=>[c.h,c.o]),[[48,24],[49,25]]);
    assert.deepEqual(matches("renamed").filter(c=>!c.events).map(c=>[c.h,c.o]),
      Array.from({length:10},(_,i)=>[20+i,26+i]));
    assert.equal(matches("velocity").length,0);
  }
  for(const d of [-1,7,3.5]) assert.throws(()=>compare(d),RangeError);
});

test("identical hands can hide different commitments, and a catch time can hide a different flight",()=>{
  const {hands, objects} = compare(4);
  assert.deepEqual(hands[49].map(p=>[p.hand,p.held,p.left]),[[0,false,7],[0,true,1],[1,false,7]]);
  assert.equal(hands[49][0].flight - objects[25][0].flight,3);
  assert.equal(hands[55][1].left,16);
  assert.equal(objects[55][1].left,7);
  assert.equal(objects[26][1].left,16);
  assert.equal(hands[50][1].left,21);
});

test("the extra window reverses the outer labels only",()=>{
  const {cells} = compare(4);
  assert.equal(cells[20*60+26].assignment,"CBA");
  assert.equal(cells[49*60+25].assignment,"ABC");
  assert.equal(cells[55*60+55].assignment,null);
});

test("the largest difference in empty-hand time occurs at five ticks",()=>{
  const counts=Array.from({length:7},(_,d)=>compare(d).empty);
  assert.deepEqual(counts,[[60,60],[52,52],[44,44],[36,38],[28,32],[20,26],[16,20]]);
});
