import { dimensions, knitting } from "./knitting.mjs";
import { planKnitting } from "./yarn.mjs";
import { weave } from "./weave.mjs";
import { checkedFrames } from "./recipe.mjs";
import { stamp } from "./lettering.mjs";

export function compose(d,seed,sampler,blend,omit) {
  const {cols,rows}=dimensions(d);
  const boxes=checkedFrames(d);
  const tones=new Uint16Array(cols*rows);
  const threads=new Array(cols*rows);
  const owner=new Uint8Array(cols*rows);
  const palettes=d.layers.map(l=>l.colors.join());
  const palette=new Set();
  for(const [k,l] of d.layers.entries()) {
    const {w,h,x,y}=boxes[k];
    if(k===omit || k && l.opacity===0) continue;
    const colors=l.colors.slice();
    colors.forEach(c=>palette.add(c));
    const sample=sampler(l,seed,w,h,knitting(d)?d.gaugeX/d.gaugeY:1);
    const overlay=new Int16Array(w*h).fill(-1);
    const weights=new Uint8Array(w*h).fill(100);
    const external=(color)=>{
      if(!colors.includes(color)) colors.push(color);
      return colors.indexOf(color);
    };
    weave(l,seed,{cols:w,rows:h,cells:overlay,weights},external);
    stamp(l.caption,w,h,(i,color)=>{overlay[i]=external(color);weights[i]=100;});
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const index=(y+j)*cols+x+i, top=overlay[j*w+i];
      if(l.inkOnly && top<0) continue;
      const occupied=threads[index]!==undefined;
      const tone=sample(i,j);
      if(l.mask && tone<500 && top<0) continue;
      // Different palettes share physical cells by ordered dithering.
      // Never introduce an interpolated shade into the shopping list.
      const dither=occupied && palettes[owner[index]]!==palettes[k];
      if(dither && ((i*37+j*71+seed)%100)>=l.opacity) continue;
      owner[index]=k;
      const value=occupied ? blend(tones[index],tone,l.mode,dither?100:l.opacity) : tone;
      const base=Math.floor(value*l.colors.length/1001);
      const weight=weights[j*w+i];
      if(top>=0 && (top<l.colors.length || (i*37+j*71+seed)%100<weight)) {
        const color=top>=l.colors.length?top:Math.round(((100-weight)*base+weight*top)/100);
        threads[index]=colors[color];
        tones[index]=Math.floor(1000*color/Math.max(1,colors.length-1));
      } else {
        tones[index]=value;
        threads[index]=colors[base];
      }
    }
  }
  const visible=new Set();
  for(let i=0;i<threads.length;i++) {
    threads[i]??=d.layout.ground;
    visible.add(threads[i]);
    palette.add(threads[i]);
  }
  const colors=[...palette].filter(c=>palette.size<=12 || visible.has(c));
  const indices=new Map(colors.map((c,i)=>[c,i]));
  const grid={cols,rows,colors,cells:Uint16Array.from(threads,c=>indices.get(c))};
  return knitting(d)?planKnitting(d,grid):grid;
}
