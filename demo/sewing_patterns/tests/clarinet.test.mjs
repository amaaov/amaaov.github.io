import test from "node:test";
import assert from "node:assert/strict";
import { score, techniques } from "../music.mjs";
import { clarinet, rate } from "../clarinet.mjs";

const play=technique=>clarinet(220,1,{technique,touch:.65,level:1},43,0);
const rms=(data,start,end)=>Math.sqrt(data.subarray(start*rate,end*rate)
  .reduce((power,x)=>power+x*x,0)/((end-start)*rate));

// Measure the sustained part of A3, leaving room either side for vibrato.
function band(data,center,width=12,start=.25,end=.75) {
  let power=0;
  for(let hz=center-width;hz<=center+width;hz+=2) {
    let c=0,s=0;
    for(let i=rate*start;i<rate*end;i++) {
      const phase=2*Math.PI*hz*i/rate;
      c+=data[i]*Math.cos(phase);
      s+=data[i]*Math.sin(phase);
    }
    power+=c*c+s*s;
  }
  return Math.sqrt(power)*2/((end-start)*rate);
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

const render=(shape,depth=1)=>clarinet(220,1,{technique:"Legato",touch:.65,level:1},43,0,{...shape,depth});

test("continuous excitation axes retain distinct acoustic limits at the same written A3",()=>{
  const fundamental=x=>band(x,220);
  const sax=render({edge:1}),flute=render({}),plain=play("Legato");
  assert.ok(band(sax,440)>.15*fundamental(sax),"even partials");
  assert.ok(fundamental(flute)>.04 && band(flute,660)<.15*fundamental(flute),"flute air column");
  const pair=render({spread:1});
  const windows=Array.from({length:14},(_,j)=>rms(pair,.15+.05*j,.19+.05*j));
  assert.ok(Math.max(...windows)>1.3*Math.min(...windows),"beating reeds");
  const wind=render({air:1}),noise=render({air:1,damping:1});
  assert.ok(fundamental(wind)<.3*fundamental(plain) && rms(wind,.25,.75)>.006,"gusts");
  assert.ok(rms(noise,0,.06)>4*rms(noise,.45,.6),"noise burst");
  assert.ok(band(noise,2750,60,0,.06)>band(wind,2750,60,0,.06),"broadband attack");
  const strike=render({impact:1,damping:1});
  assert.ok(rms(strike,0,.025)>.02 && rms(strike,.2,.4)<.001,"dry impact");
  const twang=render({impact:1});
  assert.ok(rms(twang,.03,.13)>2*rms(twang,.75,.9) && rms(twang,.25,.4)>.004,"plucked tongue");
});

// Exercise every corner of the five-dimensional control space.
const axes=["edge","spread","air","impact","damping"];
const corners=Array.from({length:32},(_,n)=>Object.fromEntries(axes.map((key,i)=>[key,n>>i&1])));

test("depth is affine with an unchanged dry endpoint, focus moves energy",()=>{
  const dry=play("Legato");
  for(const shape of corners) {
    const wet=render(shape);
    assert.deepEqual(render(shape,0),dry);
    assert.deepEqual(render(shape),wet);
    assert.ok(render(shape,.5).every((x,i)=>Math.abs(x-(dry[i]+wet[i])/2)<3e-8));
  }
  const low=render({impact:1,partial:3}),high=render({impact:1,partial:7});
  assert.ok(band(low,660)>2*band(high,660));
  assert.ok(band(high,1540)>2*band(low,1540));
});

test("extreme colours release cleanly across registers, note lengths and pressure",()=>{
  for(const shape of corners) for(const [hz,span,touch,partial] of [[130.81,.06,.25,2],[220,1,.65,6],[698.46,.4,1,12]]) {
    const data=clarinet(hz,span,{touch,technique:"Legato",level:1},43,2,{...shape,depth:1,partial});
    const peak=data.reduce((p,x)=>Math.max(p,Math.abs(x)),0);
    assert.ok(peak>.005 && peak<.5,JSON.stringify(shape)+" peak "+peak);
    assert.ok(Math.abs(data.at(-1))===0);
    assert.ok(rms(data,0,span)<.14,JSON.stringify(shape));
  }
});

test("interior controls vary independently, without a preset boundary",()=>{
  const base=Object.fromEntries(axes.map(key=>[key,.35]));
  base.partial=5;
  const a=render(base);
  for(const key of [...axes,"partial"]) {
    const start=key==="partial"?5:.35;
    const distance=step=>rms(render({...base,[key]:start+step}).map((x,i)=>x-a[i]),0,.9);
    const small=distance(.0001),large=distance(.27);
    assert.ok(small>0 && small<large*.02 && large>.0001,key);
  }
  assert.deepEqual(render({partial:-1,impact:3,edge:NaN},2),render({partial:2,impact:1}));
});

test("every articulation excites the cavity even without a breath signal",()=>{
  for(const technique of techniques[4]) for(const shape of corners) {
    const data=clarinet(220,1,{technique,touch:.65,level:1},43,0,shape);
    assert.ok(rms(data,0,.1)>.0001,technique+" "+JSON.stringify(shape));
    assert.ok(data.every(Number.isFinite) && data.at(-1)===0);
  }
  const high=clarinet(1479,.2,{technique:"Whistle",touch:.25,level:1},43,2,{partial:12});
  assert.ok(high.every(Number.isFinite) && rms(high,0,.2)>.001);
});
