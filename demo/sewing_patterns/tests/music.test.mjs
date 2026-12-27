import test from "node:test";
import assert from "node:assert/strict";
import { score, voices, moods } from "../music.mjs";
import { clarinet, rate } from "../clarinet.mjs";

const bars=(seed,mood,n)=>Array.from({length:n},score(seed,mood));
test("a music seed replays the arrangement, including solos and mix automation",()=>{
  const a=bars("linen","Journey",120);
  assert.deepEqual(a,bars("linen","Journey",120));
  assert.notDeepEqual(a,bars("flax","Journey",120));
  assert.deepEqual(new Set(a.map(b=>b.mood)),new Set(moods));
  assert.deepEqual(new Set(a.map(b=>b.phase)),new Set(["Drift","Solo","Together","Theme","Free play","Echoes","Rest"]));
  assert.deepEqual(new Set(a.filter(b=>b.phase==="Solo").map(b=>b.roles.indexOf("Solo"))),
    new Set(voices.map((_,i)=>i)));
  assert.ok(a.some(b=>b.phase==="Drift" && b.events.some(e=>Math.abs(e.beat*24-Math.round(e.beat*24))>.01)));
  for(const phase of ["Together","Theme"]) {
    const group=a.filter(b=>b.phase===phase);
    assert.ok(group.every(b=>b.events.every(e=>Number.isInteger(4*e.beat))));
    assert.ok(group.every(b=>voices.every((_,i)=>b.events.some(e=>e.voice===i))));
  }
  for(const k of ["delay","feedback","cutoff","room","drive","bass","width"])
    assert.ok(new Set(a.map(b=>b.fx[k])).size>2,k);
});

test("roles, envelopes, pitch and feedback stay bounded over long sessions",()=>{
  for(const mood of moods) {
    const next=score("long form",mood);
    for(let i=0;i<600;i++){
      const b=next();
      assert.equal(b.mood,mood);
      assert.ok(b.bpm>=56 && b.bpm<=90);
      assert.equal(b.roles.length,voices.length);
      assert.ok(b.fx.feedback>=0 && b.fx.feedback<.8);
      assert.ok(b.fx.delay>0 && b.fx.delay<2);
      assert.ok(b.fx.cutoff>=600 && b.fx.cutoff<10000);
      assert.equal(!b.events.length,["Echoes","Rest"].includes(b.phase));
      for(const [j,role] of b.roles.entries())
        assert.equal(b.events.some(e=>e.voice===j),role!=="Rest");
      for(const e of b.events) {
        assert.ok(e.beat>=0 && e.beat<4 && e.length>0 && e.length<=6);
        assert.ok(e.note>=28 && e.note<=90);
        assert.ok(Math.abs(e.pan)<=1 && e.level>0 && e.level<=1);
      }
    }
  }
});

test("seeds change the opening, form, themes and playing techniques within one mood",()=>{
  const casts=new Set(),lengths=new Set(),lines=new Set();
  const palette=voices.map(()=>new Set());
  for(let i=0;i<32;i++) {
    const next=score(String(i),"Wistful");
    let bar,n=0;
    do {
      bar=next();
      if(!n++) casts.add(bar.roles.join());
      if(bar.phase==="Theme" && !bar.bar) lines.add(bar.events.filter(e=>e.voice===2).map(e=>e.beat).join());
      for(const e of bar.events) palette[e.voice].add(e.technique);
    } while(bar.phase!=="Rest" && n<50);
    lengths.add(n);
  }
  assert.ok(casts.size>=5,"varied openings");
  assert.ok(lengths.size>=4,"varied form");
  assert.ok(lines.size>=4,"varied handpan rhythms");
  assert.ok(palette.every(t=>t.size>=3));
  assert.ok(palette[3].size>=4);
  console.log("32 seeds · openings",casts.size,"lengths",lengths.size,"theme rhythms",lines.size);
});

test("timbre controls preserve score timing and use bounded seeded automation",()=>{
  const dry=score("reed"),wild=score("reed"),auto=score("reed");
  const observed=new Set();
  for(let i=0;i<80;i++) {
    const a=dry({experiment:0,skin:0}),b=wild({experiment:1,skin:1}),c=auto();
    assert.equal(a.fx.fm,0);
    assert.equal(b.fx.skin,1);
    assert.equal(a.fx.skin,0);
    assert.deepEqual(a.events,b.events);
    assert.deepEqual(b.events,c.events);
    for(const {fx} of [a,b,c]) {
      assert.ok(fx.resonance>=0 && fx.resonance<=10);
      assert.ok(fx.compression>=1 && fx.compression<=10);
      assert.ok(fx.feedback<.8 && fx.cutoff<10000);
      assert.ok(fx.fm>=0 && fx.fm<=2);
    }
    observed.add(c.fx.skin);
  }
  assert.ok(observed.size>3);
});

test("effect trims can isolate a dry take or intensify a solo without changing the notes",()=>{
  const dry=score("echo"),hot=score("echo");
  const controls=["room","drive","echo","compression","resonance","fm","cutoff"];
  const trims=x=>Object.fromEntries(controls.map(k=>[k,x]));
  for(let i=0;i<32;i++) {
    const a=dry({trims:trims(0)}),b=hot({experiment:1,trims:trims(2)});
    assert.equal(a.fx.room+a.fx.echo+a.fx.drive+a.fx.fm,0);
    assert.equal(a.fx.compression,1);
    assert.ok(a.fx.cutoff>=600 && b.fx.cutoff<10000);
    assert.ok(b.fx.compression<=10 && b.fx.resonance<=10 && b.fx.fm<=2);
    assert.deepEqual(a.events,b.events);
  }
});

test("the bass stays centered while the chord spans the handpan and clarinet",()=>{
  for(const bar of bars("stage","Journey",80)) {
    if(bar.phase!=="Theme") continue;
    const pads=bar.events.filter(e=>e.voice===0).map(e=>e.pan);
    assert.ok(Math.max(...pads)-Math.min(...pads)>1);
    for(const {voice,pan,drift} of bar.events) {
      if(voice===1) assert.ok(pan===0 && drift===0);
      if(voice===2) assert.ok(pan<-.45 && pan+drift<0);
      if(voice===4) assert.ok(pan>.45 && pan+drift>0);
    }
  }
});

test("seeded breath replays in tune at both ends of the clarinet part",()=>{
  for(const [hz,touch] of [[130.81,.25],[261.63,.25],[349.23,1],[698.46,1]]) {
    const render=seed=>clarinet(hz,.6,{technique:"Breathy",touch,level:1},seed,2);
    const samples=render(42);
    assert.deepEqual(samples,render(42));
    assert.notDeepEqual(samples,render(43));
    // At the written pitch the waveform repeats after a cycle and largely
    // reverses after half a cycle, even with vibrato at maximum depth.
    const cycle=Math.round(rate/hz),half=Math.round(cycle/2);
    let energy=0,repeat=0,inverted=0;
    for(let i=rate*.2;i<rate*.45;i++) {
      energy+=samples[i]**2;
      repeat+=samples[i]*samples[i-cycle];
      inverted+=samples[i]*samples[i-half];
    }
    assert.ok(repeat/energy>.95);
    assert.ok(inverted/energy<-.8);
    assert.equal(Math.abs(samples.at(-1)),0);
  }
});

test("the next piece follows four beats of echoes and one beat of rest",()=>{
  for(const mood of moods) {
    const next=score("steel",mood);
    let bar=next(),beats=0;
    while(bar.events.length) bar=next();
    const bpm=bar.bpm;
    while(!bar.events.length) {
      beats+=bar.duration*bpm/60;
      bar=next();
    }
    assert.equal(bar.phase,"Drift");
    assert.ok(Math.abs(beats-5)<1e-8,"beats without new notes: "+beats);
    assert.equal(bar.duration,240/bar.bpm);
  }
});
