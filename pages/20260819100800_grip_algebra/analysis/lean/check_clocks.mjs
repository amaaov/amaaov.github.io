import assert from "node:assert/strict";
import {enumerate,isRepresentative} from "./validation/words.mjs";
import {boundaries} from "./validation/short-throws.mjs";
import {compare} from "./validation/clocks.mjs";

function sweep(length,height,settings) {
  const rows=settings.map(([dwell,flight,minimum])=>({dwell,flight,minimum,
    distinct:0,equalCountDifferentOrder:0,extraImmediate:0}));
  let classes=0,withOne=0,catchOnly=0,releaseOnly=0,both=0,neither=0;
  for (const word of enumerate(length,height,true)) {
    if (!isRepresentative(word)) continue;
    classes++;
    if (!word.includes("1")) continue;
    withOne++;
    const b=boundaries(word)[1];
    let p=0;
    for(let i=0;i<word.length;i++) if (word[i]==="1" && word.at(i-1)>"2") p++;
    if (b && p) both++;
    else if (p) releaseOnly++;
    else if (b) catchOnly++;
    else neither++;
    for (const row of rows) {
      const {dwell:d,flight:v,minimum:u}=row;
      const result=compare(word,d,v,u);
      const {fixed,early,distinct,gain}=result;
      assert.equal(distinct, (b>0 && d+v>=20) || (p>0 && d+u===20),word);
      assert.equal(fixed.pairedCatches,d+v===20?b:0,word);
      assert.equal(early.pairedReleases,d+u===20?p:0,word);
      if (d+v>20 && d+u<20) {
        assert.equal(gain,b,word);
        row.extraImmediate+=gain;
      } else row.extraImmediate=null;
      row.distinct+=Number(distinct);
      row.equalCountDifferentOrder+=Number(distinct && fixed.groups===early.groups);
    }
  }
  return {length,height,classes,withOne,catchOnly,releaseOnly,both,neither,rows};
}
const settings=[];
for (let u=1;u<10;u++) for (let v=1;v<10;v++)
  for (let d=1;d+u<=20;d++) settings.push([d,v,u]);
const grid=sweep(7,5,settings);
assert.equal(grid.withOne,312);
const large=sweep(10,9,[[14,5,3],[15,5,3],[16,5,3],[17,5,3],[17,3,3],[17,2,3],[14,7,5]]);
assert.equal(large.classes,517407);
console.log(JSON.stringify({ticksPerBeat:10,large,grid:{...grid,settings:settings.length,
  rows:grid.rows.filter(({dwell,flight,minimum})=>flight===5 && minimum===3 && dwell>=14)}},null,2));
