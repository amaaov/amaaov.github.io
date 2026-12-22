import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { occupancyState, mixedAssignmentCount, composeStates } from "../../../holding.js";
import { calculateHolding } from "../../../../../demo/holding_calculator/calculator.mjs";
import { compile } from "../../../../../demo/grip_game/engine.mjs";
import { groups } from "../../../../shared/holding/classics.mjs";
import { cycle, names } from "../../../../shared/holding/contact.mjs";

const signs=["α","ακ","κ"];
const same=(a,b)=>a.length===b.length && a.every((x,i)=>Math.abs(x-b[i])<1e-10);
const counts=readFileSync(new URL("../signs.csv",import.meta.url),"utf8").trim().split("\n").slice(1);
for (const row of counts) {
  const [n,size,empty,free,held,mixed]=row.split(",").map(Number);
  const hist={"∅":0,"α":0,"κ":0,"ακ":0};
  for(let mask=0;mask<size;mask++) {
    const bits=Array.from({length:n},(_,i)=>Boolean(mask & (1<<i)));
    const sign=occupancyState(bits);
    const joined=bits.reduce((s,b)=>composeStates(s,occupancyState([b])),"∅");
    assert.equal(sign,joined);
    hist[sign]++;
  }
  assert.deepEqual(Object.values(hist),[empty,free,held,mixed]);
  assert.equal(mixedAssignmentCount(n),mixed);
}

function calculator(siteswap,dwell,duration) {
  const {values,analysis,mismatches}=calculateHolding({siteswap,tempo:60,dwellPercent:dwell*50,duration});
  assert.deepEqual(mismatches,[]);
  // The calculator bins by unheld count, the game by held count.
  const bins=analysis.distribution.slice().reverse();
  const shares=[values.a,values.ak,values.k].map(time=>time/duration);
  assert.ok(same(shares,[bins[0],bins.slice(1,-1).reduce((a,b)=>a+b,0),bins.at(-1)]));
  return {bins,shares};
}

for(let i=0;i<7;i++) {
  const game=compile(i);
  const {bins,shares}=calculator(game.word,game.dwell,game.cycle);
  assert.ok(same(bins,game.stats.occ) && same(shares,game.stats.shares));
  for (const {bits,q} of game.stats.segments) {
    const sign=occupancyState([...bits].map(b=>b==="1"));
    assert.equal(sign,signs[q===0?0:q===game.count?2:1]);
  }
}

const results=[];
for(const dwell of [.5,.75,1,1.25,1.5]) {
  const changed=[],visible=[];
  for(const [index,group] of groups.entries()) for(const word of group) {
    const trace=cycle(word,dwell);
    const labels=[...names.slice(0,index+1)];
    const sets=trace.map(set=>occupancyState(labels.map(x=>set.includes(x))));
    const shares=signs.map(s=>sets.filter(x=>x===s).length/trace.length);
    const bins=Array.from({length:index+2},(_,q)=>trace.filter(s=>s.length===q).length/trace.length);
    const calc=calculator(word,dwell,trace.length/4);
    if(!same(bins,calc.bins)) changed.push(word);
    if(!same(shares,calc.shares)) visible.push(word);
  }
  assert.deepEqual(changed,groups.flat().filter(word=>dwell>.5 && word.includes("1")));
  const hidden=changed.filter(word=>!visible.includes(word));
  assert.deepEqual(hidden,dwell===.5 ? [] : ["[32]1","41x(4x,3)","[43]1","[54]21","[43]41"]);
  assert.ok(visible.every(word=>changed.includes(word)));
  results.push({dwell,patterns:groups.flat().length,changed:changed.length,visible:visible.length,
    hidden});
}
console.log(JSON.stringify(results,null,2));
