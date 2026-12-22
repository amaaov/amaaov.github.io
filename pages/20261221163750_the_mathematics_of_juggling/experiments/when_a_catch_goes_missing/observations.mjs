import { enumerateEven } from "./even.mjs";
import { catalogue, reference } from "../how_many_balls_must_you_watch/reconstruction.mjs";

// A fixed injection of tracked names into the rival's blocks lasts the whole tour.
export function observe(size, labels, missing=2) {
  const family=[];
  if (size===4) enumerateEven(size,missing,word=>family.push(word));
  const target=size===4?family[0]:reference(size);
  const names=[...new Set(target)];
  if (![1,2].includes(labels.length) || new Set(labels).size!==labels.length ||
      ![...labels].every(c=>names.includes(c))) throw new RangeError("Choose one or two distinct balls");
  const word=target.replace(/./g,c=>labels.includes(c)?c:".");
  const canonical=target.replace(/./g,c=>names.indexOf(c)+1);
  const rivals=(size===4?family:catalogue(size)).filter(other=>other!==canonical);
  const assignments=labels.length===1 ? names : names.flatMap(a=>names.filter(b=>a!==b).map(b=>a+b));
  let erase,positiveLoss=Infinity,latest=0;
  const differences=rivals.map(other=>assignments.map(keys=>{
    const mismatch=[];
    let lost=0;
    for (let i=0;i<word.length;i++) {
      if ((labels[keys.indexOf(other[i])]??".")===word[i]) continue;
      mismatch.push(i);
      if (word[i]!==".") lost++;
    }
    if (!erase || mismatch.length<erase.length) erase=mismatch;
    positiveLoss=Math.min(positiveLoss,lost);
    latest=Math.max(latest,mismatch[0]??Infinity);
    return mismatch;
  }));
  function matches(length,hidden=new Set()) {
    return 1+differences.filter(options=>options.some(indices=>
      indices.every(i=>i>=length || hidden.has(i)))).length;
  }
  return {word,erase,positiveLoss,prefix:Number.isFinite(latest)?latest+1:null,matches};
}
