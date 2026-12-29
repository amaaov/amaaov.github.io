import test from "node:test";
import assert from "node:assert/strict";
import { timeline, clock } from "../timeline.mjs";

test("jumps count from the sounding bar, reuse previous choices and sum variable durations",()=>{
  let count=0;
  const line=timeline(()=>({duration:++count/2}));
  const first=line.take();
  line.take();
  line.jump(first.index,4);
  const target=line.take();
  assert.equal(target.seconds,5);
  assert.equal(target.bar.duration,2.5);
  line.jump(target.index,-4);
  assert.equal(line.take().bar,first.bar);
  assert.ok(line.replaying);
  line.jump(first.index,4);
  assert.equal(line.take().bar,target.bar);
  assert.equal(line.replaying,false);
  assert.equal(count,5);
  assert.equal(line.take().seconds,7.5);
  assert.equal(clock(3599.99),"59:59");
  assert.equal(clock(3600),"1:00:00");
});

test("old bars expire without resetting the clock or skipping the oldest available bar",()=>{
  const line=timeline(()=>({duration:2}));
  for(let i=0;i<200;i++) line.take();
  assert.ok(line.first>0);
  line.jump(199,-200);
  assert.equal(line.take().seconds,line.first*2);
});
