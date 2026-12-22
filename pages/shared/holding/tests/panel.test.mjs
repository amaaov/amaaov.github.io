import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compare, classify, histories } from "../../../20261221163750_the_mathematics_of_juggling/experiments/when_simulators_disagree/panel.mjs";
import { enumerate } from "../../../20260819100800_grip_algebra/analysis/lean/validation/words.mjs";

test("identity follows the whole recorded history, even when the counts agree",()=>{
  const flags=[[false,true],[true,false],[false,true],[true,false]];
  assert.deepEqual(histories(flags),histories(flags.map(pair=>pair.toReversed())));
  assert.notDeepEqual(histories(flags),histories([flags[0],flags[0],flags[1],flags[1]]));
});

test("compare all the way to the common return, including the last sample",()=>{
  const panel=compare([
    {slots:["1","3"],held:["A","","","","","A","",""]},
    {slots:["1","3","1","3"],held:["A","","","","","A","","","A","","","","","A","","B"]}
  ],0,"held");
  assert.equal(panel.length,16);
  assert.deepEqual(panel.agree,[true,false]);
  assert.equal(panel.values[0][15],"");
});

test("six engines cover the positive short words and distinguish changed throws from a flying two",()=>{
  const recordings=JSON.parse(readFileSync(new URL("../../../20261221163750_the_mathematics_of_juggling/experiments/when_simulators_disagree/recordings.json",import.meta.url)));
  const words=[...enumerate(4,5,true)].filter(source=>!source.includes("0"));
  assert.equal(words.length,112);
  for (const word of words) {
    const rows=classify(recordings[word]);
    assert.equal(rows.length,6);
    for (const row of rows) assert.equal(row.held.length,row.slots.length*4);
    for (const mode of ["throws","holds","held"]) {
      const result=compare(rows,0,mode);
      assert.ok(result.agree[0]);
      assert.ok(result.values.every(row=>row.length===result.length));
    }
  }
  const matches=(word,mode)=>compare(classify(recordings[word]),0,mode).agree;
  assert.deepEqual(matches("13","throws"),[true,false,true,true,true,true]);
  assert.ok(matches("31","held").every(Boolean));
  assert.ok(matches("312","throws").every(Boolean));
  assert.deepEqual(matches("312","holds"),[true,false,false,true,true,true]);
  assert.deepEqual(matches("2","held"),[true,false,true,true,true,true]);
});
