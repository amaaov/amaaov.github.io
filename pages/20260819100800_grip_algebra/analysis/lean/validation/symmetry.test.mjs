import test from "node:test";
import assert from "node:assert/strict";
import { analyseWalk, fromCatches } from "./coverings.mjs";
import { symmetricNine, optimalSeven, canonical } from "./symmetry.mjs";

test("the seven-label optima split into asymmetric and fivefold pairs", () => {
  const result = optimalSeven();
  assert.equal(result.roots,92);
  assert.deepEqual(result.classes.map(row=>row.starts).sort((a,b)=>a-b),[2,2,2,2,2,2,10,10,10,10,10,10,10,10]);
  for (const {word,starts} of result.classes) {
    const shifts = Array.from({length:40},(_,i)=>word.slice(i)+word.slice(0,i));
    const named = shifts.map(s=>s.replace(/./g,c=>[...new Set(s)].indexOf(c)+1));
    assert.equal(new Set(named).size,4*starts);
    assert.deepEqual(analyseWalk(7,fromCatches(7,word)),{period:80,states:70,deadline:7});
    const reverse = canonical([...word].reverse().join(""));
    assert.notEqual(reverse,word);
    assert.ok(result.classes.some(row=>row.word===reverse));
  }
});

test("in the two specified symmetry families only seven moving labels work", () => {
  assert.equal(symmetricNine(9).roots,0);
  const {roots,classes} = symmetricNine(7);
  assert.equal(roots,56);
  assert.equal(classes.length,2);
  assert.equal(canonical([...classes[0].word].reverse().join("")),classes[1].word);
  for (const {word,starts} of classes) {
    assert.equal(starts,28);
    assert.deepEqual(analyseWalk(9,fromCatches(9,word)),{period:252,states:252,deadline:9});
  }
});
