import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";

function passage(options,count=12) {
  const next=score("loom");
  return Array.from({length:count},()=>next({silence:0,...options}));
}

test("root motion follows two circles, paired whole-tone rings and quarter tones",()=>{
  for(const [progression,steps] of [
    ["Fifths",[0,7,2,9,4,11,6,1,8,3,10,5]],
    ["Fourths",[0,5,10,3,8,1,6,11,4,9,2,7]],
    ["Coltrane",[0,4,8,5,9,1,10,2,6,3,7,11]],
    ["Quarter tones",[0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5]]
  ]) {
    const bars=passage({progression,scale:"Major",entries:{1:"Unique"}});
    assert.deepEqual(bars.map(b=>(b.events.find(e=>e.voice===1).note-b.tonic+24)%12),steps);
  }
});

test("a modal drone holds the tonic while fractional scale degrees reach the melody",()=>{
  const options={scale:"Rast",progression:"Drone",entries:{2:"Unique",1:"Unique"}};
  const bars=passage(options);
  const notes=bars.flatMap(b=>b.events.filter(e=>e.voice===2).map(e=>(e.note-b.tonic+24)%12));
  assert.ok(notes.every(n=>[0,2,3.5,5,7,9,10.5].includes(n)));
  assert.ok(notes.some(n=>!Number.isInteger(n)));
  assert.ok(bars.every(b=>b.events.filter(e=>e.voice===1).every(e=>(e.note-b.tonic)%12===0)));
});

test("meter determines duration and grouped entrances, including in an odd meter",()=>{
  for(const [rhythm,beats,line] of [["Aksak",3.5,[0,1,2]],["Tresillo",4,[0,1.5,3]],["Karsilama",4.5,[0,1,2,3]]]) {
    const bars=passage({rhythm,entries:{3:"Loop"},techniques:{3:"Tone"}});
    for(const b of bars) {
      assert.equal(b.duration,beats*60/b.bpm);
      assert.deepEqual(b.events.filter(e=>e.voice===3).map(e=>e.beat),line);
    }
  }
});

test("each part can repeat, leave space on a cycle, enter freely or keep changing",()=>{
  const options={entries:["Loop","Cycle","Aperiodic","Unique","Unique"]};
  const bars=passage(options);
  assert.deepEqual(bars,passage(options));
  // Captured notes repeat while their stereo position continues to move.
  const parts=i=>bars.map(b=>b.events.filter(e=>e.voice===i).map(({pan,drift,...note})=>note));
  assert.ok(parts(0)[0].length);
  for(const pad of parts(0)) assert.deepEqual(pad,parts(0)[0]);
  assert.deepEqual(parts(1).map(a=>!!a.length),[true,true,false,true,true,false,true,true,false,true,true,false]);
  assert.deepEqual(parts(1)[0],parts(1)[3]);
  assert.ok(parts(2).some(a=>!a.length) && parts(2).some(a=>a.length));
  for(const i of [3,4]) assert.equal(new Set(parts(i).map(a=>a.map(e=>e.beat).join())).size,bars.length);
});

test("PLR holds common tones in the same register as the chord moves",()=>{
  const bars=passage({progression:"PLR",techniques:{0:"Cloud"},entries:{0:"Unique"}});
  const chords=bars.map(b=>b.events.filter(e=>e.voice===0).slice(0,4).map(e=>e.note));
  for(let i=1;i<chords.length;i++) {
    const held=chords[i].filter((n,j)=>n===chords[i-1][j]);
    assert.ok(new Set(held).size>=2);
  }
});

test("changes during playback replace a captured bar without disturbing other clocks",()=>{
  const next=score("reed"),reference=score("reed");
  const entries={3:"Loop"};
  for(const rhythm of ["Bell 12/8","Aksak","Aksak","Tresillo"]) {
    const bar=next({entries,rhythm});
    const other=reference({rhythm});
    assert.ok(bar.events.every(e=>e.beat<bar.beats));
    assert.deepEqual(bar.events.filter(e=>e.voice!==3),other.events.filter(e=>e.voice!==3));
  }
});

test("the default stream joins some pieces and takes a rest between others",()=>{
  const next=score("canopy"),starts=new Set();
  for(let i=0,previous;i<500;i++) {
    const bar=next();
    if(previous && bar.start) {
      starts.add(previous.phase==="Rest");
      assert.equal(bar.fadeIn!==undefined,previous.phase==="Rest");
    }
    previous=bar;
  }
  assert.equal(starts.size,2);
});
