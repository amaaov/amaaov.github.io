import { gauge, knitting } from "./knitting.mjs";
import { shape, margin, repeats } from "./geometry.mjs";
import { prepare, checkedFrames, paletteOK, maxLayers } from "./recipe.mjs";
import { compose } from "./compose.mjs";
export { prepare };
import { defaultWeave, validWeave } from "./weave.mjs";
import { stitches } from "./estimate.mjs";

export const palettes = {
  "Solar bloom": ["#202955","#3151a3","#14a5aa","#96d8cb","#fff0cc","#ffbb35","#fa693d","#d9325c","#78255e"],
  "Indigo wash": ["#112544","#234884","#5285aa","#b7cfda","#fff8e6","#82adca","#32618b"],
  "Desert rose": ["#51213f","#ad3454","#ec6661","#ffc285","#fff1d2","#b86952"],
  "Forest floor": ["#133a35","#397b66","#93ae75","#fde29d","#e58943","#8f3e30"],
  "Black & flax": ["#212122","#f5e8ca"]
};
export const modes = ["Normal", "Multiply", "Screen", "Difference", "Lighten", "Darken", "Add", "Stencil"];
export const layer = name => ({ ...shape, name, mode: "Normal", opacity: 100, scale: 100, turn: 0, x: 0, y: 0 });
export const embroidery = () => ({
  seed: "27491", weave: defaultWeave(), layers: [layer("Tie-dye spiral")], colors: [...palettes["Solar bloom"]],
  width: 24, height: 20, density: 5, stitch: "Cross", strands: 2, reserve: 20, pace: 360, level: "Beginner"
});
export const defaults = () => ({
  ...embroidery(),...gauge,stitch:"Stockinette",strands:1,pace:600,grow:true,
  layers:[layer("Snow stars")],colors:["#173650","#f8eaca"]
});
export const limits = {
  diameter:[.1,10],floatLimit:[1,40],gaugeX:[5,60],gaugeY:[5,80],yarn:[10,2000],
  width: [2,200], height: [2,200], density: [2,8], strands: [1,6], reserve: [0,100], pace: [1,3600],
  opacity: [0,100], scale: [20,300], turn: [0,360], x: [-100,100], y: [-100,100]
};
export const levels = ["Beginner","Intermediate","Experienced"];

export function encode(design) {
  return "#v1:" + encodeURIComponent(JSON.stringify(design));
}

export class LayerLimitError extends RangeError {}

export function decode(hash) {
  if (!hash.startsWith("#v1:")) throw Error("Unknown chart version");
  const d = JSON.parse(decodeURIComponent(hash.slice(4)));
  if(Array.isArray(d.layers) && d.layers.length>maxLayers) throw new LayerLimitError("This design exceeds seven layers.");
  if (!Object.hasOwn(d,"weave")) d.weave = defaultWeave();
  if (!validWeave(d.weave)) throw Error("Invalid maze or rhythm");
  const valid = (obj, keys) => keys.every(k => Number.isInteger(obj[k]) &&
    obj[k] >= limits[k][0] && obj[k] <= limits[k][1]);
  if (d.drawn!==undefined && d.drawn!==true) throw Error("Invalid draw state");
  if (typeof d.seed !== "string" || !d.seed.trim() || d.seed.length > 64 || /[\r\n]/.test(d.seed) ||
    !valid(d, ["width","height","density","strands","reserve","pace"]) ||
    !levels.includes(d.level) || (!knitting(d) && !Object.hasOwn(stitches,d.stitch)) || typeof d.stitch !== "string" ||
    !paletteOK(d.colors) ||
    !Array.isArray(d.layers) || !d.layers.length ||
    !d.layers.every(l => typeof l.name === "string" && Object.hasOwn(motifs,l.name) &&
      modes.includes(l.mode) && valid(l,["opacity","scale","turn","x","y"]))) throw Error("Invalid settings");
  checkedFrames(prepare(d.layout?d:structuredClone(d)));
  return d;
}

const wrap = v => v - Math.floor(v);
const wave = v => Math.abs(2 * wrap(v) - 1);
const block = (x,y) => Math.max(wave(x),wave(y));
export const classic = {
  "Tie-dye spiral": (x,y,r,a,n) => wrap(a * 2 + r * 1.65 + n),
  "Tie-dye rings": (x,y,r,a,n) => wave(r * 2.4 + n),
  "Sunburst": (x,y,r,a,n) => wave(a * 12 + n + r * .18),
  "Marble": (x,y,r,a,n) => wave(2*y + .32*Math.sin(7*x + r) + n),
  "Checks": (x,y) => (Math.floor(x*5) + Math.floor(y*5)) & 1,
  "Diamonds": (x,y) => wave(wave(x * 2) + wave(y * 2)),
  "Chevrons": (x,y) => wave(4*y + wave(2*x)),
  "Log cabin": (x,y) => (.5 * Math.floor(block(x*2,y*2)*4)/4 +
    .5 * Number(wrap(x*2) + wrap(y*2) > 1)),
  "Eight-point star": (x,y,r,a) => wave(r * (2.1 + .52 * wave(8*a))),
  "Basket weave": (x,y) => classic.Checks(x,y) ? .55 + .45*wave(x*15) : .45*wave(y*15)
};

export const motifs={...classic,...repeats};

export function blend(a,b,mode,opacity) {
  let target = b;
  switch (mode) {
    case "Multiply": target = Math.floor(a*b/1000); break;
    case "Screen": target = 1000 - Math.floor((1000-a)*(1000-b)/1000); break;
    case "Difference": target = Math.abs(a-b); break;
    case "Lighten": target = Math.max(a,b); break;
    case "Darken": target = Math.min(a,b); break;
    case "Add": target = Math.min(1000,a+b); break;
    case "Stencil": target = b >= 500 ? a : 0; break;
  }
  return Math.floor((a*(100-opacity) + target*opacity)/100);
}

// Stateless 32-bit mixing keeps a layer independent of evaluation order.
export function mix(v) {
  v = Math.imul(v ^ (v >>> 16), 0x7feb352d);
  v = Math.imul(v ^ (v >>> 15), 0x846ca68b);
  return (v ^ (v >>> 16)) >>> 0;
}

function sampler(l,seed,cols,rows,aspect) {
  const size = 200 / (l.scale * Math.min(cols,rows*aspect));
  const phase = mix(seed) / 2**32;
  const angle = l.turn * Math.PI/180;
  const c = Math.cos(angle), s = Math.sin(angle);
  const fn = classic[l.name];
  const tile=repeats[l.name];
  const repeat = ["Checks","Diamonds","Chevrons","Log cabin","Basket weave"].includes(l.name);
  const shift=mix(seed+1)/2**32;
  const dx=repeat?phase:0,dy=repeat?shift:0;
  const local=t=>l.repeat===1?t:2*wrap(t/2+(l.repeat%2)/2)-1;
  const strength=l.detail?(100-l.detail)*2/l.detail:0;
  return (i,j) => {
    const u = (i+.5-cols*(.5+l.x/100))*size;
    const v = (j+.5-rows*(.5+l.y/100))*size*aspect;
    // Snap rotated coordinates so quarter turns land on exact repeat boundaries.
    const rawX=(u*c-v*s)*l.repeat, rawY=(u*s+v*c)*l.repeat;
    const base=l.detail===100?0:margin(l.basis,local(rawX),local(rawY),l.coverage/100);
    if(l.detail===0) return base>=0?1000:0;
    const combine=v=>Math.floor(1000*Math.max(0,Math.min(1,v+base*strength)));
    if(tile) return combine(tile(rawX*2+phase,rawY*2+shift,l.coverage/100));
    const x = Math.round((rawX+dx)*1e9)/1e9;
    const y = Math.round((rawY+dy)*1e9)/1e9;
    const a = Math.atan2(y,x)/(2*Math.PI) + phase;
    const r = Math.hypot(x,y);
    const grain = mix(seed ^ (j*65536+i))/2**32 - .5;
    const n = .052*Math.sin(2*Math.PI*19*a+3*r) + .038*Math.sin(2*Math.PI*41*a-r) + .13*grain;
    return combine(fn(x,y,r,a,n*(l.grain/100)));
  };
}

export function patternSeed(text) {
  let seed = 0;
  for (const char of text) seed = mix(seed ^ char.codePointAt(0));
  return seed;
}

export function generate(d,omit=-1,hit) {
  const seed=patternSeed(d.seed);
  return compose(d.layout ? d : prepare(structuredClone(d)),seed,sampler,blend,omit,hit);
}
