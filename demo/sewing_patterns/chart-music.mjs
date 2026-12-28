import { blend } from "./reed-laws.mjs";
import { mix, patternSeed } from "./pattern.mjs";

const hex=n=>n.toString(16).padStart(8,"0");
const nibble=x=>Math.round(x*15).toString(16);
const linked=/^chart-([0-9a-f]{4})-([0-9a-f]{8})(?:-([0-9a-f]{32})-[0-9a-f]{8})?$/;

// Keep the arrangement clock independent of edits to individual stitches.
export function musicClock(seed) {
  const match=linked.exec(seed);
  return match?.[3]?"loom/"+match[2]:seed;
}

export function chartSeed(stitch,{cols,rows,colors,cells,knit}) {
  const rgb=colors.map(c=>parseInt(c.slice(1),16));
  const structure=patternSeed(stitch+"/"+cols+"/"+rows);
  let hash=structure,contour="",features="";
  for(let k=0;k<4;k++) {
    const from=Math.floor(k*cols/4),width=Math.max(1,Math.floor((k+1)*cols/4)-from);
    const count=width*rows,histogram=new Map();
    let light=0,edges=0,repeat=0,mirror=0,slips=0,slope=0,detail=0;
    for(let y=0;y<rows;y++) for(let x=0;x<width;x++) {
      const i=y*cols+from+x,color=rgb[cells[i]],slip=Number(!!knit?.slips?.[i]);
      detail=mix(detail^color^(slip<<24));
      histogram.set(color,1+(histogram.get(color)??0));
      const l=(3*(color>>16)+6*(color>>8&255)+(color&255))/2550;
      light+=l;
      slope+=l*((2*y+1)/rows-1);
      slips+=slip;
      if(x && rgb[cells[i-1]]!==color) edges++;
      if(y && rgb[cells[i-cols]]===color) repeat++;
      if(rgb[cells[i+width-1-2*x]]===color) mirror++;
    }
    let entropy=0;
    for(const n of histogram.values()) entropy-=n/count*Math.log2(n/count);
    contour+=nibble(light/count);
    features+=[edges/Math.max(1,count-rows),repeat/Math.max(1,count-width),mirror/count,
      slips/count,.5+slope/count,entropy/Math.log2(Math.max(2,count))].map(nibble).join("")+hex(detail).slice(-2);
    hash=mix(hash^detail);
  }
  return "chart-"+contour+"-"+hex(structure)+"-"+features+"-"+hex(hash);
}

export function chartTheme(seed) {
  const match=linked.exec(seed);
  return match && Array.from(match[1],digit=>parseInt(digit,16)/16);
}

// Each band affects only its own attack. Older four-position seeds have no expression data.
export function chartExpression(seed) {
  return linked.exec(seed)?.[3]?.match(/.{8}/g).map(code=>{
    const [edges,repeat,mirror,slips,slope,entropy]=Array.from(code,c=>parseInt(c,16)/15);
    const detail=parseInt(code.slice(6),16)/255;
    return {touch:(edges+entropy+slope+detail)/4,hold:(repeat+mirror+slips)/3,slips};
  });
}

export function articulate(bands,{bar,events},entries,amount) {
  const voice=bar<4?2:4;
  if(entries[voice]) return;
  events.filter(e=>e.voice===voice).forEach((e,i)=>{
    const band=bands[bar%2?3-i:i];
    e.touch=blend(e.touch,.25+.75*band.touch,amount);
    e.length*=blend(1,.55+.45*band.hold,amount);
    e.level*=1-.4*band.slips*amount;
  });
}
