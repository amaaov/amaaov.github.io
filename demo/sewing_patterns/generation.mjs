import { patternSeed, generate, layer } from "./pattern.mjs";
import { arrange } from "./layout.mjs";
import { fitError } from "./weave.mjs";
import { yarnPlan, restoreLocks } from "./yarn-pairs.mjs";
import { dimensions } from "./knitting.mjs";
import { contrast, accepts } from "./contrast.mjs";
import { locked } from "./choices.mjs";
import { repeats } from "./geometry.mjs";
import { checkedFrames, maxLayers, prepare } from "./recipe.mjs";
import { projectGroups, layerGroups, paletteDomain, fixedPanes, fittingGroups } from "./domains.mjs";
import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
export { presets, lockAll } from "./choices.mjs";

function product(groups) {
  return groups.reduce((factor,branches)=>factor*branches.reduce((sum,group)=>
    sum+Object.values(group).reduce((p,options)=>p*BigInt(options.length),1n),0n),1n);
}

export function counts(source) {
  const {design:d,variants:pairCount}=yarnPlan(source);
  const panes=fixedPanes(d);
  let combinations=product(projectGroups(d)),permutations=combinations;
  for(const [i,l] of d.layers.entries()) {
    const {pins,pool,lengths}=paletteDomain(l);
    let sets=0n,orders=0n;
    for(const k of lengths) {
      let falling=1n,factorial=1n;
      for(let j=0;j<k-pins.length;j++) {
        falling*=BigInt(pool.length-j);
        factorial*=BigInt(j+1);
      }
      sets+=falling/factorial;
      orders+=falling;
    }
    const {groups,overlays}=layerGroups(l,i);
    const settings=product([...groups,fittingGroups(overlays,panes?.[i])]);
    combinations*=sets*settings;
    permutations*=orders*settings;
  }
  const variants=BigInt(Object.keys(repeats).length*angles.length*scales.length);
  let multiplier=1n;
  for(let n=1;n<=room(d);n++) multiplier+=variants**BigInt(n);
  multiplier*=pairCount;
  return {combinations:combinations*multiplier,permutations:permutations*multiplier};
}

function picker(seed) {
  const random=seededRandom(patternSeed(seed));
  return options=>options[Math.floor(random()*options.length)];
}

function colors(l,pick,resize) {
  const {pins,pool,lengths}=paletteDomain(l);
  return Array.from({length:resize?pick(lengths):l.colors.length},(_,i)=>{
    if(pins.includes(i)) return l.colors[i];
    const c=pick(pool);
    pool.splice(pool.indexOf(c),1);
    return c;
  });
}

export function recolor(d,index) {
  const l=d.layers[index];
  const pick=picker("colors/"+index+"/"+d.seed+"/"+(l.colorStep??0));
  const result=colors(l,pick,false);
  if(result.every((v,i)=>v===l.colors[i])) {
    const i=result.findIndex((_,j)=>!l.locks?.includes("colors."+j));
    if(i>=0) result[i]=pick(paletteDomain(l).pool.filter(c=>!result.includes(c)));
  }
  return result;
}

function apply(obj,groups,pick) {
  for(const branches of groups) {
    if(!branches.length) throw Error("No matching settings. Check the locked values.");
    for(const [path,options] of Object.entries(pick(branches))) {
      const v=pick(options);
      if(path==="grid"||path==="sequence") Object.assign(obj.weave,v);
      else {
        const [key,field]=path.split(".");
        if(field) obj[key][field]=v;
        else obj[key]=v;
      }
    }
  }
}

// Pick a fitting overlay for each pane independently. A large stack need not
// win a simultaneous draw of small enough grids for every layer.
function overlay(l,options,box,pick) {
  const remaining=options.slice();
  while(remaining.length) {
    const group=pick(remaining);
    remaining.splice(remaining.indexOf(group),1);
    const candidate={weave:{...l.weave}};
    apply(candidate,[[group]],pick);
    const w=candidate.weave;
    if(fitError(w,box.w,box.h)) {
      // Smallest permitted scale and narrowest numerals maximize room.
      if(group["weave.span"]) w.span=group["weave.span"][0];
      if(group["weave.face"]) w.face=group["weave.face"][0];
      const choices=group.grid??group.sequence;
      if(choices) {
        const fits=choices.filter(v=>!fitError({...w,...v},box.w,box.h));
        if(fits.length) Object.assign(w,pick(fits));
      }
      if(fitError(w,box.w,box.h)) continue;
    }
    Object.assign(l,candidate);
    return true;
  }
  return false;
}

export function roll(source) {
  const pick=picker("pattern/"+source.seed);
  const {design}=yarnPlan(source,pick);
  const project=projectGroups(design), layers=design.layers.map(layerGroups);
  for(let trial=0;trial<48;trial++) {
    const d=structuredClone(design);
    apply(d,project,pick);
    for(const [i,l] of d.layers.entries()) {
      apply(l,layers[i].groups,pick);
      l.colors=colors(l,pick,true);
      delete l.colorStep;
    }
    let boxes;
    const {cols,rows}=dimensions(d);
    try { boxes=arrange(d,cols,rows); }
    catch(error) { if(error instanceof RangeError) continue; throw error; }
    if(!d.layers.every((l,i)=>overlay(l,layers[i].overlays,boxes[i],pick))) continue;
    if(design!==source) restoreLocks(d,source);
    checkedFrames(d);
    return d;
  }
  throw Error("No fit found. Try a larger fabric, smaller repeats or fewer locks.");
}

const angles=[0,90,180,270],scales=[100,150,200];
const room=d=>d.grow && !locked(d,"layers.length")?Math.min(2,maxLayers-d.layers.length):0;
function grow(d) {
  const cap=room(d),first=d.layers.length;
  if(!cap) return d;
  const pick=picker("layers/"+d.seed);
  const target=cap===1?1:pick([1,2]);
  for(let n=0;n<target;n++) {
    let accepted=false;
    for(let trial=0;trial<4;trial++) {
      const l={...layer(pick(Object.keys(repeats))),scale:pick(scales),turn:pick(angles),
        colors:[...d.layers[0].colors],mask:d.layout.type==="Stack"};
      const candidate=prepare({...d,layers:[...d.layers,l]});
      // Compare on the proposed layout so pane movement earns no credit.
      try { checkedFrames(candidate); }
      catch {
        // A one-pane grid can fit a number board that a split pane cannot.
        // Overlap keeps that first frame intact without relaxing a layout lock.
        if(d.layers.length!==1 || locked(d,"layout.type")) break;
        candidate.layout={...d.layout,type:"Stack"};
        candidate.layers[1].mask=true;
        checkedFrames(candidate);
      }
      const full=generate(candidate);
      const passes=(_,i)=>i<first || accepts(contrast(full,generate(candidate,i)),d);
      if(!candidate.layers.every(passes)) continue;
      d=candidate;
      accepted=true;
      break;
    }
    if(!accepted) break;
  }
  return d;
}

// A typed seed starts a reproducible sequence. A shared result continues it.
export function nextDraw(source) {
  let seed=source.seed;
  if(source.drawn) {
    const next=patternSeed("next/"+seed);
    seed=String(next)===seed?String((next+1)>>>0):String(next);
  }
  return {...grow(roll({...source,seed})),drawn:true};
}
