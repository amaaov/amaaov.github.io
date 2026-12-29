import test from "node:test";
import assert from "node:assert/strict";
import { field } from "../field.mjs";
import { peaks } from "../stereo.mjs";

const rate=24000;
const dry={depth:1,width:1,breath:0,grains:0,resonance:0,tape:0,float:0,radio:0};
function render(options={},signal=t=>t<.45?.1*Math.sin(t*440*2*Math.PI):0,seconds=2) {
  const process=field(rate,73),settings={...dry,...options};
  const left=new Float32Array(seconds*rate),right=left.slice();
  const input=Float32Array.from(left,(_,i)=>signal(i/rate));
  process(input,input,null,left,right,220,settings);
  return [left,right];
}
const energy=x=>x.reduce((s,v)=>s+v*v,0);
const diff=(a,b)=>a.map((v,i)=>v-b[i]);

test("late field spreads a centred source, preserves its mono sum and recedes",()=>{
  const [l,r]=render(),[m,n]=render({width:0});
  assert.deepEqual(m,n);
  assert.ok(energy(diff(l,r))>.1*energy(m));
  assert.ok(energy(m.map((v,i)=>v-(l[i]+r[i])/2))<1e-10);
  assert.equal(energy(l.slice(0,rate*.02)),0);
  assert.ok(energy(l.slice(rate*.55,rate))>.001);
  assert.ok(energy(l.slice(rate*1.6))<energy(l.slice(rate*.55,rate))*.05);
  assert.ok(energy(render({breath:1})[0].slice(0,rate*.45))<energy(l.slice(0,rate*.45)));
});

test("each texture changes a sounding input, stays seeded and adds nothing to silence",()=>{
  const [base]=render();
  for(const name of ["grains","resonance","tape","float","radio"]) {
    const settings={[name]:1};
    const [active]=render(settings);
    assert.ok(energy(diff(base,active))>.001,name);
    assert.deepEqual(active,render(settings)[0]);
    assert.equal(energy(render(settings,()=>0)[0]),0);
  }
  const [grains]=render({grains:1});
  assert.ok(energy(diff(base,grains).slice(rate*.65,rate))>.001);
});

test("snapshot rejects silence and retains peak frequencies and relative strengths",()=>{
  const bins=new Float32Array(2048).fill(-Infinity);
  assert.deepEqual(peaks(bins,40960),[]);
  bins[44]=-20;
  bins[88]=-26;
  bins[89]=-40;
  const tones=peaks(bins,40960);
  assert.equal(tones.length,2);
  assert.equal(tones[0].hz,440);
  assert.ok(Math.abs(tones[0].gain/tones[1].gain-2)<.01);
  assert.ok(tones.reduce((s,t)=>s+t.gain,0)<=.12);
});

test("stereo memory is continuous at block boundaries at common device rates",()=>{
  for(const sampleRate of [44100,48000]) {
    const input=Float32Array.from({length:sampleRate},(_,i)=>Math.sin(i*.05));
    const a=field(sampleRate,27),b=field(sampleRate,27);
    const settings={...dry,grains:1,radio:1,resonance:1,float:1,tape:1,breath:1};
    const left=input.slice(),right=input.slice();
    a(input,input,null,left,right,220,settings);
    const l=input.slice(),r=input.slice();
    for(let i=0;i<input.length;i+=128) {
      const chunk=input.subarray(i,i+128);
      b(chunk,chunk,null,l.subarray(i,i+128),r.subarray(i,i+128),220,settings);
    }
    assert.deepEqual(l,left);
    assert.deepEqual(r,right);
    assert.ok(l.every(x=>Math.abs(x)<=.45) && r.every(x=>Math.abs(x)<=.45));
  }
});
