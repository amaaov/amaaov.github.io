import assert from "node:assert/strict";
import test from "node:test";
import {records, decode, readout, eight} from "../../../20261221163750_the_mathematics_of_juggling/experiments/ten_beats_to_name_a_pattern/recovery.mjs";

const trace=word=>records.find(row=>row.word===word).trace;
test("a ninth beat still admits two original instructions",()=>{
  const data=trace("003555");
  assert.deepEqual(decode(data.slice(0,9)).words,["003555","003564"]);
  assert.deepEqual(decode(data.slice(0,10)).words,["003555"]);
  assert.deepEqual(decode(data.map((pair,i)=>eight.includes(i)?pair:null)).words,["003555"]);
  assert.equal(decode([null]).words.length,883);
});

test("global renaming and a different sensor change what can be recovered",()=>{
  const data=trace("423423");
  const renamed=data.map(pair=>pair.replace(/[ABC]/g,x=>({A:"C",B:"A",C:"B"})[x]));
  assert.deepEqual(decode(renamed).words,["423423"]);
  assert.deepEqual(decode(data,"catch").words,["023463","063063","423423","463023"]);
  assert.equal(decode(data,"times").words.length,4);
  assert.throws(()=>readout(data,"unknown"),RangeError);
});

test("one bad beat and three known gaps leave a unique nearest word",()=>{
  const data=trace("531531").slice();
  data[0]="AB";
  data.fill(null,1,4);
  assert.deepEqual(decode(data),{errors:1,words:["531531"]});
  assert.deepEqual(decode(trace("333333")),{errors:0,words:["333333"]});
});

test("a midpoint ends the guarantee at three errors in 36 beats",()=>{
  const left=trace("000666"), right=trace("001566");
  const rival=["ABC","ACB","BAC","BCA","CAB","CBA"].map(key=>right.map(pair=>
    pair.replace(/[ABC]/g,c=>key["ABC".indexOf(c)]))).find(row=>
      row.filter((pair,i)=>pair!==left[i]).length===6);
  const tie=left.slice();
  for (const i of [2,8,14]) tie[i]=rival[i];
  const result=decode(tie);
  assert.equal(result.errors,3);
  assert.ok(result.words.includes("000666") && result.words.includes("001566"));
});

test("erasing the cut gives one identifiable splice and one permanently ambiguous splice",()=>{
  function cuts(first,second) {
    const tape=[...trace(first).slice(0,10),...trace(second).slice(0,10)];
    const choices=[];
    for (let i=1;i<tape.length;i++) {
      const left=decode(tape.slice(0,i)), right=decode(tape.slice(i));
      if (!left.errors && !right.errors) choices.push([i,left.words,right.words]);
    }
    return choices;
  }
  assert.deepEqual(cuts("003555","003564"),[[10,["003555"],["003564"]]]);
  assert.deepEqual(cuts("333333","531531"),[
    [9,["333333"],["153153"]],[10,["333333"],["531531"]]
  ]);
  assert.equal(trace("333333")[9],trace("153153")[0]);
  assert.deepEqual([...trace("153153").slice(1),trace("153153")[0]],trace("531531"));
});
