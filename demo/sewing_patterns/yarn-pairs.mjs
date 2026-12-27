import { knitting } from "./knitting.mjs";
import { locked } from "./choices.mjs";

const pairs=[
  ["#173650","#f8eaca"],["#51213f","#ffc285"],["#133a35","#fde29d"],
  ["#202955","#96d8cb"],["#212122","#f5e8ca"],["#78255e","#ffbb35"]
];

// Use temporary constraints for this draw only. Explicit locks always win.
export function yarnPlan(source,pick) {
  if(!knitting(source)||!source.twoYarn) return {design:source,variants:1n};
  const design=structuredClone(source);
  const pair=pick?pick(pairs):pairs[0];
  let usesPair=false;
  function set(obj,path,v) {
    if(locked(obj,path)) return;
    const [key,field]=path.split(".");
    if(field) obj[key][field]=v;
    else obj[key]=v;
    (obj.locks??=[]).push(path);
    if(typeof v==="string" && v.startsWith("#")) usesPair=true;
  }
  set(design,"layout.ground",pair[0]);
  set(design,"strands",1);
  for(const l of design.layers) {
    if(!(locked(l,"colors.length") && l.colors.length>2) &&
       !l.colors.some((_,i)=>i>=2 && locked(l,"colors."+i))) {
      set(l,"colors.length",2);
      for(const i of [0,1]) {
        const other="colors."+(1-i);
        const duplicate=locked(l,other)&&l.colors[1-i]===pair[i];
        set(l,"colors."+i,pair[duplicate?1-i:i]);
      }
    }
    for(const ink of ["foreground","background","wall","route"]) set(l,"weave."+ink,"");
    if(l.caption.text.trim()) {
      set(l,"caption.fill",pair[1]);
      set(l,"caption.outline",pair[0]);
    }
  }
  return {design,variants:usesPair?BigInt(pairs.length):1n};
}

export function restoreLocks(result,source) {
  function restore(a,b) {
    if(b.locks) a.locks=b.locks.slice();
    else delete a.locks;
  }
  restore(result,source);
  result.layers.forEach((l,i)=>restore(l,source.layers[i]));
}
