import { canvasTools, elementName } from "./canvas-tools.mjs";
import { generatorUI } from "./generator-ui.mjs";
import { initSettings, selectSettings, bind, reflect } from "./settings.mjs";
import { arrange, frame } from "./layout.mjs";
import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
import { defaultWeave } from "./weave.mjs";
import { lettering } from "./lettering.mjs";
import { patternSeed, layer, limits, modes, motifs, palettes, levels } from "./pattern.mjs";
import { showCraft, projectFields } from "./craft.mjs";
import { dimensions, knitting } from "./knitting.mjs";
import { maxLayers } from "./recipe.mjs";
import { library } from "./library.mjs";

export const $ = id => document.getElementById(id);
const icons = {
  copy:"M8 8h12v12H8zM4 16V4h12",
  hand:"M7 12V6a1.5 1.5 0 013 0v5-7a1.5 1.5 0 013 0v7-6a1.5 1.5 0 013 0v7-4a1.5 1.5 0 013 0v8a6 6 0 01-6 6h-1c-3 0-5-3-9-9q0-3 4 0z",
  print:"M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1",
  link:"M10 14l4-4M7 11l-2 2a4 4 0 005 6l3-3M11 8l3-3a4 4 0 016 5l-3 3",
  download:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  cross:"M4 4l16 16M20 4 4 20M3 4a1 1 0 112 0 1 1 0 01-2 0M19 4a1 1 0 112 0 1 1 0 01-2 0M3 20a1 1 0 112 0 1 1 0 01-2 0M19 20a1 1 0 112 0 1 1 0 01-2 0",
  grid:"M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18",
  plus:"M5 12h14M12 5v14",minus:"M5 12h14",close:"M6 6l12 12M18 6 6 18",
  books:"M3 4v16M7 4v16M11 4v16M15 5l5 14",
  shuffle:"M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3",
  reverse:"M3 8h17l-4-4M21 16H4l4 4",
  size:"M3 3h18v18H3zM8 3v5m4-5v3m4-3v5M3 12h3M3 16h5",
  spool:"M5 3h14v3H5zM5 18h14v3H5zM7 6v12m10-12v12M7 12l10-4M7 16l10-4m0 4c4 0 5 3 5 5",
  clock:"M3 12a9 9 0 1118 0 9 9 0 01-18 0M12 7v5l4 2"
};

function options(id,values) {
  for (const v of values) $(id).add(new Option(v,v));
}

export function controls(d,update,hit,preview) {
  let index=d.layers.length-1;
  function render(event,added=false) {
    update(event,index);
    const {cols,rows}=dimensions(d);
    let box;
    try { box=arrange(d,cols,rows)[index]; }
    catch { /* The editor already displays the layout error. */ }
    reflect(d,d.layers[index],box);
    const current=$("layers").children[index];
    const l=d.layers[index];
    if(current) current.textContent=(index+1)+" · "+elementName(l);
    updateGenerator();
    tools(index,box,added);
  }
  initSettings();
  const layout=()=>bind(d.layout,["template","arrangement:type","ratio","gap","columns","ground"],render);
  layout();
  document.querySelectorAll("[data-icon]").forEach(el => el.insertAdjacentHTML("afterbegin",
    `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[el.dataset.icon]}"/></svg>`));
  options("motif",Object.keys(motifs));
  options("mode",modes);
  options("palette",[...Object.keys(palettes),"Custom"]);
  $("palette").lastElementChild.disabled = true;
  options("level",levels);
  showCraft(d);
  $("craft").oninput=()=>{
    const knit=$("craft").value==="Knitting";
    d.stitch=knit?"Stockinette":"Cross";
    d.locks=d.locks?.filter(k=>!["gaugeX","gaugeY","density","work","yarn"].includes(k));
    showCraft(d);
    render();
  };
  function growth() {bind(d,["grow","minChange","maxIsolated","twoYarn"],render);}
  growth();
  for (const [k,name] of Object.entries({opacity:"Opacity",scale:"Scale",turn:"Rotation",x:"Horizontal",y:"Vertical"})) {
    $("sliders").insertAdjacentHTML("beforeend",`<label>${name} <span id="${k}Value"></span><input type="range" id="${k}"></label>`);
  }
  for (const [k,[min,max]] of Object.entries(limits)) Object.assign($(k),{min,max,required:true});
  for (const k of projectFields) {
    $(k).value = d[k];
    $(k).oninput = render;
  }

  function select(i) {
    index = i;
    const l = d.layers[i];
    $("activeLayer").textContent="Layer "+(i+1)+" of "+d.layers.length;
    selectSettings(l,render);
    swatches();
    $("layers").replaceChildren(...d.layers.map((item,k) => {
      const btn = document.createElement("button");
      btn.textContent = (k+1)+" · "+elementName(item);
      btn.setAttribute("aria-pressed",k === i);
      btn.onclick = () => { select(k); render(); };
      return btn;
    }));
    $("layers").hidden = $("remove").disabled = d.layers.length === 1;
    $("lower").disabled = $("blending").hidden = $("opacity").parentElement.hidden = i === 0;
    $("raise").disabled = i === d.layers.length-1;
    $("add").disabled = $("generateLayers").disabled = d.layers.length >= maxLayers;
    const available=maxLayers-d.layers.length;
    for(const option of $("copies").options) option.disabled=+option.value>available;
    $("copies").value=Math.min(available||1,+$("copies").value);
    $("copies").disabled=!available;
    for (const k of ["name","mode","opacity","turn","scale","x","y"]) {
      const el = $(k==="name" ? "motif" : k);
      el.value = l[k];
      const badge = $(k+"Value");
      const update = () => { if (badge) badge.textContent = l[k] + (k==="turn"?"°":"%"); };
      update();
      el.oninput = event => {
        l[k] = badge ? Number(el.value) : el.value;
        update();
        if (k==="name") {l.detail=100;select(i);}
        render(event);
      };
    }
  }
  $("add").onclick = () => {
    d.layers.push({...layer("Diamonds"),...frame(),colors:[...d.layers[index].colors],
      caption:lettering(),weave:defaultWeave(),opacity:45,mode:"Multiply"});
    select(d.layers.length-1); render();
  };
  $("generateLayers").onclick = () => {
    const random=seededRandom(patternSeed(d.seed)^d.layers.length);
    const pick=list=>list[Math.floor(random()*list.length)];
    const count=Math.min(maxLayers-d.layers.length,+$("copies").value);
    for(let i=0;i<count;i++) d.layers.push({
      ...layer(pick(Object.keys(motifs))),...frame(),colors:knitting(d)&&d.twoYarn?[...d.layers[0].colors]:[...pick(Object.values(palettes))],
      caption:lettering(),weave:defaultWeave(),turn:Math.floor(random()*4)*90,
      opacity:d.layout.type==="Stack"?45:100
    });
    select(d.layers.length-1); render();
  };
  $("remove").onclick = () => { d.layers.splice(index,1); select(Math.max(0,index-1)); render(); };
  function move(to) {
    d.layers.splice(to,0,d.layers.splice(index,1)[0]); select(to); render();
  }
  $("raise").onclick = () => move(index+1);
  $("lower").onclick = () => move(index-1);
  $("random").onclick = () => {
    $("seed").value = crypto.getRandomValues(new Uint32Array(1))[0]; render();
  };
  function insert(item) {
    if(d.layers.length>=maxLayers) return;
    d.layers.push(item);
    select(d.layers.length-1);
    render(undefined,true);
  }
  const tools=canvasTools(d,hit,i=>{select(i);render();},insert,preview);
  library(d,()=>d.layers[index],()=>{select(index);render();},insert);
  function paletteName() {
    $("palette").value = Object.keys(palettes).find(k => palettes[k].join()===d.layers[index].colors.join()) || "Custom";
  }
  function swatches() {
    const l=d.layers[index];
    if(l.locks) l.locks=l.locks.filter(k=>!/^colors\.\d+$/.test(k)||Number(k.slice(7))<l.colors.length);
    paletteName();
    $("colorCount").textContent = d.layers[index].colors.length+" colors";
    $("more").disabled = d.layers[index].colors.length >= 12;
    $("less").disabled = d.layers[index].colors.length <= 2;
    $("swatches").replaceChildren(...d.layers[index].colors.map((c,i) => {
      const el = Object.assign(document.createElement("input"),{type:"color", value:c});
      el.setAttribute("aria-label","Color "+String.fromCharCode(65+i));
      el.oninput = event => { d.layers[index].colors[i] = el.value; paletteName(); render(event); };
      return el;
    }));
  }
  $("palette").onchange = () => { d.layers[index].colors = [...palettes[$("palette").value]]; swatches(); render(); };
  $("reverse").onclick = () => { d.layers[index].colors.reverse(); swatches(); render(); };
  $("more").onclick = () => { d.layers[index].colors.push(Object.values(palettes).flat().find(c => !d.layers[index].colors.includes(c))); swatches(); render(); };
  $("less").onclick = () => { d.layers[index].colors.pop(); swatches(); render(); };
  const updateGenerator=generatorUI(d,()=>index,render,(active=index)=>{
    layout();
    growth();
    showCraft(d);
    select(active);
    render();
  },swatches);
  select(index); render();
}
