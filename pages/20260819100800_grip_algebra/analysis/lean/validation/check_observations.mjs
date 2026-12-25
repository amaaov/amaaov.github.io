import assert from "node:assert/strict";
import { observe } from "../../../../20261221163750_the_mathematics_of_juggling/experiments/when_a_catch_goes_missing/observations.mjs";
import { catalogue, reference, unrestrictedUnique } from "../../../../20261221163750_the_mathematics_of_juggling/experiments/how_many_balls_must_you_watch/reconstruction.mjs";

const word=reference(9);
const slots=Array.from(word,(_,i)=>i);
for (const labels of [..."123456789","12","13","89"]) {
  const view=observe(9,labels);
  const known=slots.filter(i=>view.word[i]!==".");
  const positive=known.find(i=>view.matches(i+1,new Set(slots.filter(j=>view.word[j]===".")))===1);
  console.log(labels,view.prefix,view.erase.length,view.positiveLoss,positive===undefined?null:positive+1);
}

// Choose the first occurrence explicitly so the cyclic gap becomes a linear upper limit.
const marked=slots.filter(i=>word[i]==="1");
const costs=slots.map(i=>{
  const distances=marked.map(j=>Math.min(Math.abs(i-j),126-Math.abs(i-j)));
  return [distances.reduce((sum,d)=>sum+Math.max(0,4-d),0), distances.filter(d=>d<=4).length];
});
const memo=new Map();
function suffix(i,end,left,four,extra) {
  if (!left) return BigInt(four===0 && extra===0);
  if (i+6*(left-1)>end || four<0 || extra<0) return 0n;
  const key=[i,end,left,four,extra].join(",");
  if (!memo.has(key)) {
    const skip=suffix(i+1,end,left,four,extra);
    const take=word[i]==="1"?0n:suffix(i+6,end,left-1,four-costs[i][0],extra-costs[i][1]);
    memo.set(key,skip+take);
  }
  return memo.get(key);
}
let count=0n;
for (const i of slots) if (word[i]!=="1") {
  count+=suffix(i+6,Math.min(125,i+120),13,21-costs[i][0],14-costs[i][1]);
}
assert.equal(count,71109406270n);
console.log("Possible second schedules",count);

// Fill only the tail of the two visible schedules. A second projection ends the certificate.
function forced(pair,length,offset=0) {
  const target=word.slice(offset)+word.slice(0,offset);
  const trace=[...target].map(c=>pair.includes(c)?c:".");
  const left=Object.fromEntries([...pair].map(c=>[c,14-trace.slice(0,length).filter(x=>x===c).length]));
  function alternate(i,changed) {
    if (i===126) {
      if (!changed || Object.values(left).some(Boolean)) return false;
      const wrapped=trace.concat(trace.slice(0,5));
      if (slots.some(j=>trace[j]!=="." && wrapped.slice(j+1,j+6).includes(trace[j]))) return false;
      return [4,5].every(k=>slots.filter(j=>[...pair].every(c=>wrapped.slice(j,j+k).includes(c))).length===(k===4?21:35));
    }
    for (const c of "."+pair) {
      if (c!=="." && (!left[c] || trace.slice(i-5,i).includes(c))) continue;
      trace[i]=c;
      if (c!==".") left[c]--;
      if (alternate(i+1,changed || c!==(pair.includes(target[i])?target[i]:"."))) return true;
      if (c!==".") left[c]++;
    }
    return false;
  }
  return !alternate(length,false);
}
for (const a of "1234567") for (const b of "1234567") {
  if (a>=b || !unrestrictedUnique(a+b)) continue;
  let length=126;
  while (length>6 && forced(a+b,length-1)) length--;
  console.log("Sufficient prefix",a+b,length);
}

// A movable starting phase changes the sufficient observation length.
const lengths=slots.map(offset=>{
  let length=126;
  while (length>6 && forced("34",length-1,offset)) length--;
  return length;
});
assert.equal(lengths[0],111);
assert.equal(Math.min(...lengths),107);
assert.equal(lengths[4],107);
console.log("Pair 34, movable origin",Math.min(...lengths));

function choose(n,k) {
  return k ? choose(n-1,k-1)*n/k : 1;
}

// Construct the held sets before and after each catch from a cyclic missing window.
for (const [n,k,route] of [[4,2,"12132434"],[4,3,"12314234"],
  [6,3,"123124315236145264356456"],[6,4,"123412354621543625461356"],
  [8,4,"427365843162758316578632416734157843217482513782647532814652178643526815"],
  [8,5,"517623145678325164327184672851634528617354218365217458371462384725318462573648"]]) {
  const lower=n*Math.ceil(choose(n,n/2)/n);
  assert.equal(route.length,n===8 && k===5 ? 78 : lower);
  assert.ok(route.length>=lower);
  const path=[];
  for (let i=0;i<route.length;i++) {
    const window=new Set((route+route).slice(i,i+k));
    assert.equal(window.size,k);
    const held=Array.from({length:n},(_,j)=>String(j+1)).filter(c=>!window.has(c));
    path.push(held,[...held,route[i]].sort());
  }
  assert.equal(new Set(path.map(row=>row.join(""))).size,choose(n,k)+choose(n,k-1));
  let wait=0;
  for (const [i,row] of path.entries()) {
    const next=path[(i+1)%path.length];
    assert.equal(row.filter(c=>!next.includes(c)).length+next.filter(c=>!row.includes(c)).length,1);
    for (let c=1;c<=n;c++) {
      const delay=path.concat(path).slice(i).findIndex(set=>set.includes(String(c)));
      assert.ok(delay>=0);
      wait=Math.max(wait,delay);
    }
  }
  assert.equal(wait,2*k-1);
  console.log("Even",n,"held",n-k,n-k+1,"period",path.length,"wait",wait);
}

// Slot queries about ball 1 may return a positive or a confirmed negative.
const named=[...new Set(word)];
const canonical=word.replace(/./g,c=>named.indexOf(c)+1);
const options=catalogue(9).filter(row=>row!==canonical).flatMap(row=>named.map(label=>[row,label]));
const masks=slots.map(i=>options.reduce((mask,[row,label])=>
  (mask<<1n)|BigInt((word[i]==="1")!==(row[i]===label)),0n));
const all=(1n<<BigInt(options.length))-1n;
const triples=[0,0,0,0];
for (let i=0;i<126;i++) for (let j=i+1;j<126;j++) {
  const pair=masks[i]|masks[j];
  assert.notEqual(pair,all);
  for (let k=j+1;k<126;k++) if ((pair|masks[k])===all)
    triples[[i,j,k].filter(pos=>word[pos]==="1").length]++;
}
assert.deepEqual(triples,[0,0,153,197]);
console.log("Decisive triples by positive count",triples);
