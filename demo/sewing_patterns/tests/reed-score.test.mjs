import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";

test("Auto colours solo phrases without changing notes, clocks or captured entries",()=>{
  const auto=score("reed"),dry=score("reed"),locked=score("reed");
  let previous=false;
  const heard=new Set();
  for(let i=0;i<650;i++) {
    const bar=auto({experiment:1}),other=dry({experiment:0});
    assert.deepEqual(bar.events,other.events);
    assert.equal(other.fx.reed,undefined);
    assert.equal(locked({entries:{4:"Loop"},experiment:1}).fx.reed,undefined);
    const colour=bar.fx.reed;
    if(colour) {
      assert.equal(previous,false);
      assert.equal(bar.roles[4],"Solo");
      assert.ok(["Drift","Solo","Improvisation","Free play"].includes(bar.phase));
      assert.equal(bar.events[colour.index].voice,4);
      assert.ok(colour.depth>0 && colour.depth<=1);
      heard.add(colour.edge);
    }
    previous=!!colour;
  }
  assert.ok(heard.size>7);
});

test("manual timbre, depth and harmonic survive loops, trance and the return",()=>{
  const next=score("bell");
  for(let i=0;i<45;i++) {
    const b=next({techniques:{4:"Legato"},reedDepth:.8,reed:{partial:6.25,impact:.71},entries:{4:"Loop"},
      cue:i===5?"enter":i===10?"return":undefined});
    for(const note of b.events.filter(e=>e.voice===4)) {
      assert.equal(note.technique,"Legato");
      assert.equal(b.fx.reed.impact,.71);
      assert.equal(b.fx.reed.depth,.8);
      assert.equal(b.fx.reed.partial,6.25);
      assert.equal(b.fx.reed.index,undefined);
    }
  }
});

test("the same phrase responds to genre, wind and competing attacks",async()=>{
  const {reedPlayer}=await import("../reed-score.mjs");
  function colour({blend={},wind=0,length=1,drum=false,space=.7}={}) {
    const events=[{voice:4,beat:2,length,touch:.6,technique:"Legato"}];
    if(drum) events.push({voice:3,beat:2,length:.3});
    return reedPlayer()({phase:"Solo",roles:[,,,, "Solo"],events,fx:{space},bpm:100,
      mood:"Wistful",blend},{experiment:1,wind}).fx.reed;
  }
  assert.ok(colour({wind:1}).air<colour().air);
  assert.ok(colour({wind:1}).depth<colour().depth);
  assert.ok(colour({space:1}).depth<colour().depth);
  assert.ok(colour({drum:true}).depth<colour().depth);
  assert.equal(colour({drum:true}).impact,0);
  assert.ok(colour({blend:{sustain:1}}).spread>colour().spread);
  assert.ok(colour({blend:{swing:1}}).edge>colour().edge);
  const short={blend:{attack:1},length:.3,space:.3};
  assert.ok(colour(short).impact>colour().impact);
  assert.equal(colour({...short,drum:true}),undefined);
  assert.ok(colour({...short,blend:{attack:1,breaks:1}}).air>colour(short).air);
});

test("two simultaneous notes have just one automatic target",async()=>{
  const {reedPlayer}=await import("../reed-score.mjs");
  const e={voice:4,beat:2,length:1,touch:.75,technique:"Legato"};
  const events=[e,{...e}];
  const bar=reedPlayer()({phase:"Solo",roles:[,,,,"Solo"],events,fx:{space:.3},bpm:100,
    blend:{swing:1}},{experiment:1});
  assert.equal(bar.fx.reed.index,1);
});

test("the default genre blend explores sustained and percussive extremes",()=>{
  const axes=["edge","spread","air","impact","damping"],heard=[];
  for(const seed of ["reed","blue","wind","wool","apple","earth","clay","cloth"]) {
    const next=score(seed);
    for(let i=0;i<500;i++) {
      const bar=next({blend:{},wind:.5});
      if(bar.fx.reed) heard.push(bar.fx.reed);
    }
  }
  for(const key of axes) {
    const values=heard.map(r=>r[key]);
    assert.ok(values.every(x=>x>=0 && x<=1),key);
    assert.ok(new Set(values).size>30,key);
    assert.ok(Math.max(...values)-Math.min(...values)>.55,key);
  }
});

test("the ending follows onset time even if a part emits a pickup first",async()=>{
  const {reedPlayer}=await import("../reed-score.mjs");
  const e={voice:4,beat:3,length:1,touch:.75,technique:"Legato"};
  const events=[e,{...e,beat:2}];
  const bar=reedPlayer()({phase:"Solo",roles:[,,,,"Solo"],events,fx:{space:.3},bpm:100},
    {experiment:1});
  assert.equal(bar.fx.reed.index,0);
});
