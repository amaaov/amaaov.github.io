import test from "node:test";
import assert from "node:assert/strict";
import { cycle } from "../contact.mjs";
import { scheduleEvents } from "../../../20260819100800_grip_algebra/siteswap.js";
import { jointTime, twelveBeats } from "../../../20261221163750_the_mathematics_of_juggling/experiments/the_ball_that_never_leaves/joint.mjs";

test("the four-ball pair has the same label routes by hand and height inventory",()=>{
  const inventories=twelveBeats.map(word=>{
    const {events,cycleLength,ballCount}=scheduleEvents(word,true,12);
    assert.equal(ballCount,4);
    assert.equal(cycleLength,12);
    const cycleEvents=events.filter(e=>e.beat>=0 && e.beat<12);
    for(const e of cycleEvents) {
      assert.equal(e.fromHand,e.toHand);
      assert.equal(e.height,[6,4,6,4][e.ball]);
    }
    return cycleEvents.map(e=>[e.ball,e.fromHand,e.toHand,e.height]).sort();
  });
  assert.deepEqual(inventories[0],inventories[1]);
  assert.equal(inventories[0].length,10);
});

test("all fourteen proper joint shares agree, including at the dwell threshold",()=>{
  for(const d of [.5,.75,1,1.25,1.5]) {
    const [a,b]=twelveBeats.map(word=>cycle(word,d));
    assert.equal(jointTime(a,[]),null);
    for(let i=1;i<15;i++) {
      const group=[..."ABCD"].filter((_,j)=>i&(1<<j));
      assert.equal(jointTime(a,group),jointTime(b,group));
    }
    assert.equal(jointTime(a,[..."ABCD"]),Math.max(d-1,0)/12);
    assert.equal(jointTime(b,[..."ABCD"]),0);
    const mixed=trace=>trace.filter(s=>s.length>0&&s.length<4).length;
    assert.equal(mixed(b)-mixed(a),8*Math.max(d-1,0));
  }
});

test("a synchronous pair and a one-hand double share the same named sets on this grid",()=>{
  for(const d of [.5,.75,1,1.25,1.5]) assert.deepEqual(cycle("[44]0",d),cycle("(4,4)",d));
});

test("the twelve cyclic packet unions differ by exactly one on each of the sixteen sets",()=>{
  const delta=new Int8Array(16);
  for(const [index,word] of twelveBeats.entries()) {
    const {events,cycleLength}=scheduleEvents(word,true,12);
    const packets=new Uint8Array(cycleLength);
    for(const event of events) if(event.beat>=0 && event.beat<cycleLength) {
      packets[event.beat]|=1<<event.ball;
    }
    packets.forEach((mask,i)=>{
      delta[mask|packets[(i+1)%cycleLength]]+=index===0 ? 1 : -1;
    });
  }
  delta.forEach((difference,set)=>{
    const bits=set.toString(2).split("1").length-1;
    assert.equal(difference,bits%2===0 ? 1 : -1);
  });
});

test("without successive rests the single shares still fail to identify mixed time",()=>{
  for(const d of [1.25,1.5,1.75]) {
    const [regular,packet]=["4","4[44]40"].map(word=>cycle(word,d));
    for(const ball of "ABCD") {
      for(const trace of [regular,packet]) assert.equal(jointTime(trace,[ball]),d/4);
    }
    assert.equal(jointTime(packet,["B","C"]),d/4);
    assert.equal(jointTime(regular,["B","C"]),(d-1)/4);
    const mixed=trace=>trace.filter(s=>s.length>0&&s.length<4).length/trace.length;
    assert.equal(mixed(regular),1);
    assert.equal(mixed(packet),1-(2-d)/4);
  }
});
