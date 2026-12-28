import { mix, patternSeed } from "./pattern.mjs";

// Read the finished chart, including mosaic substitutions. Palette indices
// can change when an invisible layer is added, so mix the actual colors.
export function chartSeed(stitch,{cols,rows,colors,cells,knit}) {
  const rgb=colors.map(c=>parseInt(c.slice(1),16));
  const light=rgb.map(c=>3*(c>>16)+6*(c>>8&255)+(c&255));
  const columns=new Uint32Array(cols);
  let hash=patternSeed(stitch+"/"+cols+"/"+rows);
  for(let i=0;i<cells.length;i++) {
    const color=cells[i];
    hash=mix(hash^rgb[color]^(knit?.slips?.[i]?0x1000000:0));
    columns[i%cols]+=light[color];
  }
  // Sample a column twice if a chart is narrower than four stitches.
  const bands=Array.from({length:4},(_,i)=>{
    const from=Math.floor(i*cols/4),to=Math.max(from+1,Math.floor((i+1)*cols/4));
    let total=0;
    for(let x=from;x<to;x++) total+=columns[x];
    return total/((to-from)*rows);
  });
  const min=Math.min(...bands),range=Math.max(...bands)-min;
  const contour=bands.map(b=>Math.round(15*(range?(b-min)/range:b/2550)).toString(16)).join("");
  return "chart-"+contour+"-"+hash.toString(16).padStart(8,"0");
}

// Keep the four scale positions in the seed so a copied seed plays the
// same theme even when the chart is no longer open.
export function chartTheme(seed) {
  const match=/^chart-([0-9a-f]{4})-[0-9a-f]{8}$/.exec(seed);
  return match && Array.from(match[1],digit=>parseInt(digit,16)/16);
}
