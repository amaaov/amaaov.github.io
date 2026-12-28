import { merges } from "./ink.mjs";
import { templates } from "./garments.mjs";
import { defaultLayout, frame, arrange } from "./layout.mjs";
import { lettering, fonts } from "./lettering.mjs";
import { defaultWeave, validWeave, fitError } from "./weave.mjs";

import { dimensions, gauge, knitting } from "./knitting.mjs";
import { shape, primitives } from "./geometry.mjs";
export const maxCells=400,maxLayers=7;
export const isColor=c=>typeof c==="string" && /^#[\da-f]{6}$/.test(c);
export const paletteOK=colors=>Array.isArray(colors) && colors.length>=2 && colors.length<=12 &&
  new Set(colors).size===colors.length && colors.every(isColor);
const between=(n,min,max)=>Number.isInteger(n) && n>=min && n<=max;

// Old links stored one palette and a single weave applied after all blends.
export function prepare(d) {
  for(const [k,v] of Object.entries(gauge)) d[k]??=v;
  d.grow??=false;
  d.twoYarn??=true;
  d.minChange??=2;
  d.maxIsolated??=12;
  d.layout ??= defaultLayout();
  if(d.layout.template===undefined) d.layout.template="Rectangle";
  d.layers=d.layers.map((l,i)=>({
    ...frame(),...shape,colors:[...d.colors],...l,
    weave:{...defaultWeave(),...(l.weave ?? (i===d.layers.length-1?d.weave:{}))},
    caption:{...lettering(),...l.caption}
  }));
  return d;
}

function validText(t) {
  return typeof t.text==="string" && t.text.length<=240 && typeof t.font==="string" &&
    merges.includes(t.merge) && Object.hasOwn(fonts,t.font) && ["left","center","right"].includes(t.align) &&
    [t.bold,t.italic,t.filled].every(v=>typeof v==="boolean") && isColor(t.fill) && isColor(t.outline) &&
    between(t.size,4,96) && between(t.stroke,0,8) && between(t.x,0,100) && between(t.y,0,100);
}

function validLock(obj,path) {
  if(typeof path!=="string") return false;
  if(path==="weave.colSum") return !!obj.weave && !obj.layers;
  const [key,field,extra]=path.split(".");
  if(extra!==undefined || !Object.hasOwn(obj,key) || key==="locks") return false;
  if(field===undefined) return ["string","number","boolean"].includes(typeof obj[key]);
  return ["layout","colors","weave","caption","layers"].includes(key) && Object.hasOwn(obj[key],field);
}

export function checkedFrames(d) {
  if(!d.layers.length || d.layers.length>maxLayers) throw Error("Use one to seven layers.");
  if(!between(d.minChange,0,100)||!between(d.maxIsolated,0,100)) throw Error("Use layer thresholds from 0 to 100%.");
  if(typeof d.twoYarn!=="boolean" || typeof d.grow!=="boolean") throw Error("Choose whether generation can add layers.");
  if(knitting(d) && (!between(d.gaugeX,5,60)||!between(d.gaugeY,5,80)||!between(d.yarn,10,2000)||
    !["Flat","Round"].includes(d.work))) throw Error("Check the stitch gauge, row gauge and yarn sample.");
  if(!["Crisp","Bloom"].includes(d.finish) || !["Stranded","Intarsia","Mosaic"].includes(d.technique) ||
    !["Plain","Inclusive"].includes(d.basisYarn) || !["None","A","B"].includes(d.dominant) ||
    !between(d.floatLimit,1,40) || !between(d.diameter*10,1,100) || typeof d.diameter!=="number")
    throw Error("Choose a yarn width of 0.1–10 mm and a float limit of 1–40 stitches.");
  if(knitting(d) && d.technique!=="Stranded" && d.work!=="Flat") throw Error("Choose Flat for this technique.");
  if(knitting(d) && d.technique==="Mosaic" && d.stitch!=="Garter") throw Error("Choose Garter for mosaic.");
  const {cols,rows}=dimensions(d);
  if(Math.max(cols,rows)>maxCells)
    throw Error("Keep each side within "+maxCells+" cells. Reduce the size or density.");
  for(const obj of [d,...d.layers]) {
    if(obj.locks!==undefined && (!Array.isArray(obj.locks) || obj.locks.length>80 ||
       new Set(obj.locks).size!==obj.locks.length || obj.locks.some(k=>!validLock(obj,k))))
      throw Error("Invalid generation locks.");
  }
  if(!templates.includes(d.layout.template)) throw Error("Choose a canvas template.");
  if(!isColor(d.layout.ground)) throw Error("Pick a background color.");
  const boxes=arrange(d,cols,rows);
  for(const [i,l] of d.layers.entries()) {
    const fail=msg=>{throw Error("Layer "+(i+1)+" · "+msg);};
    if(l.colorStep!==undefined && !between(l.colorStep,0,999999)) fail("Invalid palette variation.");
    if(!primitives.includes(l.basis)||!between(l.repeat,1,12)||!between(l.detail,0,100)||
       !between(l.coverage,1,100)||!between(l.grain,0,100)||typeof l.mask!=="boolean") fail("Check shape settings.");
    if(!paletteOK(l.colors)) fail("Choose distinct colors for this layer.");
    if(!templates.includes(l.garment) || typeof l.free!=="boolean") fail("Check the element template.");
    if(![l.width,l.height,l.left,l.top].every((v,i)=>Number.isFinite(v) && v>=(i<2?1:0) && v<=100) ||
       typeof l.inkOnly!=="boolean") fail("Check the layer frame.");
    if(!validText(l.caption) || (l.caption.text && !l.caption.filled && !l.caption.stroke)) fail("Choose text fill or outline.");
    if(!validWeave(l.weave)) fail("Check the maze or siteswap settings.");
    const error=fitError(l.weave,boxes[i].w,boxes[i].h);
    if(error) fail(error);
  }
  return boxes;
}
