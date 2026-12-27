import { boardFor, sumPresets } from "../boards.mjs";
import { counts, lockAll } from "../generation.mjs";
import { contrast } from "../contrast.mjs";
import { repeats } from "../geometry.mjs";
import { defaults as newKnit, blend, prepare, palettes, embroidery as defaults, generate, layer, modes, motifs } from "../pattern.mjs";
import { nextWord } from "../weave.mjs";
import { tiles } from "../tiles.mjs";
import { estimate, stitches } from "../estimate.mjs";

for (const mode of modes) for (const a of [0,1,77,500,999,1000])
  for (const b of [0,200,499,500,1000]) for (const p of [0,1,39,100])
    console.log(["blend",mode,a,b,p,blend(a,b,mode,p)].join("\t"));

for (const [i,name] of Object.keys(motifs).entries()) {
  for (const [j,stitch] of Object.keys(stitches).entries()) {
    const d = {...defaults(),seed:"seed"+j,width:8+i,height:6+j,stitch,density:3+j,
      strands:1+j,reserve:i*4,pace:120+i*15,layers:[layer(name)]};
    if (i) d.layers.push({...layer("Tie-dye rings"),mode:modes[i%modes.length],opacity:35});
    const grid = generate(d);
    const plan = estimate(d,grid);
    console.log(["chart",name,d.seed,d.width,d.height,d.density,d.strands,d.reserve,d.pace,stitch,
      grid.cells.join(","),plan.threads.map(t => t.count).join(","),
      plan.threads.map(t => t.metres).join(","),plan.metres,plan.minutes].join("\t"));
  }
}

for (let balls=2;balls<=7;balls++) for (let period=2;period<=5;period++) {
  const d = defaults();
  const word = nextWord(d.seed,balls,period,"");
  d.weave = {...d.weave, word, maze:"Solved", rhythm:["Digits","Throws","Holding topology"][balls%3]};
  d.width += period;
  const grid = generate(d);
  const counts = estimate(d,grid).threads.map(t=>t.count);
  const regions = tiles(grid,30).map(t=>[t.x,t.y,t.w,t.h].join(","));
  console.log(["weave",balls,period,word,grid.cols,grid.rows,grid.cells.join(","),counts.join(","),...regions].join("\t"));
}

for(const seed of [0,77,2026]) {
  for(const [width,height,sum] of [...sumPresets,[6,5,18],[6,4,24],[9,9,45]]) {
    const rows=boardFor({width,height,sum,rhythm:"Sum grid"},seed);
    console.log(["board",width,height,sum,...rows.map(row=>row.join(""))].join("\t"));
  }
}

for(let size=2;size<=12;size++) for(let pinned=0;pinned<=size;pinned++) {
  const d=prepare(defaults());
  const l=d.layers[0],pool=[...new Set(Object.values(palettes).flat())];
  l.colors=pool.slice(0,size);
  lockAll(d,true);
  l.locks=l.locks.filter(k=>!/^colors\.\d+$/.test(k)||Number(k.slice(7))<pinned);
  const {combinations,permutations}=counts(d);
  console.log(["palette",pool.length,size,pinned,combinations,permutations].join("\t"));
}

for(const [i,name] of Object.keys(repeats).entries()) {
  const d=prepare({...newKnit(),width:11+i,height:9+i,gaugeX:18+i,gaugeY:22+i});
  d.layers.push({...d.layers[0],name,mask:true});
  const full=generate(d),hidden=generate(d,1);
  const {changed,edges,isolated,pairs}=contrast(full,hidden);
  const plan=estimate(d,full);
  const pixels=grid=>Array.from(grid.cells,n=>parseInt(grid.colors[n].slice(1),16)).join(",");
  console.log(["knit",d.width,d.height,d.gaugeX,d.gaugeY,d.yarn,d.strands,d.reserve,d.pace,full.cols,full.rows,
    plan.metres,plan.minutes,changed,edges,isolated,pairs,pixels(full),pixels(hidden)].join("\t"));
}

for(const [technique,work] of [["Stranded","Flat"],["Stranded","Round"],["Intarsia","Flat"],["Mosaic","Flat"]]) {
  for(const [i,name] of Object.keys(repeats).entries()) {
    const d=prepare({...newKnit(),technique,work,width:11+i,height:9+i,gaugeX:18+i,gaugeY:22+i,
      stitch:"Garter",basisYarn:"Plain",floatLimit:1+i,strands:2});
    d.layers[0].name=name;
    const g=generate(d),plan=estimate(d,g);
    const catches=g.knit.catches.flatMap((m,r)=>Array.from(m,([k,x])=>x.map(j=>[k,r*g.cols+j].join(":"))).flat());
    console.log(["path",technique,work,d.gaugeX,d.gaugeY,d.height,d.yarn,d.strands,d.reserve,d.floatLimit,
      g.cols,g.rows,g.cells.join(""),g.knit.slips?.join("")??"",g.knit.panels,g.knit.longest,
      g.knit.carried.join(","),plan.threads.map(t=>t.metres).join(","),catches.join(",")].join("\t"));
  }
}
