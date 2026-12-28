import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";
import { chartSeed } from "../chart-music.mjs";

const stream=(seed,options,n=90)=>{
  const next=score(seed);
  return Array.from({length:n},()=>next({tranceChance:0,silence:0,...options}));
};
const onsets=b=>b.events.map(e=>[e.voice,e.beat,e.note,e.length]);

test("the ensemble retains bounded musical memory and develops the next section",()=>{
  const moving=stream("shuttle",{evolution:1},240),fixed=stream("shuttle",{evolution:0},240);
  assert.deepEqual(moving,stream("shuttle",{evolution:1},240));
  assert.notDeepEqual(moving.map(b=>b.phase).join(),fixed.map(b=>b.phase).join());
  assert.ok(moving.filter(b=>b.start).length>=7);
  for(const key of ["energy","density","tension","change","repetition","novelty","space","coordination"]) {
    const values=moving.map(b=>b.state[key]);
    assert.ok(new Set(values).size>60,key);
    assert.ok(values.every((v,i)=>v>=0 && v<=1 && (!i || Math.abs(v-values[i-1])<=.250001)),key);
  }
  assert.ok(moving.some(b=>b.answer && b.events.some(e=>e.voice===b.answer.voice && e.note===b.answer.note)));
  assert.ok(moving.some(b=>b.progression==="Adaptive"));
});

test("inserting a passage varies its performance but preserves the suspended score",()=>{
  const a=score("untied"),b=score("untied");
  const opts={evolution:1,tranceChance:0,tranceStyle:"Trance",tranceGroup:"All",tranceSeconds:20};
  a(opts); b(opts);
  const x=a({...opts,cue:"enter"}),y=a(opts);
  assert.deepEqual(onsets(x),onsets(y));
  assert.notEqual(x.fx.performance.position,y.fx.performance.position);
  assert.equal(a({...opts,cue:"return"}).phase,"Reunion");
  a(opts);
  for(let i=0;i<8;i++) {
    const left=a(opts),right=b(opts);
    assert.deepEqual(onsets(left),onsets(right));
    assert.deepEqual(left.state,right.state);
  }
});

test("a stitch edit leaves the arrangement and the other theme bands intact",()=>{
  const cells=Array.from({length:64},(_,i)=>Number(i%2===1));
  const take=()=>{
    const seed=chartSeed("Cross",{cols:8,rows:8,cells,colors:["#000000","#ffffff"]});
    return stream(seed,{blend:{},scale:"Major",progression:"Drone",evolution:1},36);
  };
  const a=take();
  cells[0]=1;
  const b=take();
  const form=bars=>bars.map(x=>[x.phase,x.bpm,x.genre,x.tonic,x.roles]);
  assert.equal(JSON.stringify(form(a))===JSON.stringify(form(b)),true);
  const theme=bars=>bars.find(b=>b.phase==="Theme").events.filter(e=>e.voice===2);
  assert.notDeepEqual(theme(a)[0],theme(b)[0]);
  assert.deepEqual(theme(a).slice(1),theme(b).slice(1));
  assert.deepEqual(take(),b);
});

test("generated pulses and harmonic motion respect pinned meter and scale",()=>{
  const bars=stream("cedar",{evolution:1,scale:"Major",rhythm:"Aksak"},160);
  assert.ok(bars.every(b=>b.beats===3.5));
  for(const b of bars) for(const e of b.events) if(e.voice!==3)
    assert.ok([0,2,4,5,7,9,11].includes((e.note-b.tonic+48)%12));
  assert.ok(bars.some(b=>b.progression==="Adaptive"));
  const auto=stream("cedar",{evolution:1},180);
  assert.ok(auto.some(b=>b.rhythm==="Generated"));
  assert.ok(auto.every(b=>b.events.every(e=>e.beat>=0 && e.beat<b.beats && e.length>0)));
});

test("spectral competition follows overlap, pitch and role, including zero energy",async()=>{
  const {masking}=await import("../performance.mjs");
  const e={voice:0,beat:0,length:1,note:60,level:.9,touch:.6};
  const roles=["Support","Solo"];
  const cost=edit=>masking([e,{...e,voice:1,...edit}],roles,1);
  const [same,lead]=cost({});
  assert.ok(same.depth>0 && same.depth<=6);
  assert.equal(lead.depth,0);
  assert.ok(cost({note:36})[0].depth<same.depth);
  assert.equal(cost({beat:1})[0].depth,0);
  assert.equal(cost({level:0})[0].depth,0);
  assert.equal(masking([e],roles,1)[0].depth,0);
});

test("the strike and string modes respond to position, stiffness, damping and sample rate",async()=>{
  const {modes}=await import("../materials.mjs");
  const plan=(voice,p={},rate=48000)=>modes({voice,touch:.72,technique:"Open"},220,rate,
    {position:.4,damping:.3,stiffness:.5,brightness:.7,...p});
  for(const voice of [1,2,3]) {
    const dry=plan(voice),soft=plan(voice,{damping:.9});
    assert.ok(dry.length>=4);
    assert.ok(soft.every((m,i)=>m.decay>dry[i].decay));
    assert.ok(dry.every(m=>m.hz>0 && m.decay>0 && m.weight>=0));
    assert.ok(dry.reduce((s,m)=>s+m.weight,0)<=1.000001);
    assert.notDeepEqual(dry.map(m=>m.weight),plan(voice,{position:.95}).map(m=>m.weight));
    assert.ok(plan(voice,{stiffness:1})[3].hz>dry[3].hz);
    assert.ok(plan(voice,{},2000).every(m=>m.hz<900));
  }
  assert.equal(plan(1)[0].hz,220);
});

test("material and spectral pins leave musical clocks alone, and weather follows elapsed time",async()=>{
  const {weather}=await import("../performance.mjs");
  const {seedNumber}=await import("../layout.mjs");
  const a=stream("shower",{blend:{},material:{position:0,damping:.7,stiffness:1},listening:0});
  const b=stream("shower",{blend:{}});
  let seconds=0;
  for(const [i,bar] of a.entries()) {
    assert.deepEqual(bar.events,b[i].events);
    const p=bar.fx.performance;
    assert.equal(p.position,0);
    assert.equal(p.damping,.7);
    assert.equal(p.stiffness,1);
    assert.equal(p.listening,0);
    assert.equal(p.weather,weather(seedNumber("nature/shower"),seconds));
    seconds+=bar.duration;
  }
});

test("automatic trance bends interior pulses but a selected texture keeps its grid",()=>{
  function loop(tranceStyle) {
    const next=score("echoes");
    const bars=Array.from({length:6},(_,i)=>next({tranceStyle,tranceGroup:"All",tranceSeconds:45,
      rhythm:"Dub",cue:i?"":"enter",evolution:1}));
    assert.ok(bars.every(b=>b.events.every(e=>e.beat>=0 && e.beat<b.beats && e.length>0)));
    return bars.map(b=>b.events.filter(e=>e.voice===2).map(e=>e.beat).join());
  }
  assert.deepEqual(loop("Trance"),Array.from({length:6},(_,i)=>i%2?"0,1.5,2,3.25":"0,1.5,2,3.5"));
  assert.ok(new Set(loop()).size>=4);
});

test("the upper half of Experiment still adds resonant energy",()=>{
  const bar=experiment=>score("glaze")({experiment}).fx.performance;
  assert.equal(bar(0).amount,0);
  assert.ok(bar(.5).amount<bar(1).amount);
});

test("a metal strike transfers energy out of an unexcited mode's neighbors",async()=>{
  const {modes}=await import("../materials.mjs");
  const p={position:(1/3-.05)/.44,damping:.1,stiffness:.8,brightness:.4};
  const hit=voice=>modes({voice,touch:.75,technique:"Open"},220,48000,p);
  assert.ok(hit(1)[2].weight<1e-8);
  assert.ok(hit(2)[2].weight>.001);
});
