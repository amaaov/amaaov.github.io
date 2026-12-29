import { clockBeat } from "./genre-laws.mjs";

// Each row gives the distances in eighth notes between successive attacks.
// Two rows alternate across the bar line.
export const rhythms={
  "Dub":[[3,1,3,1],[3,1,2.5,1.5]],
  Tresillo:[[3,3,2]],"Son clave":[[3,3,2],[2,2,4]],
  Aksak:[[2,2,3]],Karsilama:[[2,2,2,3]],"Sama’i":[[3,2,2,3]],
  "Bell 12/8":[[2,2,1,2,2,2,1]],"Cross 6/8":[[2,2,2],[3,3]],
  "Euclidean 5/8":[[2,1,2,1,2]]
};

export function meter(rhythm,index) {
  if(rhythm==="Straight") return {beats:4,accents:[0,1,2,3]};
  const cycle=rhythms[rhythm];
  const groups=cycle[index%cycle.length];
  let beats=0;
  const accents=[];
  for(const gap of groups) {
    accents.push(beats);
    beats+=gap/2;
  }
  // The two side of the clave leaves the downbeat empty.
  if(rhythm==="Son clave" && index%2) accents.shift();
  return {beats,accents};
}

// 420 units per quarter represent every 4*n/d bar (d=3..8) and every
// named meter exactly. Count through rests, but not inserted passages.
const units=420;
export function reedClock() {
  let position=0;
  return (beats,speed)=>{
    const start=position;
    position+=Math.round(beats*units);
    if(!speed) return;
    const rate=100+Math.round(50*speed),pulse=100*units;
    const line=[];
    for(let t=(pulse-start*rate%pulse)%pulse;t<(position-start)*rate;t+=pulse)
      line.push(clockBeat(t/units,rate));
    return {line,step:clockBeat(100,rate)};
  };
}

export const entries=["Loop","Cycle","Aperiodic","Unique"];

// Capture one bar, or a two-bar phrase with a third bar off. A manual
// change starts a fresh pattern. No history accumulates across pieces.
export function parts() {
  const memory=[];
  return (voice,mode,technique,role,random,render)=>{
    let part=memory[voice];
    if(!part || part.mode!==mode || part.technique!==technique)
      part=memory[voice]={mode,technique,slot:0,bars:[]};
    if(mode==="Aperiodic" && random()<.38) return [];
    if(mode==="Cycle" || mode==="Loop") {
      const slot=part.slot;
      part.slot=(slot+1)%(mode==="Cycle"?3:1);
      if(slot===2) return [];
      return part.bars[slot]??=render(false,false);
    }
    if(!mode && role==="Rest") return [];
    return render(mode==="Unique",mode==="Aperiodic");
  };
}
