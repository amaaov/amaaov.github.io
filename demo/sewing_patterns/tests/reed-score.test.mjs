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
      assert.ok(bar.events.some(e=>e.voice===4 && e.beat===colour.at));
      assert.ok(colour.depth>0 && colour.depth<=1);
      heard.add(colour.name);
    }
    previous=!!colour;
  }
  assert.equal(heard.size,7,[...heard].join());
});

test("manual timbre, depth and harmonic survive loops, trance and the return",()=>{
  const next=score("bell");
  for(let i=0;i<45;i++) {
    const b=next({techniques:{4:"Vargan"},reedDepth:.8,partial:6,entries:{4:"Loop"},
      cue:i===5?"enter":i===10?"return":undefined});
    for(const note of b.events.filter(e=>e.voice===4)) {
      assert.equal(note.technique,"Vargan");
      assert.equal(b.fx.reed.depth,.8);
      assert.equal(b.fx.reed.partial,6);
      assert.equal(b.fx.reed.at,undefined);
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
  assert.equal(colour().name,"Wind");
  assert.equal(colour({wind:1}).name,"Flute");
  assert.ok(colour({wind:1}).depth<colour().depth);
  assert.ok(colour({drum:true}).depth<colour().depth);
  assert.equal(colour({blend:{sustain:1}}).name,"Accordion");
  assert.equal(colour({blend:{swing:1}}).name,"Saxophone");
  const short={blend:{attack:1},length:.3,space:.3};
  assert.equal(colour(short).name,"Reed slap");
  assert.equal(colour({...short,drum:true}),undefined);
  assert.equal(colour({...short,blend:{attack:1,breaks:1}}).name,"Noise");
});

test("the default genre blend leaves room for sustained colours as well as strikes",()=>{
  const colours=new Set();
  for(const seed of ["reed","blue","wind","wool","apple","earth","clay","cloth"]) {
    const next=score(seed);
    for(let i=0;i<500;i++) {
      const bar=next({blend:{},wind:.5});
      if(bar.fx.reed) colours.add(bar.fx.reed.name);
    }
  }
  assert.deepEqual([...colours].sort(),["Accordion","Flute","Noise","Reed slap","Saxophone","Vargan","Wind"]);
});
