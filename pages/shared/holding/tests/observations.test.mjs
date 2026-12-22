import test from "node:test";
import assert from "node:assert/strict";
import { observe } from "../../../20261221163750_the_mathematics_of_juggling/experiments/when_a_catch_goes_missing/observations.mjs";
import { compatible } from "../../../20261221163750_the_mathematics_of_juggling/experiments/how_many_balls_must_you_watch/reconstruction.mjs";

test("the first decisive slot can be a negative observation",()=>{
  const record=observe(9,"1");
  assert.equal(record.prefix,22);
  assert.equal(record.word[21],".");
  assert.ok(record.matches(21)>1);
  assert.equal(record.matches(22),1);
  assert.ok(record.matches(22,new Set([21]))>1);
  assert.equal(record.positiveLoss,8);
  assert.equal(record.erase.length,16);
  assert.equal(record.matches(126,new Set(record.erase.slice(1))),1);
  assert.ok(record.matches(126,new Set(record.erase))>1);
});

test("global names, fixed clock and records counted once per partition",()=>{
  for (const [size,labels,total] of [[5,"1",13],[7,"12",368],[9,"8",36],[9,"89",36],[9,"12",36]]) {
    const record=observe(size,labels);
    assert.equal(record.matches(0),total);
    assert.equal(record.matches(record.word.length),compatible(size,labels).length);
    if(labels==="8") assert.equal(record.prefix,null);
    if(size===9 && labels==="12") assert.equal(record.prefix,12);
  }
});

test("positive catches only, with timestamps",()=>{
  const record=observe(9,"1");
  const positions=Array.from(record.word,(_,i)=>i);
  const known=positions.filter(i=>record.word[i]==="1");
  const count=visible=>record.matches(126,new Set(positions.filter(i=>!visible.includes(i))));
  const singles=[];
  for (const a of known) for (const b of known.filter(i=>i>a)) {
    assert.ok(count([a,b])>1);
    for (const c of known.filter(i=>i>b)) {
      if (count([a,b,c])===1) singles.push([a+1,b+1,c+1]);
    }
  }
  assert.equal(singles.length,197);
  assert.equal(Math.min(...singles.map(group=>group[2])),40);
  assert.ok(singles.some(group=>group.join()==="1,32,40"));
});

test("both four-ball choices admit distinct optima with the same first schedule",()=>{
  for (const [missing,total,matching] of [[2,22,3],[3,6,2]]) {
    const view=observe(4,"1",missing);
    assert.equal(view.matches(0),total);
    assert.equal(view.matches(8),matching);
    assert.equal(view.prefix,null);
  }
});
