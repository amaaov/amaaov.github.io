import assert from "node:assert/strict";
import test from "node:test";
import { analyseWalk, fromCatches, search } from "./coverings.mjs";

test("the three-label cycle uses every state once and closes on time", () => {
  const path = fromCatches(3,"123");
  assert.deepEqual(analyseWalk(3,path),{period:6,states:6,deadline:3});
  assert.equal(search(3,3).solutions,1);
});

test("bad windows, missing states and a bad last edge fail separately", () => {
  assert.throws(()=>fromCatches(5,"1234512"),/window/);
  assert.throws(()=>analyseWalk(5,fromCatches(5,"12345")),/cover/);
  const path = fromCatches(3,"123");
  assert.throws(()=>analyseWalk(3,path.concat(path.at(-2))),/edge/);
});

test("five labels have thirteen rooted solutions up to renaming at the first possible length", () => {
  for (const half of [10,11,12]) assert.equal(search(5,half).solutions,0);
  const result = search(5,13);
  assert.equal(result.solutions,13);
  assert.deepEqual(analyseWalk(5,fromCatches(5,result.example)),{period:26,states:20,deadline:5});
});

test("the tight seven-label witness survives direct wraparound checks", () => {
  const cycle = fromCatches(7,"1234152673415634257162351246573164723547");
  assert.deepEqual(analyseWalk(7,cycle),{period:80,states:70,deadline:7});
});

test("the seven blocks close on 252 different states at deadline nine", () => {
  const block = "125643815942675948";
  const word = Array.from({length:7},(_,i)=>
    block.replace(/[1-7]/g,c=>(Number(c)-1+i)%7+1)).join("");
  assert.deepEqual(analyseWalk(9,fromCatches(9,word)),{period:252,states:252,deadline:9});
});
