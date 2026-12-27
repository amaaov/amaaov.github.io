import { palettes, modes, motifs, levels } from "./pattern.mjs";
import { textures, knitting } from "./knitting.mjs";
import { primitives } from "./geometry.mjs";
import { stitches } from "./estimate.mjs";
import { layouts } from "./layout.mjs";
import { fonts } from "./lettering.mjs";
import { faces } from "./numerals.mjs";
import { mazes, rhythms } from "./weave.mjs";

// Project examples, in cm and front stitches/hour. Each group can be applied independently.
const examples=[
  ["Mini motif",3,3,6,"Cross",1,30,120],
  ["Bookmark",5,15,6,"Cross",2,25,180],
  ["Coaster",10,10,5,"Upright cross",2,20,240],
  ["Sampler",24,20,5,"Cross",2,20,360],
  ["Cushion",40,40,4,"Half cross",3,20,300],
  ["Wall hanging",60,90,4,"Straight",3,25,320],
  ["Throw",120,160,2,"Half cross",4,25,400],
  ["Bedspread",150,200,2,"Cross",6,30,360]
];
export const presets={fabric:{},thread:{}};
for(const [name,width,height,density,stitch,strands,reserve,pace] of examples) {
  presets.fabric[name]={width,height,density,stitch};
  presets.thread[name]={strands,reserve,pace};
}

export const knitPresets={fabric:{},thread:{}};
for(const [i,[name,width,height]] of examples.entries()) {
  const [gaugeX,gaugeY,yarn]=i<3?[24,32,115]:i<6?[20,28,140]:[14,19,195];
  knitPresets.fabric[name]={width,height,gaugeX,gaugeY,stitch:textures[[2,1,2,0,3,0,1,0][i]]};
  knitPresets.thread[name]={strands:1,reserve:i<3?20:15,pace:360+60*i,yarn};
}

const range=(min,max)=>Array.from({length:max-min+1},(_,i)=>min+i);
export const shades=[...new Set(Object.values(palettes).flat())];
const toggle=[false,true], position=[0,25,50,75,100], shift=[-25,-10,0,10,25];
const lengths=[...new Set(examples.flatMap(row=>row.slice(1,3)))];
const extent=[60,75,85,95,100];
export const project={
  "layers.length":["Layer count"],gaugeX:["Stitches / 10 cm",[14,18,20,22,24,28]],
  gaugeY:["Rows / 10 cm",[19,24,28,30,32,36]],work:["Work",["Flat","Round"]],
  yarn:["cm / 100 sts",[100,115,140,165,195]],
  width:["Width (cm)",lengths],height:["Height (cm)",lengths],density:["Cells/cm",range(2,8)],
  stitch:["Stitch",Object.keys(stitches)],strands:["Strands",range(1,6)],
  reserve:["Extra %",[10,15,20,25,30]],pace:["Stitches/h",[120,180,240,300,320,360,400,480,600]],
  level:["Experience",levels],"layout.ground":["Ground",shades],
  "layout.type":["Layout",layouts],"layout.gap":["Gap",range(0,4)],
  "layout.ratio":["Main %",[35,45,50,55,60,65]],"layout.columns":["Columns",range(1,8)]
};
export const layerFields={
  basis:["Base shape",primitives],detail:["Detail %",[0,50,80,100]],coverage:["Fill %",[35,55,75]],
  grain:["Grain %",[0,25,60,100]],repeat:["Repeat",[1,2,3]],mask:["Cut out",toggle],
  name:["Motif",Object.keys(motifs)],mode:["Blend",modes],opacity:["Opacity %",[25,40,55,70,85,100]],
  scale:["Scale %",[50,75,100,125,150,200]],turn:["Angle",range(0,23).map(n=>n*15)],
  x:["Horizontal",shift],y:["Vertical",shift],width:["Width %",extent],height:["Height %",extent],
  left:["Left %",position],top:["Top %",position],inkOnly:["Ink only",toggle],
  "colors.length":["Colors",range(2,12)]
};
export const textFields={
  "caption.font":["Font",Object.keys(fonts)],"caption.size":["Text size",[6,9,12,16,18,24,32]],
  "caption.bold":["Bold",toggle],"caption.italic":["Italic",toggle],"caption.align":["Align",["left","center","right"]],
  "caption.x":["Text X",[25,50,75]],"caption.y":["Text Y",[25,50,75]],
  "caption.filled":["Filled",toggle],"caption.stroke":["Stroke",range(0,3)],
  "caption.fill":["Fill color",shades],"caption.outline":["Outline",shades]
};
export const weaveFields={
  "weave.maze":["Maze",mazes],"weave.rooms":["Rooms",range(2,16)],"weave.strength":["Strength",[25,50,75,100]],
  "weave.wall":["Walls",shades],"weave.route":["Route",shades],"weave.rhythm":["Siteswap",rhythms],
  "weave.face":["Digits",faces],"weave.transparent":["See through",toggle],
  "weave.foreground":["Light ink",shades],"weave.background":["Dark ink",shades],
  "weave.span":["Repeat scale",range(1,4)],"weave.balls":["Balls",range(2,7)],"weave.beats":["Beats",range(2,5)],
  "weave.word":["Sequence"],"weave.width":["Grid width",range(2,9)],"weave.height":["Grid height",range(2,9)],
  "weave.sum":["Row sum"],"weave.colSum":["Column sum"]
};
const layerOptions={...layerFields,...weaveFields,...textFields};
const fields=obj=>obj.layers?project:layerOptions;
export function keys(l) {
  return [...Object.keys(layerFields),...l.colors.map((_,i)=>"colors."+i),
    ...Object.keys(weaveFields),...Object.keys(textFields)];
}
export const locked=(obj,k)=>obj.locks?.includes(k);
export function value(obj,k) {
  if(k==="weave.colSum") return obj.weave.sum*obj.weave.height/obj.weave.width;
  return k.split(".").reduce((o,part)=>o[part],obj);
}
export function choices(obj,k) {
  if(knitting(obj) && k==="work" && obj.technique!=="Stranded") return ["Flat"];
  if(knitting(obj) && k==="stitch" && obj.technique==="Mosaic") return ["Garter"];
  if(locked(obj,k)) return [value(obj,k)];
  if(knitting(obj) && k==="stitch") return textures;
  return fields(obj)[k][1];
}
export function nameOf(obj,k) {
  return fields(obj)[k]?.[0]??"Color "+String.fromCharCode(65+Number(k.slice(7)));
}
export function projectKeys(d) {
  const omit=knitting(d)?["density"]:["gaugeX","gaugeY","work","yarn"];
  return Object.keys(project).filter(k=>!omit.includes(k));
}
export function lockAll(d,on) {
  d.locks=on?projectKeys(d):[];
  for(const l of d.layers) l.locks=on?keys(l):[];
}
