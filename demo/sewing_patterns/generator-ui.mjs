import { localHistory } from "./history.mjs";
import { nextDraw, recolor, counts, lockAll, presets } from "./generation.mjs";
import { knitting } from "./knitting.mjs";
import { maxLayers } from "./recipe.mjs";
import { projectKeys, knitPresets, keys, locked, value, nameOf } from "./choices.mjs";
import { inkPair } from "./weave.mjs";

const $=id=>document.getElementById(id);
function compact(n) {
  const s=n.toString();
  if(s.length<9) return n.toLocaleString("en-US");
  const leading=Number(s.slice(0,3))+Number(/[1-9]/.test(s.slice(3)));
  const digits=String(leading);
  return digits[0]+"."+digits.slice(1,3)+" × 10"+String(s.length-1+Number(leading===1000))
    .replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
}
function pin(obj,k,on) {
  const locks=new Set(obj.locks);
  if(on) locks.add(k);
  else locks.delete(k);
  obj.locks=[...locks];
}

function preset(d,type,refresh) {
  const select=$(type+"Preset");
  let list;
  function populate() {
    const next=(knitting(d)?knitPresets:presets)[type];
    if(list===next) return;
    list=next;
    select.length=1;
    for(const [name,p] of Object.entries(list)) {
      const hint=p.width?p.width+" × "+p.height+" cm":p.strands+" str · "+p.pace+"/h";
      select.add(new Option(name+" · "+hint,name));
    }
  }
  select.onchange=()=>{
    const p=list[select.value];
    if(!p) return;
    for(const [k,v] of Object.entries(p)) {
      d[k]=v;
      $(k).value=v;
      pin(d,k,true);
    }
    refresh();
  };
  return ()=>{
    populate();
    select.value=Object.keys(list).find(name=>Object.entries(list[name]).every(([k,v])=>locked(d,k) && $(k).value===String(v)))??"";
  };
}

function checkboxes(container,obj,names,refresh) {
  // Retain focus when a lock changes, including keyboard navigation.
  if(container.childElementCount!==names.length) {
    container.replaceChildren(...names.map(k=>{
      const label=document.createElement("label");
      const input=Object.assign(document.createElement("input"),{type:"checkbox"});
      input.dataset.lock=k;
      label.append(input,document.createTextNode(nameOf(obj,k)),document.createElement("small"));
      return label;
    }));
  }
  names.forEach((k,i)=>{
    const label=container.children[i], check=label.firstChild;
    const v=value(obj,k);
    check.checked=!!locked(obj,k);
    check.onchange=()=>{
      if(check.checked && v==="") {
        const [dark,light]=inkPair(obj.colors);
        obj.weave[k.split(".")[1]]=obj.colors[k==="weave.route"||k==="weave.foreground"?light:dark];
      }
      pin(obj,k,check.checked);
      refresh();
    };
    label.lastChild.textContent=typeof v==="boolean"?(v?"Yes":"No"):v===""?"Auto":String(v);
  });
}

export function generatorUI(d,selected,refresh,redraw,swatches) {
  const fabric=preset(d,"fabric",refresh),thread=preset(d,"thread",refresh);
  function replace(recipe,layer) {
    for(const key of Object.keys(d)) delete d[key];
    Object.defineProperties(d,Object.getOwnPropertyDescriptors(recipe));
    redraw(layer);
  }
  const remember=localHistory(d,selected,(recipe,layer)=>{
    replace(recipe,layer);
    $("generationStatus").textContent="Restored seed "+d.seed+".";
  });
  $("generate").onclick=()=>{
    try {
      const result=nextDraw(d);
      const before=structuredClone(d);
      replace(result);
      remember(before,d);
      const added=d.layers.length-before.layers.length;
      $("generationStatus").textContent="Generated with seed "+d.seed+"."+(added?" Added "+added+(added===1?" layer.":" layers."):
        d.grow && before.layers.length<maxLayers && !locked(d,"layers.length")?" No new layer passed the fit and contrast checks.":"");
    } catch(error) {
      $("generationStatus").classList.add("failure");
      $("generationStatus").textContent=error.message;
    }
  };
  $("generateColors").onclick=()=>{
    const before=structuredClone(d);
    const l=d.layers[selected()];
    l.colors=recolor(d,selected());
    l.colorStep=((l.colorStep??0)+1)%1000000;
    swatches();
    refresh();
    remember(before,d);
  };
  const paletteKeys=l=>["colors.length",...l.colors.map((_,i)=>"colors."+i)];
  $("keepPalette").onchange=()=>{
    const l=d.layers[selected()];
    for(const k of paletteKeys(l)) pin(l,k,$("keepPalette").checked);
    refresh();
  };
  for(const id of ["lockAll","releaseAll"]) $(id).onclick=()=>{
    lockAll(d,id==="lockAll");
    refresh();
  };
  function filter() {
    const query=$("lockFilter").value.trim().toLowerCase();
    for(const label of document.querySelectorAll(".locks label"))
      label.hidden=!label.textContent.toLowerCase().includes(query);
  }
  $("lockFilter").oninput=filter;
  function showLocks() {
    const l=d.layers[selected()];
    $("lockLayer").textContent="Layer "+(selected()+1);
    checkboxes($("projectLocks"),d,projectKeys(d),refresh);
    checkboxes($("layerLocks"),l,keys(l),refresh);
    filter();
  }
  $("rules").ontoggle=()=>{ if($("rules").open) showLocks(); };
  return ()=>{
    fabric();thread();
    const l=d.layers[selected()];
    const invalid=$("share").disabled;
    $("generate").disabled=invalid;
    $("grow").disabled=!!locked(d,"layers.length")||d.layers.length===maxLayers;
    $("grow").checked=d.grow && !$("grow").disabled;
    const palette=paletteKeys(l);
    $("keepPalette").checked=palette.every(k=>locked(l,k));
    $("keepPalette").indeterminate=!$("keepPalette").checked&&palette.some(k=>locked(l,k));
    $("generateColors").disabled=invalid||l.colors.every((_,i)=>locked(l,"colors."+i));
    $("generateWord").disabled=!!locked(l,"weave.word");
    $("generationStatus").classList.remove("failure");
    $("generationStatus").textContent=invalid?$("error").textContent:"";
    const n=[d,...d.layers].reduce((s,obj)=>s+(obj.locks?.length??0),0);
    $("lockCount").textContent=n+" locked";
    const result=invalid?null:counts(d);
    $("possibilities").textContent=result?compact(result.permutations):"—";
    $("unit").textContent=result?.permutations===1n?"setting":"settings";
    $("totals").textContent=result?
      result.combinations.toLocaleString("en-US")+" combinations · "+result.permutations.toLocaleString("en-US")+" with color order":"Check the settings to count combinations.";
    if($("rules").open) showLocks();
  };
}
