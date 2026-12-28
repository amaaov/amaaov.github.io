import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";

const plain={tempo:120,syncopation:0,swing:0,breaks:0,half:0,color:0,runs:0,pace:1,repeat:1,attack:0,
  cross:0,interlock:0,shift:0,gaps:0,sustain:0,ambience:0};
const take=(blend,options={},seed="weft")=>{
  const next=score(seed,"Wistful");
  const bars=[];
  do {
    bars.push(next({blend,silence:0,tranceChance:0,...options}));
  } while(bars.length<60 && (bars.length===1 || !bars.at(-1).start));
  assert.ok(bars.pop().start);
  return bars;
};
const part=(bar,i)=>bar.events.filter(e=>e.voice===i);
const times=(bar,i)=>part(bar,i).map(e=>e.beat);
const full=bars=>bars.filter(b=>b.phase==="Together");
const first=(changes,options)=>full(take({...plain,...changes},options))[0];

test("each piece draws a reproducible blend, independent of which controls are pinned",()=>{
  const stream=blend=>{
    const next=score("reed");
    return Array.from({length:120},()=>next({blend,tranceChance:0,silence:0}));
  };
  const auto=stream({}),pinned=stream({tempo:172});
  assert.deepEqual(auto,stream({}));
  assert.ok(auto[0].blend);
  assert.ok(new Set(auto.map(b=>b.bpm)).size>=3);
  assert.ok(new Set(auto.map(b=>b.genre)).size>=3);
  for(const [i,b] of auto.entries()) {
    assert.equal(b.bpm,b.blend.tempo);
    assert.equal(pinned[i].bpm,172);
    assert.deepEqual({...b.blend,tempo:172},pinned[i].blend);
    if(!b.start) assert.deepEqual(b.blend,auto[i-1].blend);
  }
});

test("straight pulse, displaced bass, half time, swung subdivisions and breaks combine",()=>{
  const straight=first({}),off=first({syncopation:1}),half=first({half:1});
  assert.deepEqual(times(straight,3),[0,1,2,3]);
  assert.deepEqual(part(straight,3).filter(e=>e.technique==="Slap").map(e=>e.beat),[1,3]);
  assert.deepEqual(part(half,3).filter(e=>e.technique==="Slap").map(e=>e.beat),[2]);
  assert.notDeepEqual(times(off,1),times(straight,1));
  assert.deepEqual(times(off,0).filter((t,i)=>!i || t!==times(off,0)[i-1]),[.5,1.5,2.5,3.5]);
  const mix=first({breaks:1,syncopation:1,swing:1});
  assert.ok(times(mix,3).length>times(straight,3).length);
  assert.ok(times(mix,0).some(t=>Math.abs(t-2/3)<1e-8));
  assert.notDeepEqual(part(first({attack:1}),1).map(e=>e.technique),part(straight,1).map(e=>e.technique));
});

test("color, passing notes, harmonic pace and recurring sections change the written parts",()=>{
  const options={scale:"Major",progression:"Stepwise"};
  const density=b=>new Set(part(b,0).map(e=>e.note%12)).size;
  assert.ok(density(first({color:1},options))>density(first({},options)));
  assert.ok(part(first({runs:1}),2).length>part(first({}),2).length);
  const roots=pace=>take({...plain,pace},{...options,entries:{1:"Unique"}}).slice(0,4)
    .map(b=>part(b,1)[0].note);
  assert.equal(new Set(roots(0)).size,1);
  assert.equal(new Set(roots(1)).size,4);
  const locked=full(take({...plain,breaks:.7})),open=full(take({...plain,breaks:.7,repeat:0}));
  assert.ok(locked.length>open.length);
  assert.equal(new Set(locked.map(b=>times(b,3).join())).size,1);
  assert.ok(new Set(open.map(b=>times(b,3).join())).size>1);
});

test("chart themes, explicit entries, odd meters and trance survive a blend",()=>{
  const options={scale:"Major",progression:"Drone",rhythm:"Aksak",entries:{3:"Loop"},techniques:{3:"Tone"}};
  const bars=take({...plain,runs:1,breaks:1},options,"chart-08f0-01234567");
  const theme=bars.find(b=>b.phase==="Theme");
  assert.deepEqual(part(theme,2).map(e=>(e.note-theme.tonic+24)%12),[0,5,11,0]);
  for(const b of bars) {
    assert.equal(b.beats,3.5);
    assert.deepEqual(times(b,3),[0,1,2]);
    assert.ok(part(b,3).every(e=>e.technique==="Tone"));
  }
  const next=score("linen"),opts={blend:plain,tranceChance:0};
  const before=next(opts);
  const trip=next({...opts,cue:"enter"});
  assert.equal(trip.phase,"Trance");
  assert.deepEqual(trip.blend,plain);
  next({...opts,cue:"return"}); next(opts);
  assert.deepEqual(next(opts).blend,before.blend);
});

test("blended performances keep attacks and pitches playable across meters and tempos",()=>{
  for(const rhythm of ["","Cross 6/8","Bell 12/8","Karsilama","Son clave"]) {
    const next=score("braid/"+rhythm);
    for(let i=0;i<280;i++) {
      const b=next({blend:{tempo:i<140?60:180},rhythm,tranceSeconds:10});
      assert.ok(b.bpm===60 || b.bpm===180);
      assert.equal(b.duration,b.beats*60/b.bpm);
      for(const e of b.events) {
        assert.ok(e.beat>=0 && e.beat<b.beats && e.length>0 && e.length<=6);
        assert.ok(e.note>=28 && e.note<=90 && e.level>0 && e.level<=1);
      }
    }
  }
});

test("the same style hints leave room for different music and all the requested influences",()=>{
  const heard=new Set(),variants=new Map();
  for(let i=0;i<360;i++) {
    const next=score("shuttle"+i);
    const b=next({blend:{}});
    for(const style of b.genre.split(" × ")) heard.add(style);
    const pinned=score("shuttle"+i)({blend:plain});
    variants.set(pinned.genre,(variants.get(pinned.genre)??new Set()).add(pinned.events.map(e=>e.note).join()));
  }
  assert.equal(variants.size,1);
  assert.ok([...variants.values()][0].size>30);
  for(const name of ["Funk","Bossa nova","Jazz","Dub reggae","Hard bop","Bebop","Post-punk",
    "Dreamcore","Punk","Rock","Folk","Techno","Dubstep","Jungle","Gong kebyar","Shona mbira",
    "Footwork","Gqom","Minimalism","Dub techno","Drone ambient","Shoegaze","Breakcore","Highlife"]) assert.ok(heard.has(name),name);
});

test("syncopation moves the chart's four attacks without changing their pitches",()=>{
  const theme=syncopation=>{
    const bars=take({...plain,syncopation,swing:1},{scale:"Major",progression:"Drone"},"chart-08f0-01234567");
    return part(bars.find(b=>b.phase==="Theme"),2);
  };
  const straight=theme(0),off=theme(1);
  assert.deepEqual(straight.map(e=>e.note),off.map(e=>e.note));
  assert.notDeepEqual(straight.map(e=>e.beat),off.map(e=>e.beat));
});

test("ternary bass crosses a straight drum part, with space for missing kicks and sliced fills",()=>{
  const cross=first({cross:1});
  assert.deepEqual(times(cross,1),[0,2/3,4/3,2,8/3,10/3]);
  assert.deepEqual(times(cross,3),[0,1,2,3]);
  const sparse=first({attack:1,gaps:1});
  assert.equal(part(sparse,3).filter(e=>e.kick).length,3);
  assert.ok(part(sparse,0).length<part(first({attack:1}),0).length);
  assert.ok(times(first({breaks:1,attack:1}),3).some(t=>!Number.isInteger(4*t)));
  const odd=first({cross:1,interlock:1,shift:1,breaks:1},{rhythm:"Aksak"});
  assert.deepEqual(times(odd,1),[0,1,2]);
  assert.deepEqual(times(odd,3),[0,1,2]);
});

test("interlocking answers fill the spaces in a chart theme and can rotate independently",()=>{
  const theme=shift=>take({...plain,interlock:1,shift},{scale:"Major",progression:"Drone"},"chart-08f0-01234567")
    .filter(b=>b.phase==="Theme");
  const pair=theme(0),moving=theme(1);
  assert.deepEqual(times(pair[0],2),[0,1,2,3]);
  assert.deepEqual(times(pair[0],4),[.5,1.5,2.5,3.5]);
  assert.deepEqual(times(pair[4],2),[.5,1.5,2.5,3.5]);
  const notes=(b,i)=>part(b,i).map(e=>e.note);
  assert.deepEqual(notes(pair[1],2),notes(moving[1],2));
  assert.notDeepEqual(notes(pair[1],4),notes(moving[1],4));
  assert.deepEqual(notes(pair[0],4),notes(moving[0],4));
});

test("sustained harmony and ambience can vary independently and respect dry trims",()=>{
  const short=first({attack:1}),held=first({attack:1,sustain:1}),wet=first({attack:1,ambience:1});
  assert.ok(part(held,0).every(e=>e.sustain && e.length===held.beats));
  assert.ok(part(short,0).every(e=>e.length<1));
  assert.deepEqual(wet.events,short.events);
  assert.ok(wet.fx.room>short.fx.room && wet.fx.echo>short.fx.echo);
  const dry=first({ambience:1},{trims:{room:0,echo:0}});
  assert.equal(dry.fx.room+dry.fx.echo,0);
});
