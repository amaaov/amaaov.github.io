import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";

const options={blend:{tempo:180},silence:0,tranceChance:0};
const notes=(b,v)=>b.events.filter(e=>e.voice===v);

function section(seed,phase,settings) {
  const next=score(seed),bars=[];
  for(let i=0;i<80;i++) {
    const b=next(settings);
    if(b.phase===phase) bars.push(b);
    else if(bars.length) return bars;
  }
  assert.fail("missing "+phase);
}

test("the seed composes the meter, roles and nested clocks for each exchange",()=>{
  const forms=new Set(),meters=new Set(),ratios=new Set(),periods=new Set(),leaders=new Set();
  for(let i=0;i<96;i++) {
    const bars=section("clock"+i,"Free play",options);
    const period=bars.length/2;
    periods.add(period);
    leaders.add(bars[0].roles.indexOf("Solo"));
    forms.add(bars.map(b=>b.rhythm).join());
    assert.ok(bars.reduce((sum,b)=>sum+b.duration,0)>=9-1e-8);
    for(const b of bars.slice(0,period)) {
      meters.add(b.rhythm);
      const bass=notes(b,1),drum=notes(b,3);
      const aligned=part=>part.every((e,k)=>Math.abs(e.beat-k*b.beats/part.length)<1e-9);
      if(aligned(bass) && aligned(drum)) ratios.add(bass.length+"/"+drum.length);
    }
  }
  assert.ok(forms.size>80,"different meter paths");
  assert.ok(periods.size>=3);
  assert.deepEqual(leaders,new Set([2,4]));
  for(const n of [3,5,7,9,11]) assert.ok(meters.has(n+"/8"));
  for(const pair of ["3/5","3/4","3/7","2/7","4/3"]) {
    assert.ok(meters.has(pair),pair);
    assert.ok(ratios.has(pair),pair);
  }
  assert.ok(ratios.size>12);
});

test("fractional pulses carry the remaining phase into the next bar and close on repeat",()=>{
  let displaced=0;
  for(let i=0;i<24;i++) {
    const bars=section("carry"+i,"Free play",options);
    for(const voice of [1,3]) {
      let phase=0;
      for(const b of bars) {
        const events=notes(b,voice);
        const step=events[1].beat-events[0].beat;
        assert.ok(Math.abs(events[0].beat/step-phase)<1e-9);
        if(phase>.01) displaced++;
        phase=(events.at(-1).beat+step-b.beats)/step;
        assert.ok(phase>=-1e-9 && phase<1);
        assert.ok(Math.abs(phase*100-Math.round(phase*100))<1e-8);
      }
      assert.ok(Math.abs(phase)<1e-9);
    }
  }
  assert.ok(displaced>40);
});

test("Dub melodies and Drift pairs go beyond the former short lists",()=>{
  const motifs=new Set(),pairs=new Set();
  for(let i=0;i<64;i++) {
    const settings={silence:0,tranceChance:0,rhythm:"Dub"};
    const seed="duet/"+i;
    const [bar]=section(seed,"Drift",settings);
    pairs.add(bar.roles.join());
    const [theme]=section(seed,"Theme",settings);
    const onsets=notes(theme,2).map(e=>e.beat);
    assert.equal(onsets.length,4);
    assert.ok(onsets.every((x,j)=>x>=0 && x<4 && (!j || x>onsets[j-1])));
    motifs.add(onsets.join());
  }
  assert.ok(motifs.size>16);
  assert.ok(pairs.size>12);
});

test("changing tuning during a conversation does not play the old scale or claim a stale reply",()=>{
  const next=score("loom0");
  const opts={...options,progression:"Drone"};
  const first=next({...opts,scale:"Major"});
  assert.equal(first.phase,"Free play");
  for(let i=0;i<5;i++) {
    const b=next({...opts,scale:"5 equal"});
    if(!i) assert.equal(b.answer,undefined);
    for(const e of b.events) if(e.voice!==3) {
      const degree=(e.note-b.tonic)/2.4;
      assert.ok(Math.abs(degree-Math.round(degree))<1e-8);
    }
  }
});
