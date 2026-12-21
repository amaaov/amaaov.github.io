import assert from "node:assert/strict";
import { jugglingLab } from "./external/juggling_lab.mjs";
import { lean } from "./lean.mjs";

const patterns=["3","423","4","531","[33]","[43]23","(4,4)","(4x,4x)","(4,2)(2x,[44x])","41x(4x,3)"];
const runs=jugglingLab(process.argv[2],patterns);
const samples=runs.map(({count,period,rows},i)=>({
  count,period,rows,ticks:8,dwell:4,
  word:/^\d+$/.test(patterns[i])?[...patterns[i]].map(Number):undefined
}));
const checks=lean(samples);
assert.equal(checks.length,runs.length);
for (const [i,[count,trace,replays]] of checks.entries()) {
  const run=runs[i];
  assert.equal(count,run.count);
  if (samples[i].word) assert.equal(replays,true);
  assert.deepEqual(trace.filter((_,t)=>t%2===1),run.trace);
  console.log(patterns[i],count,run.period,run.trace.length);
}

// Align labelled arrivals on the same clock, including beats without arrivals.
function arrivals(source,withHand) {
  const {rows,period}=runs[patterns.indexOf(source)];
  return Array.from({length:8},(_,t)=>rows
    .filter(([,start,height,,,hold])=>!hold && (start+height)%period===t%period)
    .map(([ball,,,,hand])=>withHand?[ball,hand]:ball).sort());
}
assert.deepEqual(arrivals("(4,4)",false),arrivals("(4x,4x)",false));
assert.notDeepEqual(arrivals("(4,4)",true),arrivals("(4x,4x)",true));
assert.ok(arrivals("[33]",true).every(pair=>pair.length===2 && pair[0][1]===pair[1][1]));
const mixed=runs[patterns.indexOf("41x(4x,3)")];
assert.equal(mixed.rows.filter(([,t])=>t===2).length,2);
assert.equal(arrivals("41x(4x,3)",true)[2].length,1);
const third=source=>runs[patterns.indexOf(source)].rows.filter(([ball])=>ball===2);
assert.deepEqual(third("3"),third("423"));
assert.notDeepEqual(arrivals("3",false),arrivals("423",false));

// A synthetic exit before beat 3 removes the next scheduled release of ball 0.
// A camera gap only masks a reading and leaves the original route valid.
const cascade=samples[0];
const exit={...cascade,rows:cascade.rows.filter(([ball,t])=>ball!==0 || t<3)};
assert.equal(lean([exit])[0],null);
const normal=arrivals("3",false);
const gap=normal.map((group,t)=>t===3?[]:group);
const dropped=normal.map((group,t)=>t<3?group:group.filter(ball=>ball!==0));
assert.deepEqual(gap.slice(0,6),dropped.slice(0,6));
assert.notDeepEqual(gap[6],dropped[6]);
