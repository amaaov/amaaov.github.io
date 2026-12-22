import assert from "node:assert/strict";
import { groups } from "../../../../shared/holding/classics.mjs";
import { cycle } from "../../../../shared/holding/contact.mjs";
import { jugglingLab } from "./external/juggling_lab.mjs";
import { lean } from "./lean.mjs";

const patterns = groups.flat();
const runs = jugglingLab(process.argv[2], patterns);
const samples = runs.map(({count,period,rows}, i) => ({
  count, period, rows, ticks:8, dwell:4,
  word:/^\d+$/.test(patterns[i]) ? [...patterns[i]].map(Number) : undefined
}));
const checks = lean(samples);
assert.equal(checks.length,runs.length);

function commonLength(a,b) {
  let n=a;
  while (n%b) n+=a;
  return n;
}

// Renaming balls permutes whole histories. Keep phase and all simultaneous contacts.
function histories(trace,count,length) {
  return Array.from({length:count},(_,ball)=>
    Array.from({length},(_,i)=>Number(trace[i%trace.length][ball])).join("")).sort();
}

const differences={period:[], occupancy:[], histories:[]};
for (const [i,source] of patterns.entries()) {
  const {count,period,trace}=runs[i];
  const [balls,held,replays]=checks[i];
  assert.equal(count,balls,source);
  assert.ok(groups[count-1].includes(source),source);
  if (samples[i].word) assert.equal(replays,true,source);
  assert.deepEqual(held.filter((_,t)=>t%2===1),trace,source);
  const local=cycle(source,0.5).map(state=>
    Array.from({length:count},(_,ball)=>state.includes("ABCDEFGHI"[ball])));
  if (local.length!==4*period) differences.period.push([source,local.length/4,period]);
  const length=commonLength(local.length,trace.length);
  const occupancy=(rows,j)=>rows[j%rows.length].filter(Boolean).length;
  if (Array.from({length},(_,j)=>j).some(j=>occupancy(local,j)!==occupancy(trace,j)))
    differences.occupancy.push(source);
  const external=histories(trace,count,length);
  if (histories(local,count,length).some((track,j)=>track!==external[j]))
    differences.histories.push(source);
}
console.log(patterns.length,"patterns,",samples.filter(s=>s.word).length,"decimal");
console.log(differences);
assert.equal(patterns.length,112);
assert.deepEqual(differences, {
  period: [["[32]3",6,8], ["(4,2)(2x,[44x])",8,12], ["[54]24",18,30]],
  occupancy: ["41x(4x,3)"],
  histories: ["41x(4x,3)", "[32]3", "(4,2)(2x,[44x])", "[54]24"]
});
