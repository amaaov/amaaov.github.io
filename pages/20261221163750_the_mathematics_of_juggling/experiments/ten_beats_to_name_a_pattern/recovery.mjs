import {enumerate} from "../../../20260819100800_grip_algebra/analysis/lean/validation/words.mjs";
import {schedule} from "../../../shared/holding/atlas.mjs";

export const eight=[0,1,2,4,5,6,8,9];
export const names=["ABC","ACB","BAC","BCA","CAB","CBA"];

// Each column contains the arrival due on this beat, followed by the release.
// The repeating labelled periods in this family are 4, 6, 12 and 18.
function trace(word) {
  const {period,slots}=schedule(word,5);
  const incoming=Array(period).fill(".");
  const outgoing=Array(period).fill(".");
  for (const event of slots) {
    if (!event || event.hold) continue;
    incoming[(event.j+event.height)%period]=event.label;
    outgoing[event.j]=event.label;
  }
  return Array.from({length:36},(_,i)=>incoming[i%period]+outgoing[i%period]);
}

export const records=[];
for (const word of enumerate(6,6,true)) {
  if (word.length===6 && [...word].reduce((sum,c)=>sum+Number(c),0)===18)
    records.push({word,trace:trace(word)});
}

export function readout(data,mode) {
  switch (mode) {
    case "both": return data;
    case "catch": return data.map(pair=>pair[0]);
    case "times": return data.map(pair=>pair.replace(/[ABC]/g,"+"));
    case "pulse": return data.map(pair=>pair[0]==="."?".":"+");
    default: throw new RangeError("Unknown observation type");
  }
}

export function rename(data,key) {
  const letters={A:key[0],B:key[1],C:key[2]};
  return data.map(pair=>pair.replace(/[ABC]/g,letter=>letters[letter]));
}

const variants=records.map(record=>names.map(key=>rename(record.trace,key)));

// Ignore known gaps. A mismatch in either channel costs one whole beat.
export function decode(data,mode="both") {
  if (data.length>36) throw new RangeError("At most 36 beats");
  const readings=readout(data.map(pair=>pair??".."),mode);
  const symbolic=mode==="catch" || mode==="both";
  let errors=Infinity, words=[];
  for (const [i,record] of records.entries()) {
    let best=Infinity;
    for (const candidate of symbolic?variants[i]:[readout(record.trace,mode)]) {
      let cost=0;
      for (let j=0;j<data.length;j++) {
        if (data[j]===null) continue;
        const value=mode==="catch"?candidate[j][0]:candidate[j];
        if (value!==readings[j] && ++cost>errors) break;
      }
      best=Math.min(cost,best);
      if (!best) break;
    }
    if (best<errors) { errors=best; words=[]; }
    if (best===errors) words.push(record.word);
  }
  return {errors,words};
}
