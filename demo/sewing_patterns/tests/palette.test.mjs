import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";
import { axes, extensions, blendFor } from "../blend.mjs";
import { measurements, palette, ranked } from "../palette.mjs";

function bars(blend,options={},seed="weft") {
  const next=score(seed);
  return Array.from({length:36},()=>next({blend,tranceChance:0,silence:0,...options}));
}
const voice=(b,v)=>b.events.filter(e=>e.voice===v);
const together=bs=>bs.filter(b=>b.phase==="Together");

test("every style reaches a different written or synthesized performance at fixed tempo",()=>{
  const results=new Set();
  for(const name of ["Dark jazz","Midwest emo","Screamo","Post-hardcore","Hardcore punk","Thrashcore",
    "Hard rock","Thrash metal","Tribal","Harsh noise","Classical avant-garde","Retrowave","Computer music",
    "Demoscene","Free jazz","Free improvisation","Microtonal","Polyrhythm","Polytempo"]) assert.ok(palette[name],name);
  for(const style of Object.keys(palette)) {
    for(const [key,value] of Object.entries(palette[style].pins)) {
      assert.ok(key in axes || key in extensions,key);
      assert.ok(key==="tempo"?value>=60 && value<=180:value>=0 && value<=1,style);
    }
    const settings={style,tempo:120};
    const take=bars(settings);
    assert.deepEqual(take,bars(settings));
    assert.deepEqual(take[0].blend,blendFor("weft",0,settings));
    assert.equal(take[0].genre,style);
    assert.ok(take.every(b=>b.bpm===120));
    for(const {events,beats} of take) for(const e of events) {
      assert.ok(e.beat>=0 && e.beat<beats && e.length>0 && e.length<=6,style);
      assert.ok(e.note>=28 && e.note<=90 && e.level>0 && e.level<=1,style);
    }
    const signature=JSON.stringify(together(take).map(b=>b.events.map(e=>
      [e.voice,e.beat,e.note,e.length,e.technique,e.noise,e.chip])));
    assert.ok(!results.has(signature),style);
    results.add(signature);
  }
});

test("distance, popularity and missing measurements have separate orders",()=>{
  assert.equal(ranked("distance")[0],"Harsh noise");
  const faint=ranked("popularity");
  assert.ok(faint.indexOf("Musique concrète")<faint.indexOf("Glitch"));
  assert.ok(faint.indexOf("Harsh noise")>faint.indexOf("Afrobeat"));
  assert.deepEqual(ranked("family").sort(),Object.keys(palette).sort());
  for(const [index,metric] of ["popularity","distance","rarity","isolation","confidence"].entries()) {
    const list=ranked(metric);
    assert.deepEqual([...list].sort(),Object.keys(palette).sort());
    const measured=Object.keys(measurements).filter(name=>measurements[name][index]!=null);
    assert.ok(measured.length>1,metric);
    assert.deepEqual(list.slice(0,measured.length).sort(),measured.sort());
    const values=list.slice(0,measured.length).map(name=>measurements[name][index]);
    for(let i=1;i<values.length;i++)
      assert.ok(metric==="popularity"?values[i]>=values[i-1]:values[i]<=values[i-1]);
  }
  assert.ok(measurements.Jungle[2]>0 && measurements.Jungle[0]===56);
  assert.equal(measurements["Musique concrète"][0],0);
  assert.ok(measurements["Dark jazz"][2]==null);
  assert.ok(measurements.Speedcore[2]>0 && measurements.Speedcore[0]==null);
});

test("the second clock runs across bar lines and yields to explicit parts and themes",()=>{
  const opts={style:"Polytempo",polytempo:.66,cross:1};
  const take=bars(opts);
  for(const [i,b] of take.entries()) {
    if(b.phase!=="Together") continue;
    const start=take.findLastIndex((x,j)=>j<=i && x.start);
    const beats=voice(b,4).map(e=>e.beat+4*(i-start));
    assert.ok(beats.length===5 || beats.length===6);
    beats.forEach(t=>assert.ok(Math.abs(t*1.33-Math.round(t*1.33))<1e-10));
    assert.equal(voice(b,1).length,6);
  }
  for(const settings of [{rhythm:"Aksak"},{entries:{4:"Loop"}}])
    assert.deepEqual(bars(opts,settings).map(b=>b.events),bars({...opts,polytempo:0},settings).map(b=>b.events));
  const theme=polytempo=>bars({...opts,polytempo},{progression:"Drone",scale:"Major",evolution:0},"chart-08f0-01234567")
    .filter(b=>b.phase==="Theme").map(b=>voice(b,b.bar<4?2:4).map(e=>e.note));
  assert.deepEqual(theme(0),theme(.5));
});

test("quarter tones, free gestures and texture each have an independent effect",()=>{
  const take=extra=>bars({style:"Jazz",...extra});
  const base=take({});
  const part=micro=>together(bars({style:"Jazz",micro},{scale:"Major",progression:"Drone",evolution:0}))[0];
  const plain=part(0),tuned=part(1);
  for(const v of [2,4]) {
    const delta=v===2?.5:-.5;
    assert.ok(voice(plain,v).length);
    assert.deepEqual(voice(tuned,v).map(e=>e.note),voice(plain,v).map(e=>e.note+delta));
  }
  const free=bs=>bs.filter(b=>b.phase==="Free play").flatMap(b=>b.events.map(e=>[e.note,e.beat]));
  assert.notDeepEqual(free(base),free(take({improvise:1})));
  for(const key of ["noise","chip"]) {
    assert.ok(together(take({[key]:1})).every(b=>voice(b,0).some(e=>e[key]===1)));
  }
});

test("a ranked tour visits every style once from the selected start and keeps pins",()=>{
  for(const order of ["family","popularity","distance","rarity","isolation","confidence"]) {
    const list=ranked(order),style="Dark jazz";
    const seen=new Set();
    for(let i=0;i<list.length;i++) {
      const row=blendFor("tour",i,{style,tour:order,tempo:102,noise:0});
      assert.equal(row.style,list[(list.indexOf(style)+i)%list.length]);
      assert.equal(row.tempo,102);
      assert.equal(row.noise??0,0);
      seen.add(row.style);
    }
    assert.equal(seen.size,list.length);
    assert.equal(blendFor("tour",list.length,{style,tour:order}).style,style);
    assert.equal(blendFor("tour",0,{tour:order}).style,list[0]);
  }
});

test("every distance comes from this radio and restricted statistics have their own notice",async()=>{
  const {readFileSync}=await import("node:fs");
  const read=file=>readFileSync(new URL("../"+file,import.meta.url),"utf8");
  const grid=({pins})=>Object.keys({...axes,...extensions}).map(k=>k==="tempo"?
    Math.round(1000*(pins.tempo-60)/120):Math.round(1000*(pins[k]??(k in axes ? 0.5 : 0))));
  for(const [name,style] of Object.entries(palette)) {
    const point=grid(style);
    const distances=Object.values(palette).filter(other=>other!==style).map(other=>
      grid(other).reduce((sum,x,i)=>sum+(x-point[i])**2,0));
    assert.equal(measurements[name][1],Math.min(...distances),name);
  }
  const paths=JSON.parse(read("delivery.json")).paths;
  for(const file of ["genre-credits.html","genre-signals.mjs","genre-data.mjs"]) assert.ok(paths.includes(file));
  assert.match(read("genre-signals.mjs"),/CC BY-NC-SA 4\.0/);
  assert.match(read("genre-data.mjs"),/CC BY 4\.0/);
  for(const file of ["index.html","genre-data.mjs","genre-signals.mjs"])
    assert.ok(read(file).includes("genre-credits.html"));
  const credits=read("genre-credits.html");
  for(const link of ["by-nc-sa/3.0/","by-nc-sa/4.0/","by/4.0/","2553414","0155471",
    "mdeff/fma","metabrainz/genre-matching","3527818","1612.01840"])
    assert.ok(credits.includes(link),link);
});
