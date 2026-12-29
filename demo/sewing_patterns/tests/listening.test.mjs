import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";
import { blendFor } from "../blend.mjs";

test("automatic tempos favour a moderate pulse without losing either end of the dial",()=>{
  const tempos=Array.from({length:4096},(_,i)=>blendFor("tempo/"+i,0,{}).tempo);
  assert.ok(tempos.every(t=>t>=60 && t<=180));
  assert.ok(tempos.filter(t=>t>=75 && t<=125).length>tempos.length/2);
  assert.ok(tempos.includes(60) && tempos.includes(180));
});

test("more attacks shorten most automatic loops while both tails and manual duration survive",()=>{
  let shorter=0;
  const times=[];
  for(let i=0;i<256;i++) {
    const first=(tranceStyle,tempo=120,tranceSeconds)=>score("listen/"+i)({
      cue:"enter",tranceGroup:"All",tranceStyle,tranceSeconds,blend:{tempo}
    }).trance.seconds;
    const still=first("Drone"),busy=first("Techno");
    assert.ok(still>=busy);
    if(still>busy) shorter++;
    times.push(busy);
    assert.equal(first("Techno",120,90),90);
    assert.equal(first("Drone",120,90),90);
    assert.ok(first("Scale",180)<=first("Scale",60)+3);
  }
  assert.ok(shorter>200);
  assert.ok(Math.min(...times)<=14 && Math.max(...times)>=110);
});

test("fast percussion keeps its figure with lighter close strokes and a clear first attack",()=>{
  const drums=tempo=>{
    const next=score("weft","Wistful");
    const bars=[];
    for(let i=0;i<40;i++) {
      const b=next({blend:{tempo,attack:1,breaks:1},tranceChance:0,silence:0});
      bars.push(b.events.filter(e=>e.voice===3).map(e=>[e.beat,e.level]));
    }
    return bars;
  };
  const slow=drums(60),quick=drums(180);
  let lighter=0;
  for(const [i,bar] of quick.entries()) {
    assert.deepEqual(bar.map(e=>e[0]),slow[i].map(e=>e[0]));
    for(const [j,[beat,level]] of bar.entries()) {
      const original=slow[i][j][1];
      assert.ok(level>0 && level<=original);
      if(!j || beat-bar[j-1][0]>=.45) assert.equal(level,original);
      if(level<original) lighter++;
    }
  }
  assert.ok(lighter>0);
});
