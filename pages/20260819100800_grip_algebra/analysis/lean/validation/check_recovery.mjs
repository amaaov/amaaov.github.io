import assert from "node:assert/strict";
import {records, eight, names, rename, readout} from "../../../../20261221163750_the_mathematics_of_juggling/experiments/ten_beats_to_name_a_pattern/recovery.mjs";
import {jugglingLab} from "./external/juggling_lab.mjs";
import {lean} from "./lean.mjs";

const clock=Array.from({length:36},(_,i)=>i);
const words=records.map(record=>record.word);
assert.equal(words.length,883);
assert.equal(new Set(words).size,883);

function key(trace,positions) {
  const labels=new Map();
  let result="";
  for (const i of positions) for (const c of trace[i]) {
    if (c!=="." && !labels.has(c)) labels.set(c,labels.size);
    result+=labels.get(c)??".";
  }
  return result;
}

const traces=records.map(row=>row.trace);
for (const mode of ["pulse","times","catch","both"]) {
  const classes=Map.groupBy(traces,trace=>key(readout(trace,mode),clock));
  const sizes=[...classes.values()].map(group=>group.length);
  console.log(mode,classes.size,sizes.filter(n=>n===1).length,Math.max(...sizes));
  assert.equal(classes.size,{pulse:51,times:192,catch:475,both:883}[mode]);
}
function separates(positions) {
  const seen=new Set();
  for (const row of traces) {
    const k=key(row,positions);
    if (seen.has(k)) return false;
    seen.add(k);
  }
  return true;
}
assert.ok(separates(eight));
assert.equal(new Set(traces.map(row=>key(row,clock.slice(0,9)))).size,869);

// Every six-beat phase must be sampled. Rotate any successful seven-set so
// its doubled phase is 0 and one of those two observations is at time 0.
const a=traces[words.indexOf("000666")], b=traces[words.indexOf("001566")];
const witness=clock.filter(i=>i%6!==2);
assert.equal(key(a,witness),key(b,witness));
let tried=0;
function choose(positions,residue) {
  if (residue===6) {
    tried++;
    assert.equal(separates(positions),false);
    return;
  }
  for (let i=residue;i<36;i+=6) choose([...positions,i],residue+1);
}
for (let j=6;j<36;j+=6) choose([0,j],1);
console.log("Insufficient normalized choices",tried);
assert.equal(tried,38880);

const minimum=clock.map(()=>Infinity);
for (let i=0;i<traces.length;i++) for (const name of names) {
  const renamed=rename(traces[i],name);
  for (let j=0;j<i;j++) {
    let mismatches=0;
    for (let k=0;k<36;k++) {
      if (renamed[k]!==traces[j][k]) mismatches++;
      minimum[k]=Math.min(minimum[k],mismatches);
    }
  }
}
assert.deepEqual(minimum,clock.map(i=>i<9?0:Math.floor((i+1)/6)));
console.log("Distances by prefix",minimum.join(" "));

if (process.argv[2]) {
  const runs=jugglingLab(process.argv[2],words);
  const samples=runs.map(({rows,count,period},i)=>({
    rows,count,period,word:[...words[i]].map(Number),ticks:8,dwell:4
  }));
  const checked=lean(samples);
  let frames=0;
  assert.equal(checked.length,words.length);
  for (const [i,run] of runs.entries()) {
    const [count,held,replays]=checked[i];
    assert.equal(count,3);
    assert.ok(replays,words[i]);
    assert.deepEqual(held.filter((_,t)=>t%2===1),run.trace);
    frames+=run.trace.length;
    const pairs=Array.from({length:run.period},()=>[".","."]);
    for (const [ball,t,h,,,hold] of run.rows) {
      assert.equal(Number(words[i][t%6]),h);
      assert.equal(hold,Number(h===2));
      if (hold) continue;
      pairs[t][1]="ABC"[ball];
      pairs[(t+h)%run.period][0]="ABC"[ball];
    }
    const observed=clock.map(t=>pairs[t%run.period].join(""));
    assert.equal(key(observed,clock),key(traces[i],clock),words[i]);
  }
  console.log("Juggling Lab and Lean",runs.length,frames);
}
