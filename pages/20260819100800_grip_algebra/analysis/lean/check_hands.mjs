import assert from "node:assert/strict";
import {enumerate,isRepresentative} from "./validation/words.mjs";
import {compare} from "./validation/clocks.mjs";

import {signature} from "./validation/signature.mjs";
import {routeCycles} from "./validation/words.mjs";

// Independently mark every airborne tick on each ball's full labelled route.
function contacts(root,dwell,early) {
  const {period}=routeCycles(root);
  const trace=Array.from({length:period*10},()=>[]);
  const visited=new Set();
  for(let start=0;start<period;start++) {
    if (visited.has(start) || root[start%root.length]==="0") continue;
    const label=trace[0].length;
    for(const frame of trace) frame.push(true);
    let j=start;
    do {
      visited.add(j);
      const height=Number(root[j%root.length]);
      const next=j+height;
      if (height!==2) {
        const d=dwell[next%2];
        const from=10*j-(early && height===1 ? d-7 : 0);
        const to=10*next-(height===1 && !early ? 5 : d);
        for(let t=from;t<to;t++) {
          const frame=trace[(t+trace.length)%trace.length];
          assert.ok(frame[label]);
          frame[label]=false;
        }
      }
      j=next%period;
    } while (j!==start);
  }
  return signature(trace);
}

const settings=[];
for (let left=11;left<=17;left++) {
  for (let right=11;right<=17;right++) {
    settings.push({left,right,distinct:0,equalCountDifferentOrder:0});
  }
}
let classes=0,comparisons=0;
const phaseClasses={neither:0,evenOnly:0,oddOnly:0,both:0};
for (const root of enumerate(7,5,true)) {
  if (!root.includes("1") || !isRepresentative(root)) continue;
  classes++;
  const word=root.length%2 ? root+root : root;
  let even=false,odd=false;
  for (const row of settings) {
    const dwell=Array.from(word,(_,j)=>j%2 ? row.right : row.left);
    let inversions=0,catches=0,releases=0;
    for (let j=0;j<word.length;j++) {
      if (word[j]!=="1") continue;
      const next=(j+1)%word.length, later=(j+2)%word.length;
      if (word.at(j-1)>"2" && dwell[next]===17) releases++;
      if (word[next]!=="1" && word[later]!=="0") {
        if (dwell[later]===15) catches++;
        if (dwell[later]>15) inversions++;
      }
    }
    const {distinct,gain,fixed,early}=compare(word,dwell,5,3);
    assert.equal(early.pairedReleases,releases,word);
    assert.equal(fixed.pairedCatches,catches,word);
    assert.equal(distinct,Boolean(inversions+catches+releases),word);
    if (!releases && !catches) assert.equal(gain,inversions,word);
    assert.equal(distinct,contacts(root,dwell,false)!==contacts(root,dwell,true),word);
    if(row.left===16 && row.right===14) even=distinct;
    if(row.left===14 && row.right===16) odd=distinct;
    row.distinct+=Number(distinct);
    row.equalCountDifferentOrder+=Number(distinct && early.groups===fixed.groups);
    comparisons++;
  }
  phaseClasses[even ? odd ? "both" : "evenOnly" : odd ? "oddOnly" : "neither"]++;
}
assert.equal(classes,312);
console.log(JSON.stringify({classes,comparisons,phaseClasses,settings},null,2));
