import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";
import { palette } from "../palette.mjs";
import { rhythms } from "../rhythms.mjs";

const settings={silence:0,tranceChance:0};
const extensions={polytempo:.66,improvise:1,micro:1,noise:.4,chip:.7};
const part=(b,v)=>b.events.filter(e=>e.voice===v);
const times=(b,v)=>part(b,v).map(e=>e.beat);
function stream(blend,options={},seed="loom0",count=12) {
  const next=score(seed);
  return Array.from({length:count},()=>next({...settings,blend,...options}));
}
const meters=bars=>bars.map(b=>[b.phase,b.rhythm,b.beats]);

test("all starting styles keep the procedural conversation and its replies",()=>{
  for(const style of Object.keys(palette)) {
    const bars=stream({style,tempo:180},{},"loom0",48).filter(b=>b.phase==="Free play");
    assert.ok(bars.length>=10,style);
    assert.ok(bars.some(b=>b.answer),style);
    assert.ok(new Set(bars.map(b=>b.beats)).size>1,style);
    for(const b of bars) for(const e of b.events) {
      assert.ok(e.beat>=0 && e.beat<b.beats && e.length>0 && e.length<=6,style);
      assert.ok(e.note>=28 && e.note<=90,style);
    }
  }
});

test("extended blend settings combine without replacing the generated form or either percussion clock",()=>{
  const base=stream({tempo:180});
  for(const changed of [...Object.entries(extensions).map(([k,v])=>({[k]:v})),extensions]) {
    const blend={tempo:180,...changed};
    const bars=stream(blend);
    assert.deepEqual(meters(bars),meters(base));
    assert.deepEqual(bars,stream(blend));
    for(const [i,b] of bars.entries()) {
      for(const v of [1,3]) assert.deepEqual(times(b,v),times(base[i],v));
      if(b.answer) {
        const {voice,from,note}=b.answer;
        assert.equal(note,part(b,voice)[0].note);
        assert.equal(note,part(bars[i-1],from).at(-1).note);
      }
    }
  }
  const timed=stream({improvise:1});
  assert.notDeepEqual(timed.map(b=>times(b,2)),base.map(b=>times(b,2)));
  const bent=stream({micro:1});
  for(const v of [2,4]) {
    const delta=v===2?.5:-.5;
    assert.ok(bent.some((b,i)=>part(b,v).some((e,j)=>e.note===part(base[i],v)[j].note+delta)));
    assert.equal(part(bent.at(-1),v).at(-1).note%12,bent.at(-1).tonic%12);
  }
});

test("the reed clock follows elapsed musical beats through changing meters and into later sections",()=>{
  const bars=stream({polytempo:.66},{},"loom0",80);
  let start=0,after=false;
  for(const b of bars) {
    if(b.start) start=0;
    if(b.phase!=="Theme") for(const t of times(b,4)) {
      const pulses=(start+t)*1.33;
      assert.ok(Math.abs(pulses-Math.round(pulses))<1e-8);
      if(b.phase!=="Free play") after=true;
    }
    start+=b.beats;
  }
  assert.ok(after);
  assert.ok(new Set(bars.slice(0,12).map(b=>b.beats)).size>1);
});

test("a named meter governs the accompaniment, a captured voice owns only its part",()=>{
  for(const blend of [undefined,extensions]) {
    for(const rhythm of Object.keys(rhythms)) {
      const bars=stream(blend,{rhythm});
      assert.ok(bars[1].answer,rhythm);
      assert.ok(bars.every(b=>b.rhythm===rhythm));
      if(rhythm==="Aksak") assert.deepEqual(times(bars[0],3),[0,1,2]);
    }
    for(const entry of ["Loop","Cycle","Aperiodic","Unique"]) {
      const bars=stream(blend,{entries:{1:entry}});
      assert.ok(bars[1].answer,entry);
      if(entry==="Cycle") assert.deepEqual(times(bars[2],1),[]);
      if(entry==="Loop") assert.deepEqual(times(bars[0],1),times(bars[4],1));
      if(entry==="Unique") assert.equal(new Set(bars.slice(0,5).map(b=>times(b,1).join())).size,5);
    }
  }
  for(const voice of [2,4]) {
    const bars=stream(extensions,{entries:{[voice]:"Cycle"}});
    assert.ok(bars.every(b=>!b.answer));
    assert.deepEqual(times(bars[2],voice),[]);
  }
});

test("noise and chip controls reach generated, captured and collective atmosphere notes",()=>{
  for(const options of [{},{entries:{0:"Loop"}},{tranceGroup:"All",tranceStyle:"Drone",cue:"enter"}]) {
    const [bar]=stream({noise:.3,chip:.8},options,"loom0",1);
    assert.ok(part(bar,0).length);
    for(const e of part(bar,0)) {
      assert.equal(e.noise,.3);
      assert.equal(e.chip,.8);
      assert.ok(!e.sustain);
    }
  }
});

test("quarter-tone inflections cannot cancel the narrow interval at the split",()=>{
  for(const seed of ["loom0","loom23"]) {
    const bars=stream({micro:1,improvise:1},{scale:"Major"},seed);
    const split=bars.find(b=>b.roles[2]==="Solo" && b.roles[4]==="Solo" && part(b,2).length!==part(b,4).length);
    const pan=part(split,2)[0],reed=part(split,4)[0];
    assert.notEqual(pan.note,reed.note);
    assert.equal(pan.beat,reed.beat);
  }
});

test("inserting a collective passage suspends the reed clock and the pending reply",()=>{
  const a=score("loom0"),b=score("loom0"),opts={...settings,blend:extensions};
  a(opts); b(opts);
  a({...opts,cue:"enter"});
  a({...opts,cue:"return"});
  a(opts);
  const written=bar=>bar.events.map(e=>[e.voice,e.beat,e.note,e.length]);
  for(let i=0;i<12;i++) {
    const resumed=a(opts),reference=b(opts);
    assert.deepEqual(written(resumed),written(reference));
    assert.deepEqual(resumed.answer,reference.answer);
  }
});

test("every reed rate counts through silent bars and fractional meters without rounding a boundary twice",async()=>{
  const {reedClock}=await import("../rhythms.mjs");
  for(let rate=101;rate<=150;rate++) {
    const clock=reedClock(),speed=(rate-100)/50;
    let start=0;
    for(let i=0;i<96;i++) {
      const d=3+i%6,units=Math.round(420*4*(2+i%3)/d);
      const line=clock(units/420,i%5?speed:0);
      if(i%5) {
        const first=Math.ceil(start*rate/42000),end=Math.ceil((start+units)*rate/42000);
        assert.equal(line.line.length,end-first);
        for(const [j,t] of line.line.entries()) {
          assert.ok(t>=0 && t<units/420);
          assert.ok(Math.abs((start/420+t)*rate/100-first-j)<1e-9);
        }
      }
      start+=units;
    }
  }
});
