import assert from "node:assert/strict";
import { analyseWalk, fromCatches, search } from "./validation/coverings.mjs";

// A separate five-label search directly flips one bit at a time.
// Name the initial pair 1,2 and the first catch 3. No window reduction.
function direct(period,deadline) {
  const path = [3,7], visits = new Uint8Array(32);
  visits[3]=visits[7]=1;
  let solutions=0;
  function extend(unseen) {
    const t=path.length;
    if (t+unseen>period) return;
    if (t===period) {
      if ((path[t-1]&3)!==3) return;
      if (analyseWalk(5,path).deadline<=deadline) solutions++;
      return;
    }
    const last=path[t-1];
    let available=t%2 ? 31^last : last;
    let seen=0;
    for (let j=t-deadline; j<t && j>=0; j++) seen |= path[j];
    for (;available;available &= available-1) {
      const mask=last ^ (available & -available);
      if (t>=deadline && (seen|mask)!==31) continue;
      path.push(mask);
      const fresh = visits[mask]++===0;
      extend(unseen-Number(fresh));
      visits[mask]--;
      path.pop();
    }
  }
  extend(18);
  return solutions;
}

function distinctOrigins(word) {
  const roots=new Set();
  for(let t=0;t<word.length;t++) {
    const names=new Map();
    const order=word.slice(t)+word.slice(0,t);
    roots.add([...order].map(x=>{
      if(!names.has(x)) names.set(x,names.size+1);
      return names.get(x);
    }).join(""));
  }
  return roots.size;
}

const five=[10,11,12,13].map(half=>{
  const result=search(5,half);
  const directCounts=[5,6].map(d=>direct(2*half,d));
  assert.deepEqual(directCounts,[4*result.solutions,4*result.solutions]);
  return {...result,directCounts};
});
assert.equal(five[3].solutions,distinctOrigins(five[3].example));
const seven=[35,36,37,38,39].map(half=>search(7,half));
assert.ok(seven.every(row=>row.solutions===0));
const catches="1234152673415634257162351246573164723547";
const rapid=fromCatches(7,catches);
const once=[7,15,11,27,19,23,21,53,37,101,69,77,13,29,28,30,14,46,38,39,
  35,99,67,83,81,85,84,92,88,89,25,57,56,58,26,90,82,86,22,54,50,51,49,
  113,97,105,73,75,74,78,76,108,100,116,52,60,44,45,41,43,42,106,104,120,
  112,114,98,102,70,71];
const witnesses=[once,rapid].map(path=>({...analyseWalk(7,path),path}));
assert.deepEqual(witnesses.map(w=>[w.period,w.deadline]),[[70,9],[80,7]]);
console.log(JSON.stringify({five,seven,catches,witnesses},null,2));
