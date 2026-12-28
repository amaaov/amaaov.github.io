import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";
import { read, movement } from "../faders.mjs";

test("moves join at bar lines, stay in range and carry long throws across bars",()=>{
  const next=score("sweep");
  let previous,unfinished=0;
  for(let i=0;i<240;i++) {
    const {fx,duration}=next();
    const {moves}=fx;
    for(const [name,line] of Object.entries(moves)) {
      if(previous) assert.equal(read(line,0),read(previous[name],Infinity),name);
      assert.ok(line.span<=duration && line.span>=0);
      for(const value of line.points) assert.ok(Number.isFinite(value),name);
    }
    for(const value of moves.feedback.points) assert.ok(value>=0 && value<.8);
    for(const value of moves.compression.points) assert.ok(value>=1 && value<=10);
    for(const value of moves.level2.points) assert.ok(value>=0 && value<=1);
    for(const value of moves.pan4.points) assert.ok(Math.abs(value)<=1);
    if(Math.abs(read(moves.delay,duration)-fx.delay)>.01) unfinished++;
    previous=moves;
  }
  assert.ok(unfinished>0);
});

test("big delay throws limit pitch slew and pull back feedback before a slow recovery",()=>{
  const move=movement("tape");
  const frame={bpm:75,phase:"Together",roles:["Support"],beats:4};
  const bar=delay=>move({...frame,fx:{delay,feedback:.75,compression:3}},{});
  bar(.32);
  const a=bar(1.48);
  for(let i=1;i<a.delay.points.length;i++) {
    const dv=a.delay.points[i]-a.delay.points[i-1];
    assert.ok(dv>0 && dv*(a.delay.points.length-1)/a.delay.span<=.16);
  }
  assert.ok(read(a.feedback,.8)<.75);
  assert.ok(a.feedback.span<a.delay.span);
  let b;
  for(let i=0;i<10;i++) b=bar(1.48);
  assert.ok(Math.abs(read(b.delay,3.2)-1.48)<1e-6);
  assert.ok(Math.abs(read(b.feedback,3.2)-.75)<1e-6);
});

test("seed and musical situation shape the speed independently of the notes",()=>{
  function take(seed,phase) {
    const move=movement(seed);
    const bar=cutoff=>move({bpm:72,beats:4,phase,roles:["Support"],fx:{cutoff,compression:4}},{});
    bar(900);
    return bar(4000);
  }
  const drift=take("silk","Drift");
  assert.deepEqual(drift,take("silk","Drift"));
  assert.notDeepEqual(drift,take("cotton","Drift"));
  assert.ok(read(drift.cutoff,.5)<read(take("silk","Free play").cutoff,.5));
  const slow=score("thread"),fast=score("thread");
  for(let i=0;i<40;i++) {
    const a=slow({faderSpeed:.5}),b=fast({faderSpeed:2});
    const notes=bar=>bar.events.map(({pan,drift,...note})=>note);
    assert.deepEqual(notes(a),notes(b));
    assert.deepEqual([a.phase,a.bpm,a.duration],[b.phase,b.bpm,b.duration]);
  }
});

test("quick level drops are rare and the player can disable them",()=>{
  for(const quick of [true,false]) {
    const next=score("drop");
    let drops=0;
    for(let i=0;i<600;i++) {
      const {level1}=next({quick}).fx.moves;
      if(level1.span<.25 && read(level1,0)-read(level1,.25)>.2) drops++;
    }
    if(quick) assert.ok(drops>0 && drops<30);
    else assert.equal(drops,0);
  }
});

test("the same delay destination needs less feedback at higher fader speeds",()=>{
  function take(faderSpeed) {
    const move=movement("shuttle");
    const bar=delay=>move({bpm:60,beats:8,phase:"Theme",roles:["Support"],
      fx:{delay,feedback:.7,compression:delay===.5?1:10}},{faderSpeed});
    bar(.5);
    return bar(.6);
  }
  const fast=take(2),slow=take(.5);
  assert.ok(read(fast.delay,1)>read(slow.delay,1));
  assert.ok(read(fast.feedback,2)<read(slow.feedback,2));
  for(const {compression} of [fast,slow]) {
    const {points,span}=compression;
    for(let i=1;i<points.length;i++)
      assert.ok((points[i]-points[i-1])*(points.length-1)/span<=3);
  }
});
