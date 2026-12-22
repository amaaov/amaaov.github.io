import assert from "node:assert/strict";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { firmware, soloRun } from "./engines.mjs";
import { animators } from "./external/animators.mjs";
import { animate, loadGswap } from "./external/gswap.mjs";
import { jugglingLab } from "./external/juggling_lab.mjs";
import { lean } from "./lean.mjs";
import { enumerate, routeCycles } from "./words.mjs";
import { slots } from "../../../../20261221163750_the_mathematics_of_juggling/experiments/when_simulators_disagree/slots.mjs";
import { compare, classify, engines, histories } from "../../../../20261221163750_the_mathematics_of_juggling/experiments/when_simulators_disagree/panel.mjs";

const root=resolve(process.argv[2]);
const gswap=loadGswap(resolve(root,"gswap"));
const {observeMaster,observeTools}=await animators(resolve(process.argv[3]));
const words=[...enumerate(4,5,true)].filter(word=>!word.includes("0"));
assert.equal(words.length,112);
const lab=jugglingLab(root,words);
const cases=words.map(source=>({source,holds:true,dwell:2}));
const native=firmware(cases,{midpoints:true});

function observe(source,i) {
  const {period}=routeCycles(source);
  const start=Math.ceil(6/period)*period;
  const master=observeMaster(source,period,start);
  const tools=observeTools(source,{period,ticks:8,dwell:4},start);
  const local=soloRun(cases[i]);
  const trace=Array.from({length:local.period*4},(_,j)=>local.picture((j+.5)/4).heldFlags);
  return [lab[i],animate(gswap,source),master,tools,{...local,trace},native[i]];
}

const inputs=[],observations=[];
for (const [i,source] of words.entries()) {
  for (const run of observe(source,i)) {
    const {count,period,rows,ticks=8,dwell=4}=run;
    inputs.push({count,period,rows,ticks,dwell,word:[...source].map(Number)});
    observations.push(run);
  }
}
const checks=lean(inputs);
assert.equal(checks.length,inputs.length);
const reports={};
const clocks=new Set();
const families=new Map();
let allThrows=0,allContacts=0;
const totals=engines.map(name=>({name,replay:0,holds:0,held:0}));
for (const [i,source] of words.entries()) {
  const groups=[];
  for (const [k,name] of engines.entries()) {
    const index=i*engines.length+k;
    const run=observations[index];
    const {count,period,ticks,dwell}=inputs[index];
    const [balls,flags,replay]=checks[index];
    assert.equal(balls,count);
    assert.equal(balls,lab[i].count);
    const sampled=Array.from({length:period*4},(_,t)=>Math.floor((t+.5)*ticks/4));
    const actual=run.ticks ? sampled.map(t=>run.trace[t]) : run.trace;
    if (run.ticks) {
      clocks.add(dwell+"/"+ticks);
      assert.deepEqual(run.trace,flags.slice(0,-1),source);
    }
    assert.deepEqual(actual,sampled.map(t=>flags[t]),source+" "+name);
    const sequence=slots(run);
    // Rotate complete replays back to the written phase. Never repair altered beats.
    const phase=sequence.findIndex((_,shift)=>Array.from({length:period*source.length},(_,t)=>
      sequence[(t+shift)%period].replaceAll("H","")===source[t%source.length]).every(Boolean));
    assert.equal(phase>=0,replay,source);
    totals[k].replay+=Number(replay);
    const offset=Math.max(phase,0);
    const aligned=sequence.slice(offset).concat(sequence.slice(0,offset));
    const held=histories(actual.slice(offset*4).concat(actual.slice(0,offset*4)));
    const same=groups.find(g=>isDeepStrictEqual(g.slots,aligned)&&isDeepStrictEqual(g.held,held));
    if (same) same.engines.push(name);
    else groups.push({engines:[name],slots:aligned,held});
  }
  reports[source]=groups;
  const external=classify(groups).slice(0,4);
  const agrees=mode=>compare(external,0,mode).agree.every(Boolean);
  allThrows+=Number(agrees("throws"));
  allContacts+=Number(agrees("held"));
  assert.equal(agrees("holds"),agrees("held"),source);
  assert.equal(compare(external,0,"held").agree[2],!(source+source[0]).includes("12"),source);

  const rootWord=source.slice(0,(source+source).indexOf(source,1));
  const family=[...rootWord].map((_,j)=>rootWord.slice(j)+rootWord.slice(0,j)).sort()[0];
  if (!families.has(family)) families.set(family,new Set());
  families.get(family).add(agrees("held"));
  for (const mode of ["holds","held"]) {
    compare(classify(groups),0,mode).agree.forEach((value,k)=>totals[k][mode]+=Number(value));
  }
}
const verdicts=[...families.values()];
const always=verdicts.filter(set=>!set.has(false)).length;
const never=verdicts.filter(set=>!set.has(true)).length;
const mixed=verdicts.length-always-never;
assert.deepEqual([allThrows,allContacts,always,mixed,never],[67,39,4,13,13]);
console.error({cycles:checks.length,allThrows,allContacts,always,mixed,never});
console.error("Native JMLib clocks", [...clocks]);
console.error(totals);
console.log(JSON.stringify(reports));
