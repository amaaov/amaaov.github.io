import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {analyseWalk,fromCatches} from "./coverings.mjs";

const [binary,pair,length="0"]=process.argv.slice(2);
const prefix=Number(length);
assert.ok(Number.isInteger(prefix) && prefix>=0 && prefix<=126);
const cuts={12:[49,-1],13:[5,1],14:[37,1],18:[89,-1],19:[99,-1],89:[107,-1]};
assert.ok(binary && Object.hasOwn(cuts,pair),"Pass executable and one of 12, 13, 14, 18, 19, 89");
const block="125643815942675948";
const reference=Array.from({length:7},(_,i)=>
  block.replace(/[1-7]/g,c=>(Number(c)-1+i)%7+1)).join("");
const [offset,direction]=cuts[pair];
const pattern=Array.from(reference,(_,i)=>reference[(offset+direction*i+126)%126]).join("");
const order=[...new Set(pattern)].filter(c=>!pair.includes(c));
const free=order.slice().sort();
const expected=pattern.replace(/./g,c=>pair.includes(c)?c:free[order.indexOf(c)]);
const args=prefix ? [pair,expected.slice(0,prefix)] : [pair];
const words=execFileSync(binary,args,{encoding:"utf8",stdio:["ignore","pipe","inherit"]}).trim().split("\n");
assert.deepEqual(words,[expected]);
assert.deepEqual(analyseWalk(9,fromCatches(9,words[0])),{period:252,states:252,deadline:9});
console.log(pair,prefix ? `with ${prefix} initial catches fixed` : "without a fixed prefix",
  "one completion up to renaming the seven hidden labels");
