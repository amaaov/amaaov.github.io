import { dimensions, knitting } from "./knitting.mjs";
import { planKnitting } from "./yarn.mjs";
import { weave } from "./weave.mjs";
import { checkedFrames } from "./recipe.mjs";
import { stamp } from "./lettering.mjs";
import { garmentMask } from "./garments.mjs";
import { inkMixer } from "./ink.mjs";
import { boardTypes } from "./boards.mjs";

export function compose(d,seed,sampler,blend,omit,hit) {
  const {cols,rows}=dimensions(d);
  const boxes=checkedFrames(d);
  const tones=new Uint16Array(cols*rows);
  const threads=new Array(cols*rows);
  const owner=new Int8Array(cols*rows).fill(-1);
  if(hit) {
    hit.layers=owner;
    hit.parts=new Array(cols*rows);
  }
  const palettes=d.layers.map(l=>l.colors.join());
  const palette=new Set();
  for(const [k,l] of d.layers.entries()) {
    const {w,h,x,y}=boxes[k];
    if(k===omit || k && l.opacity===0) continue;
    const colors=l.colors.slice();
    colors.forEach(c=>palette.add(c));
    const sample=sampler(l,seed,w,h,knitting(d)?d.gaugeX/d.gaugeY:1);
    const mask=garmentMask(l.garment,w,h);
    const overlay=new Int16Array(w*h).fill(-1);
    const weights=new Uint8Array(w*h).fill(100);
    const marks=new Uint8Array(w*h);
    const external=color=>{
      if(!colors.includes(color)) colors.push(color);
      return colors.indexOf(color);
    };
    weave(l,seed,{cols:w,rows:h,cells:overlay,weights,marks},external);
    const letters=l.caption.text?new Int16Array(w*h).fill(-1):null;
    stamp(l.caption,w,h,(i,color)=>letters[i]=external(color));
    const merge=inkMixer(l.colors,blend);
    const digits=l.weave.rhythm==="Digits" || boardTypes.includes(l.weave.rhythm);
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const index=(y+j)*cols+x+i,p=j*w+i,top=overlay[p],letter=letters?.[p]??-1;
      if(mask && !mask[p]) continue;
      const marked=top>=0 || letter>=0;
      if(l.inkOnly && !marked) continue;
      const occupied=threads[index]!==undefined;
      const tone=sample(i,j);
      if(l.mask && tone<500 && !marked) continue;
      // Different palettes share physical cells by ordered dithering.
      // Never introduce an interpolated shade into the shopping list.
      const dither=occupied && palettes[owner[index]]!==palettes[k];
      const threshold=(i*37+j*71+seed)%100;
      if(dither && threshold>=l.opacity) continue;
      const value=occupied ? blend(tones[index],tone,l.mode,dither?100:l.opacity) : tone;
      const base=Math.floor(value*l.colors.length/1001);
      const weight=weights[p];
      let color=l.inkOnly?threads[index]??d.layout.ground:colors[base];
      let part="pattern";
      if(mask?.[p]===2) color=colors[0];
      if(top>=0 && (top<l.colors.length || threshold<weight)) {
        const ink=top>=l.colors.length?top:Math.round(((100-weight)*base+weight*top)/100);
        color=marks[p] && digits?merge(l.weave.merge,color,colors[ink]):colors[ink];
        part="weaving";
      }
      if(letter>=0) {
        color=merge(l.caption.merge,color,colors[letter]);
        part="lettering";
      }
      if(l.inkOnly && part==="pattern") color=colors[base];
      owner[index]=k;
      if(hit) hit.parts[index]=part;
      threads[index]=color;
      tones[index]=part==="pattern" && mask?.[p]!==2?value:
        Math.floor(1000*external(color)/Math.max(1,colors.length-1));
    }
  }
  const visible=new Set();
  const mask=garmentMask(d.layout.template,cols,rows);
  const trim=mask && inkMixer(d.layers[0].colors,blend)("Contrast",d.layout.ground,d.layers[0].colors[0]);
  for(let i=0;i<threads.length;i++) {
    if(mask && !mask[i]) {
      threads[i]=d.layout.ground;
      owner[i]=-1;
    } else if(mask?.[i]===2 && owner[i]===0) threads[i]=trim;
    threads[i]??=d.layout.ground;
    visible.add(threads[i]);
    palette.add(threads[i]);
  }
  const colors=[...palette].filter(c=>palette.size<=12 || visible.has(c));
  const indices=new Map(colors.map((c,i)=>[c,i]));
  const grid={cols,rows,colors,cells:Uint16Array.from(threads,c=>indices.get(c))};
  return knitting(d)?planKnitting(d,grid):grid;
}
