import { choices, locked, value, shades } from "./choices.mjs";
import { boardTypes } from "./boards.mjs";
import { dimensions, knitting, stitchCount } from "./knitting.mjs";
import { maxCells } from "./recipe.mjs";
import { arrange } from "./layout.mjs";
import { wordChoices, fitError } from "./weave.mjs";

// A branch is a product of independent choices. Alternatives add, independent groups multiply.
function fields(obj,...paths) {
  return Object.fromEntries(paths.map(k=>[k,choices(obj,k)]));
}

export function projectGroups(d) {
  const size=[];
  if(knitting(d)) {
    for(const gaugeX of choices(d,"gaugeX")) for(const gaugeY of choices(d,"gaugeY")) {
      const width=choices(d,"width").filter(n=>stitchCount(n,gaugeX)<=maxCells);
      const height=choices(d,"height").filter(n=>stitchCount(n,gaugeY)<=maxCells);
      if(width.length && height.length) size.push({width,height,gaugeX:[gaugeX],gaugeY:[gaugeY]});
    }
  } else for(const density of choices(d,"density")) {
    const fit=k=>choices(d,k).filter(n=>n*density<=maxCells);
    const width=fit("width"),height=fit("height");
    if(width.length && height.length) size.push({density:[density],width,height});
  }
  const layout=choices(d,"layout.type").map(type=>{
    const group={"layout.type":[type]};
    if(d.layers.length===1 || type==="Stack") return group;
    if(type!=="Cascade") group["layout.gap"]=choices(d,"layout.gap");
    if(type==="Grid") group["layout.columns"]=choices(d,"layout.columns");
    else if(type!=="Seeded split") group["layout.ratio"]=choices(d,"layout.ratio");
    return group;
  });
  const setup=fields(d,"stitch","strands","reserve","pace","level","layout.ground");
  if(knitting(d)) Object.assign(setup,fields(d,"work","yarn"));
  return [size,layout,[setup]];
}

export function paletteDomain(l) {
  const pins=l.colors.flatMap((c,i)=>locked(l,"colors."+i)?[i]:[]);
  const pool=shades.filter(c=>!pins.some(i=>l.colors[i]===c));
  const lengths=choices(l,"colors.length").filter(n=>n>Math.max(-1,...pins));
  return {pins,pool,lengths};
}

function grids(l) {
  const options=[];
  const match=(k,n)=>!locked(l,k)||value(l,k)===n;
  for(const width of choices(l,"weave.width")) for(const height of choices(l,"weave.height"))
    for(let mean=1;mean<=9;mean++) {
      const sum=mean*width;
      if(match("weave.sum",sum) && match("weave.colSum",mean*height))
        options.push({width,height,sum});
    }
  return options;
}

const sequences=new Map();
function words(l) {
  if(locked(l,"weave.word")) return [{word:l.weave.word}];
  const options=[];
  for(const balls of choices(l,"weave.balls")) for(const beats of choices(l,"weave.beats")) {
    const key=balls+"-"+beats;
    if(!sequences.has(key)) {
      const list=wordChoices("study",balls,beats).map(word=>({word,balls,beats}));
      sequences.set(key,list);
    }
    options.push(...sequences.get(key));
  }
  return options;
}

export function layerGroups(l,index) {
  const main=fields(l,"name","detail","basis","coverage","repeat","grain","mask","scale","turn","x","y","width","height","left","top");
  if(index) Object.assign(main,fields(l,"mode","opacity"));
  const groups=[[main]];
  if(l.caption.text.trim()) {
    groups.push([fields(l,"caption.font","caption.size","caption.bold","caption.italic","caption.align","caption.x","caption.y")]);
    const paint=[];
    for(const filled of choices(l,"caption.filled")) for(const stroke of choices(l,"caption.stroke")) {
      if(!filled&&!stroke) continue;
      const group={"caption.filled":[filled],"caption.stroke":[stroke]};
      if(filled) Object.assign(group,fields(l,"caption.fill"));
      if(stroke) Object.assign(group,fields(l,"caption.outline"));
      paint.push(group);
    }
    groups.push(paint);
  }
  const mazes=choices(l,"weave.maze").map(maze=>{
    const g={"weave.maze":[maze]};
    if(maze!=="Off") {
      Object.assign(g,fields(l,"weave.rooms","weave.strength"));
      if(maze!=="Route") Object.assign(g,fields(l,"weave.wall"));
      if(maze!=="Walls") Object.assign(g,fields(l,"weave.route"));
    }
    return g;
  });
  const rhythms=[];
  for(const rhythm of choices(l,"weave.rhythm")) {
    const g={"weave.rhythm":[rhythm]};
    if(rhythm!=="Off") {
      Object.assign(g,fields(l,"weave.span","weave.foreground","weave.background"));
      if(boardTypes.includes(rhythm)||rhythm==="Digits") Object.assign(g,fields(l,"weave.face","weave.transparent"));
      if(rhythm==="Sum grid") g.grid=grids(l);
      if(!boardTypes.includes(rhythm)) g.sequence=words(l);
    }
    if(Object.values(g).every(a=>a.length)) rhythms.push(g);
  }
  const overlays=[];
  for(const maze of mazes) for(const rhythm of rhythms) {
    const marked=maze["weave.maze"][0]!=="Off" || rhythm["weave.rhythm"][0]!=="Off" || l.caption.text.trim();
    const inkOnly=marked||locked(l,"inkOnly")?choices(l,"inkOnly"):[false];
    overlays.push({...maze,...rhythm,inkOnly});
  }
  return {groups,overlays};
}

// When the fabric and layout determine the pane, rule out oversized repeats.
// A free frame may expand to the full extent of that pane.
export function fixedPanes(d) {
  if(!["width","height",...(knitting(d)?["gaugeX","gaugeY"]:["density"])].every(k=>locked(d,k))) return;
  if(d.layers.length>1) {
    if(!locked(d,"layout.type")) return;
    const branch=projectGroups(d)[1][0];
    if(Object.values(branch).some(options=>options.length>1)) return;
  }
  const layers=d.layers.map(l=>({...l,width:Math.max(...choices(l,"width")),height:Math.max(...choices(l,"height"))}));
  const {cols,rows}=dimensions(d);
  return arrange({...d,layers},cols,rows);
}

export function fittingGroups(overlays,box) {
  if(!box) return overlays;
  const fits=[],filtered=new Map();
  for(const branch of overlays) {
    const maze=branch["weave.maze"][0],rhythm=branch["weave.rhythm"][0];
    if(maze!=="Off" && Math.min(box.w,box.h)<5) continue;
    if(!branch["weave.face"]) { fits.push(branch); continue; }
    for(const face of branch["weave.face"]) for(const span of branch["weave.span"]) {
      const w={maze,rhythm,span,face,rooms:2};
      const group={...branch,"weave.face":[face],"weave.span":[span]};
      const key=branch.grid?"grid":branch.sequence?"sequence":null;
      if(key) {
        // The same numeral choices recur under every maze treatment.
        const id=[rhythm,face,span].join("/");
        if(!filtered.has(id)) filtered.set(id,branch[key].filter(v=>!fitError({...w,...v},box.w,box.h)));
        group[key]=filtered.get(id);
        if(!group[key].length) continue;
      } else if(fitError(w,box.w,box.h)) continue;
      fits.push(group);
    }
  }
  return fits;
}
