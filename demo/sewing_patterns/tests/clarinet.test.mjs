import test from "node:test";
import assert from "node:assert/strict";
import { score, techniques } from "../music.mjs";
import { clarinet, rate } from "../clarinet.mjs";

const play=technique=>clarinet(220,1,{technique,touch:.65,level:1},43,0);
const rms=(data,start,end)=>Math.sqrt(data.subarray(start*rate,end*rate)
  .reduce((power,x)=>power+x*x,0)/((end-start)*rate));

// Measure the sustained part of A3, leaving room either side for vibrato.
function band(data,center,width=12) {
  let power=0;
  for(let hz=center-width;hz<=center+width;hz+=2) {
    let c=0,s=0;
    for(let i=rate*.25;i<rate*.75;i++) {
      const phase=2*Math.PI*hz*i/rate;
      c+=data[i]*Math.cos(phase);
      s+=data[i]*Math.sin(phase);
    }
    power+=c*c+s*s;
  }
  return Math.sqrt(power)*4/rate;
}

test("the clarinet carries the theme in a low register with a strong third partial",()=>{
  const next=score("steel","Wistful"),notes=[];
  for(let i=0;i<80;i++) for(const e of next().events) if(e.voice===4) notes.push(e.note);
  assert.ok(Math.min(...notes)<54 && Math.max(...notes)<=65);
  const a=play("Legato");
  assert.ok(band(a,220)>.065);
  assert.ok(band(a,660)>.4*band(a,220));
  assert.ok(band(a,660)>band(a,440));
});

test("extended techniques keep the low reed and excite distinct resonances",()=>{
  const plain=play("Legato");
  for(const [name,hz] of [["Voiced",165],["Multiphonics",570],["Whistle",1000]]) {
    const data=play(name);
    assert.ok(band(data,220)>.025,name);
    assert.ok(band(data,hz,30)>Math.max(.007,2*band(plain,hz,30)),name);
  }
});

test("reed contact adds noise between harmonics even on a connected note",()=>{
  const plain=play("Legato"),airy=play("Breathy");
  const noise=band(plain,2750,44);
  assert.ok(noise>.001*band(plain,220));
  assert.ok(band(airy,2750,44)>1.3*noise);
});

test("tongue and mouthpiece clicks excite two separate attacks",()=>{
  const data=play("Clicks");
  assert.ok(rms(data,0,.012)>.01);
  assert.ok(rms(data,.032,.05)>rms(data,.021,.029)*1.3);
  assert.ok(rms(data,.09,.13)<.001);
});

test("the technique selector keeps the same notes, accents and timing",()=>{
  for(const name of ["Clicks","Whistle","Multiphonics","Voiced"]) {
    assert.ok(techniques[4].includes(name));
    const auto=score("steel","Wistful"),manual=score("steel","Wistful");
    for(let i=0;i<26;i++) {
      const {events}=auto();
      const forced=manual({techniques:{4:name}});
      assert.deepEqual(forced.events,events.map(e=>e.voice===4?{...e,technique:name}:e));
    }
  }
});

test("Auto reserves the extended techniques for occasional free solo notes",()=>{
  const next=score("steel","Wistful"),heard=new Set();
  for(let i=0;i<500;i++) {
    const bar=next();
    const ornaments=bar.events.filter(e=>e.voice===4 &&
      !["Legato","Breathy","Tongued"].includes(e.technique));
    assert.ok(ornaments.length<=1);
    if(ornaments.length) {
      assert.equal(bar.phase,"Free play");
      assert.equal(bar.roles[4],"Solo");
      heard.add(ornaments[0].technique);
    }
  }
  assert.equal(heard.size,4);
});
