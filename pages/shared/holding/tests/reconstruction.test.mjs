import test from "node:test";
import assert from "node:assert/strict";
import {catalogue, compatible, reference, schedules, representatives} from "../../../20261221163750_the_mathematics_of_juggling/experiments/how_many_balls_must_you_watch/reconstruction.mjs";
import {analyseWalk,fromCatches} from "../../../20260819100800_grip_algebra/analysis/lean/validation/coverings.mjs";

test("the visible traces name actual balls, irrespective of how the hidden ones are named",()=>{
  for (const [n,count] of [[5,13],[7,368],[9,36]]) {
    const words=catalogue(n);
    assert.equal(words.length,count);
    assert.equal(new Set(words.map(w=>schedules(w).sort().join("/"))).size,count);
    assert.equal(compatible(n,"").length,count);
    assert.equal(compatible(n,"123456789".slice(0,n)).length,1);
    for(const word of representatives[n]) {
      const expected={5:[26,20],7:[80,70],9:[252,252]}[n];
      const [period,states]=expected;
      assert.deepEqual(analyseWalk(n,fromCatches(n,word)),{period,states,deadline:n});
    }
  }
});

test("one observed ball can distinguish direction or hide it",()=>{
  for(const ball of "123456789") {
    const candidates=compatible(9,ball);
    assert.equal(candidates.length,ball>"7"?2:1);
    for(const w of candidates) assert.equal(schedules(w)[+ball-1],schedules(reference(9))[+ball-1]);
  }
  assert.equal(compatible(9,"89").length,1);
  assert.equal(compatible(5,"2").length,1);
  assert.equal(compatible(5,"1").length,2);
});

test("an aligned seven-ball pair shares exactly three complete schedules",()=>{
  const [a,b,...rest]=compatible(7,"157");
  assert.deepEqual(rest,[]);
  assert.deepEqual(schedules(a).map((x,i)=>x===schedules(b)[i]?i+1:null).filter(Boolean),[1,5,7]);
  assert.equal(compatible(7,"1572").length,1);
});

test("the largest intersection gives the worst-case observation threshold",()=>{
  for(const [n,expected] of [[5,[52,26]],[7,[66880,368,200,80]],[9,[594,36]]]) {
    const family=catalogue(n).map(schedules),counts=[];
    family.forEach((s,i)=>{
      for(let j=0;j<i;j++){
        const same=s.filter(trace=>family[j].includes(trace)).length;
        counts[same]=(counts[same]||0)+1;
      }
    });
    assert.deepEqual(counts,expected);
  }
});

test("the scope changes only for the two verified pair orbits or a complete triple", async()=>{
  const {unrestrictedUnique}=await import("../../../20261221163750_the_mathematics_of_juggling/experiments/how_many_balls_must_you_watch/reconstruction.mjs");
  const proven=[];
  for(let i=1;i<=9;i++) for(let j=i+1;j<=9;j++){
    const pair=String(i)+j;
    assert.equal(compatible(9,pair).length,1);
    if(unrestrictedUnique(pair)) proven.push(pair);
  }
  assert.deepEqual(proven,["12","13","16","17","23","24","27","34","35","45","46","56","57","67"]);
  assert.equal(unrestrictedUnique("189"),true);
  assert.equal(unrestrictedUnique("8"),false);
  assert.equal(unrestrictedUnique("1"),false);
  assert.equal(unrestrictedUnique("89"),false);
});
