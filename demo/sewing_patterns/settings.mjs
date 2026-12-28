import { templates } from "./garments.mjs";
import { merges } from "./ink.mjs";
import { primitives } from "./geometry.mjs";
import { maxLayers } from "./recipe.mjs";
import { rhythmHints, roomCount, mazes, rhythms, nextWord, validWord, inkPair } from "./weave.mjs";
import { boardFor, boardTypes, sumPresets, sumError } from "./boards.mjs";
import { faces } from "./numerals.mjs";
import { fonts } from "./lettering.mjs";
import { layouts } from "./layout.mjs";
import { patternSeed } from "./pattern.mjs";

const $=id=>document.getElementById(id);
export function initSettings() {
  for(const [id,values] of Object.entries({
    maze:mazes,rhythm:rhythms,span:[1,2,3,4],balls:[2,3,4,5,6,7],beats:[2,3,4,5],
    template:templates,garment:templates,textMerge:merges,digitMerge:merges,
    face:faces,textFont:Object.keys(fonts),arrangement:layouts,basis:primitives,copies:Array.from({length:maxLayers-1},(_,i)=>i+1)
  })) for(const v of values) $(id).add(new Option(id==="span"?v+"×":v,v));
  $("copies").value=3;
  for(const [cols,rows,n] of sumPresets) $("sumPreset").add(new Option(n+" · "+cols+" × "+rows,n));
  $("sumPreset").add(new Option("Custom","custom"));
}

export function bind(obj,keys,change) {
  for(const item of keys) {
    const [id,key=id]=item.split(":");
    const el=$(id);
    const check=el.type==="checkbox";
    if(check) el.checked=obj[key];
    else el.value=obj[key];
    el.oninput=e=>{
      obj[key]=check ? el.checked : typeof obj[key]==="number" ?
        (el.value===""?NaN:Number(el.value)) : el.value;
      change(e);
    };
  }
}

export function selectSettings(l,change) {
  const w=l.weave;
  bind(l,["basis"],e=>{
    if(l.detail===100) $("detail").value=l.detail=0;
    change(e);
  });
  bind(l,["repeat","detail","coverage","grain","mask"],change);
  $("simple").onclick=()=>{l.detail=0;$("detail").value=0;change();};
  $("full").onclick=()=>{
    for(const [k,v] of Object.entries({detail:100,coverage:55,grain:100,repeat:1})) $(k).value=l[k]=v;
    $("mask").checked=l.mask=false;
    change();
  };
  bind(l,["free","garment","layerWidth:width","layerHeight:height","left","top","inkOnly"],change);
  bind(l.caption,["textMerge:merge","caption:text","textFont:font","textSize:size","bold","italic","filled","fill","outline","stroke","textX:x","textY:y","align"],change);
  bind(w,["digitMerge:merge","maze","rooms","strength","word","span","face","transparent","balls","beats"],change);
  bind(w,["rhythm"],e=>{
    if(!validWord(w.word)) $("word").value=w.word="531";
    if(boardTypes.includes(w.rhythm)) $("span").value=w.span=1;
    change(e);
  });
  const targets=()=>{
    $("boardHeight").value=w.height;
    $("boardWidth").value=w.width;
    $("sum").value=w.sum;
    $("colSum").value=Number.isInteger(w.sum/w.width)?w.height*w.sum/w.width:"";
  };
  targets();
  bind(w,["boardWidth:width","boardHeight:height","sum"],e=>{
    $("colSum").value=Number.isInteger(w.sum/w.width)?w.height*w.sum/w.width:"";
    change(e);
  });
  $("colSum").oninput=e=>{
    const col=e.target.valueAsNumber;
    w.sum=Number.isInteger(col/w.height)?col/w.height*w.width:NaN;
    $("sum").value=Number.isFinite(w.sum)?w.sum:"";
    change(e);
  };
  $("sumPreset").onchange=()=>{
    const preset=sumPresets.find(p=>p[2]===+$("sumPreset").value);
    if(preset) {
      [w.width,w.height,w.sum]=preset;
      targets(); change();
    } else $("sum").focus();
  };
  const inks=["foreground","background","wall","route"];
  for(const id of inks) $(id).oninput=e=>{w[id]=e.target.value;change(e);};
  $("autoInk").onclick=()=>{ for(const k of inks) w[k]=""; change(); };
  $("generateWord").onclick=()=>{
    const word=nextWord($("seed").value,w.balls,w.beats,w.word);
    if(!word) { $("weaveError").textContent="Try another ball or beat count."; return; }
    $("word").value=w.word=word;
    change();
  };
  $("weaving").open=w.maze!=="Off" || w.rhythm!=="Off";
  $("lettering").open=!!l.caption.text;
}

export function reflect(d,l,box) {
  const w=l.weave;
  const board=boardTypes.includes(w.rhythm);
  for(const k of ["detail","coverage","grain"]) $(k+"Value").value=l[k]+"%";
  $("grainLabel").hidden=!["Tie-dye spiral","Tie-dye rings","Marble","Sunburst","Eight-point star"].includes(l.name);
  $("frameSize").textContent=box?box.w+" × "+box.h+" cells":"";
  $("ratioValue").value=d.layout.ratio+"%";
  $("ratioLabel").hidden=["Grid","Stack","Seeded split"].includes(d.layout.type);
  $("columnsLabel").hidden=d.layout.type!=="Grid";
  $("mazeOptions").hidden=w.maze==="Off";
  $("rhythmOptions").hidden=w.rhythm==="Off";
  $("autoInk").hidden=w.maze==="Off" && w.rhythm==="Off";
  $("wordLabel").hidden=$("sequence").hidden=board;
  $("digitSettings").hidden=!board && w.rhythm!=="Digits";
  $("sumSettings").hidden=w.rhythm!=="Sum grid";
  $("sumPreset").value=sumPresets.find(p=>p[0]===w.width && p[1]===w.height && p[2]===w.sum)?.[2]??"custom";
  $("roomCount").value=box?roomCount(w.rooms,box.w,box.h):w.rooms;
  $("amount").value=w.strength+"%";
  $("rhythmHelp").textContent=rhythmHints[w.rhythm]||"";
  const [dark,light]=inkPair(l.colors);
  for(const k of ["foreground","background","wall","route"])
    $(k).value=w[k]||l.colors[k==="foreground"||k==="route"?light:dark];
  const info=$("boardInfo");
  info.replaceChildren();
  if(!board || (w.rhythm==="Sum grid" && sumError(w))) return;
  const rows=boardFor(w,patternSeed(d.seed));
  const sum=line=>line.reduce((a,b)=>a+b,0);
  info.textContent=w.rhythm==="Crossword"?"Intersecting siteswaps":"Row sum "+sum(rows[0])+" · Column sum "+sum(rows.map(r=>r[0]));
  if(w.rhythm==="Sum grid" && new Set(rows.flat()).size===1)
    info.append(" · Uniform repeat. Try a different grid size for more variation.");
  const grid=document.createElement("div");
  grid.style.gridTemplateColumns="repeat("+rows[0].length+",1fr)";
  for(const n of rows.flat()) {
    const el=document.createElement("span");
    el.textContent=n??"";
    grid.append(el);
  }
  info.append(grid);
}
