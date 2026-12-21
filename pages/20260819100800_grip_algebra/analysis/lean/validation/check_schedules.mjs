import assert from "node:assert/strict";
import { analyseWalk, fromCatches } from "./coverings.mjs";
import { completions } from "./nine_schedules.mjs";

const block = "125643815942675948";
const shift = c=>String(c<7 ? Number(c)+1 : c==7 ? 1 : c);
const word=Array.from({length:7},(_,i)=>
  block.replace(/[1-7]/g,c=>(Number(c)-1+i)%7+1)).join("");
const covered=new Set();
let total=0;
// Starting offsets affect runtime only. Cycles use zero-based positions.
for (const [triple,offset] of [
  ["123",74],["124",47],["134",109],["125",55],["135",118],
  ["128",74],["138",75],["148",107],["129",45],["139",81],["149",116],["189",6]
]) {
  const pattern=word.slice(offset)+word.slice(0,offset);
  const {nodes,solutions}=completions(pattern,triple);
  assert.equal(solutions.length,1);
  const actual=solutions[0];
  const free=[..."123456789"].filter(c=>!triple.includes(c));
  const order=[...new Set([...pattern].filter(c=>!triple.includes(c)))];
  assert.equal(actual,pattern.replace(/./g,c=>triple.includes(c)?c:free[order.indexOf(c)]));
  assert.deepEqual(analyseWalk(9,fromCatches(9,actual)),{period:252,states:252,deadline:9});
  let group=triple;
  for (let i=0;i<7;i++) {
    covered.add(group);
    group=[...group].map(shift).sort().join("");
  }
  total+=nodes;
  console.log(triple,nodes,solutions.length);
}
assert.equal(covered.size,84);
console.log(covered.size,"triples covered",total,"nodes");
