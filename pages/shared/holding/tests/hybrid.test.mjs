import test from "node:test";
import assert from "node:assert/strict";
import {multipliers, edits, exposure, signShares} from "../../../20261221163750_the_mathematics_of_juggling/experiments/hybrid_clocks/hybrid.mjs";

test("the complete list of elementary moves preserves both permutations", () => {
  for (let n=2; n<=21; n++) {
    const all=Array.from({length:n},(_,i)=>i);
    const valid=word=>new Set(word.map((h,i)=>(h+i)%n)).size===n;
    const slopes=all.filter(a=>{
      const row=all.map(i=>i*a%n);
      return valid(row) && new Set(row).size===n;
    });
    assert.deepEqual(multipliers(n),slopes);
    for (const a of slopes) {
      const row=all.map(i=>i*a%n);
      const brute=[];
      for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) for(let k=j+1;k<n;k++) {
        for(const [x,y] of [[j,k],[k,j]]) {
          const trial=row.slice();
          [trial[i],trial[x],trial[y]]=[row[x],row[y],row[i]];
          if(valid(trial)) brute.push(trial);
        }
      }
      assert.deepEqual(edits(n,a).map(row=>row.join()).sort(),brute.map(row=>row.join()).sort());
    }
  }
});

test("moving zero gives two solo releases, keeping zero gives none",()=>{
  for (const [n,a,total,hybrids] of [[7,1,0,0],[7,2,14,6],[9,4,6,2],[13,3,52,12],[21,4,140,20]]) {
    const rows=edits(n,a);
    assert.equal(rows.length,total);
    assert.equal(rows.filter(row=>row[0]!==0).length,hybrids);
  }
});

test("three clocks distinguish coincidence, exclusion, and independence",()=>{
  const sum=[1,Math.SQRT2,1+Math.SQRT2];
  for (const [phase,limit] of [[0,1/18],[2,0],[5,1/12]]) {
    const value=exposure(sum,phase/6,1000);
    assert.ok(Math.abs(value-limit)<0.0004);
  }
  assert.ok(Math.abs(exposure([1,Math.SQRT2,Math.sqrt(3)],1/3,10000)-1/27)<0.0003);
  assert.ok(Math.abs(exposure([1,7/5,12/5],0,5)-(1/18+1/315))<1e-12);
  assert.ok(Math.abs(exposure([1,1,2],0,1)-1/6)<1e-14);
});

test("the two nonlinear witnesses beat all linear rows of their length", async()=>{
  const {witnesses, alternatives}=await import("../../../20261221163750_the_mathematics_of_juggling/experiments/hybrid_clocks/hybrid.mjs");
  for (const [n,score] of [[9,15],[11,6]]) {
    const source=witnesses[n], rows=alternatives(source);
    assert.equal(rows.length,score);
    assert.ok(multipliers(n).every(a=>edits(n,a).length<score));
    assert.equal(new Set(rows.map(r=>r.join())).size,score);
    for(const row of rows) {
      assert.equal(new Set(row.map((h,i)=>(h+i)%n)).size,n);
      assert.equal(row.filter((h,i)=>h!==source[i]).length,3);
    }
  }
});

test("every radical prefix agrees with an integer square root sweep of all clock edges",async()=>{
  const {readFile}=await import("node:fs/promises");
  const file=new URL("../../../20260819100800_grip_algebra/analysis/studies/hybrid_clocks.json",import.meta.url);
  const {durations,scale}=JSON.parse(await readFile(file,"utf8"));
  for (const [family,c] of Object.entries({sum:1+Math.SQRT2,independent:Math.sqrt(3),locked:Math.sqrt(8)})) {
    for(const phase of [0,2,5]) for(const horizon of [10,100,1000,10000]) {
      const ticks=durations[family+"_"+phase][horizon];
      const expected=ticks[7]/scale/horizon;
      const totals=[ticks[0],ticks.slice(1,7).reduce((a,b)=>a+b),ticks[7]];
      signShares([1,Math.SQRT2,c],phase/6,horizon,1/3).forEach((value,i)=>{
        assert.ok(Math.abs(value-totals[i]/scale/horizon)<1e-11);
      });
      assert.ok(Math.abs(exposure([1,Math.SQRT2,c],phase/6,horizon)-expected)<1e-11);
    }
  }
});

test("the two centering phases attain the area extremes for each available duty", async()=>{
  const {readFile}=await import("node:fs/promises");
  const file=new URL("../../../20260819100800_grip_algebra/analysis/studies/hybrid_clocks.json",import.meta.url);
  const {extrema_per_sixtieth:bounds}=JSON.parse(await readFile(file,"utf8"));
  const {sumClock}=await import("../../../20261221163750_the_mathematics_of_juggling/experiments/hybrid_clocks/hybrid.mjs");
  for (const [m,expected] of bounds.entries()) {
    for(const choice of [0,1,2]) {
      const {fraction,offset,mixed,free}=sumClock(m,choice);
      const value=s=>s.split("/").map(Number).reduce((a,b)=>a/b);
      assert.ok(Math.abs(value(mixed)-3*m*(60-m)/3600)<1e-14);
      assert.ok(Math.abs(value(fraction)+value(mixed)+value(free)-1)<1e-14);
      if(choice) assert.equal(fraction,expected[choice-1]);
      const [a,b=1]=fraction.split("/").map(Number);
      assert.ok(Math.abs(exposure([1,Math.SQRT2,1+Math.SQRT2],offset,1000,m/60)-a/b)<.001);
    }
  }
});

test("the same erased triple can hide both cycle orientations",async()=>{
  const {erasedTriples,alternatives,witnesses}=await import("../../../20261221163750_the_mathematics_of_juggling/experiments/hybrid_clocks/hybrid.mjs");
  for (const [source,expected] of [[[0,2,4,6,1,3,5],14],[Array.from({length:9},(_,i)=>i),3],[witnesses[9],12]]) {
    assert.equal(erasedTriples(source,alternatives(source)),expected);
  }
});
