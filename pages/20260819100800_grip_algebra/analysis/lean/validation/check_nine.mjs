import assert from "node:assert/strict";
import { analyseWalk, fromCatches } from "./coverings.mjs";
import { canonical, symmetricNine } from "./symmetry.mjs";
import { anchored } from "./nine_orbits.mjs";

const known = symmetricNine(7).classes.map(row=>row.word).sort();
const seven = anchored("234567189");
assert.ok(seven.words.length);
for (const word of seven.words) {
  assert.deepEqual(analyseWalk(9,fromCatches(9,word)),{period:252,states:252,deadline:9});
}
assert.deepEqual([...new Set(seven.words.map(canonical))].sort(),known);
console.log("Seven moving labels",seven.words.length,"starts",known.length,"classes");

const triples = anchored("231564897");
console.log("Three moving triples",triples);
assert.ok(triples.nodes>0);
assert.deepEqual(triples.words,[]);
