import assert from "node:assert/strict";
import { enumerateEven } from "../../../../20261221163750_the_mathematics_of_juggling/experiments/when_a_catch_goes_missing/even.mjs";

for (const [n,missing,expected,counts] of [
  [4,2,22,[3,1,1,1]], [4,3,6,[2,1,1,1]],
  [6,3,598680,[851,3,1,1,1,1]], [6,4,8184,[64,7,1,1,1,1]]
]) {
  let first, total=0;
  const matches=Array(n).fill(0);
  enumerateEven(n,missing,word=>{
    total++;
    const blocks=Array(n).fill(0);
    for (let i=0;i<word.length;i++) blocks[Number(word[i])-1]|=1<<i;
    first??=blocks;
    for (let i=0;i<n && blocks.includes(first[i]);i++) matches[i]++;
  });
  assert.equal(total,expected);
  assert.deepEqual(matches,counts);
  console.log({n,missing,total,matches});
}
