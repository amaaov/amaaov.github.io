import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {analyseWalk,fromCatches} from "./coverings.mjs";

const [binary,pair]=process.argv.slice(2);
assert.ok(binary && ["12","13"].includes(pair),"Pass the search executable and 12 or 13");
const block="125643815942675948";
const reference=Array.from({length:7},(_,i)=>
  block.replace(/[1-7]/g,c=>(Number(c)-1+i)%7+1)).join("");
const offset=pair==="12"?49:5;
const direction=pair==="12"?-1:1;
const pattern=Array.from(reference,(_,i)=>reference[(offset+direction*i+126)%126]).join("");
const order=[...new Set(pattern)].filter(c=>!pair.includes(c));
const free=order.slice().sort();
const expected=pattern.replace(/./g,c=>pair.includes(c)?c:free[order.indexOf(c)]);
const words=execFileSync(binary,[pair],{encoding:"utf8",stdio:["ignore","pipe","inherit"]}).trim().split("\n");
assert.deepEqual(words,[expected]);
assert.deepEqual(analyseWalk(9,fromCatches(9,words[0])),{period:252,states:252,deadline:9});
console.log(pair,"one completion up to renaming the seven hidden labels");
