import { LayerLimitError, decode, encode, generate } from "./pattern.mjs";
import { paint } from "./render.mjs";

const key="stitch-studio.history.v1";
const limit=24,pageSize=6;
const $=id=>document.getElementById(id);

export function localHistory(d,selected,restore) {
  const dialog=$("historyDialog"),list=$("historyList");
  let entries=[],oversized=[],page=0,temporary=false;

  function status() {
    $("historyCount").textContent=entries.length;
    $("historyNotice").textContent=temporary?
      "Browser storage is unavailable. Changes to history stay in this tab until reload.":
      "The last "+limit+" patterns, including layer text, stay in this browser. Choose a preview to restore it.";
    if(oversized.length) $("historyNotice").append(" "+oversized.length+" older designs exceed seven layers and remain in storage.");
    $("historyStorage").textContent=temporary?"Only in this tab":"Saved in this browser";
    $("historyStorage").classList.toggle("temporary",temporary);
  }

  function load() {
    let saved;
    try { saved=localStorage.getItem(key); }
    catch { temporary=true; status(); return; }
    entries=[];oversized=[];
    try {
      const records=JSON.parse(saved);
      if(Array.isArray(records)) for(const item of records.slice(0,2*limit)) {
        try {
          const recipe=decode(item.hash);
          if(!recipe.layout || !Number.isInteger(item.layer) || !recipe.layers[item.layer] ||
             !Number.isFinite(new Date(item.time).getTime())) continue;
          if(entries.length<limit) entries.push(item);
        } catch(error) {
          if(error instanceof LayerLimitError && oversized.length<limit) oversized.push(item);
        }
      }
    } catch { /* History must never prevent the editor from opening. */ }
    status();
  }
  function save() {
    try {
      if(entries.length||oversized.length) localStorage.setItem(key,JSON.stringify([...entries,...oversized]));
      else localStorage.removeItem(key);
      temporary=false;
    } catch { temporary=true; }
    status();
  }
  function remember(...recipes) {
    for(const recipe of recipes) {
      const hash=encode(recipe);
      if(entries[0]?.hash===hash) {
        entries[0].layer=selected();
        continue;
      }
      entries=entries.filter(item=>item.hash!==hash);
      entries.unshift({hash,layer:selected(),time:Date.now()});
    }
    entries.length=Math.min(limit,entries.length);
    save();
  }

  function card(item) {
    const recipe=decode(item.hash);
    const button=document.createElement("button"),canvas=document.createElement("canvas");
    const detail=document.createElement("span"),time=document.createElement("small");
    canvas.setAttribute("aria-hidden","true");
    const selectedLayer=recipe.layers[item.layer];
    detail.textContent=(selectedLayer.detail===0?selectedLayer.basis:selectedLayer.name)+" · "+recipe.width+" × "+recipe.height+" cm";
    time.textContent=new Date(item.time).toLocaleString("en-US",{dateStyle:"medium",timeStyle:"short"});
    button.append(canvas,detail,"Seed "+recipe.seed,time);
    button.onclick=()=>{
      if($("share").disabled) {
        if(!confirm("Replace your unfinished settings with this saved pattern?")) return;
      } else {
        const current=encode(d);
        if(!entries.some(entry=>entry.hash===current)) remember(d);
      }
      restore(recipe,item.layer);
      dialog.close();
    };
    return button;
  }

  function show() {
    const start=page*pageSize,items=entries.slice(start,start+pageSize);
    list.replaceChildren(...items.map(card));
    if(!entries.length) list.textContent="No saved patterns yet. Generate a pattern or save your current design.";
    $("historyPage").parentElement.hidden=entries.length<=pageSize;
    $("historyPage").textContent=entries.length?(page+1)+" / "+Math.ceil(entries.length/pageSize):"";
    $("older").disabled=start+pageSize>=entries.length;
    $("newer").disabled=page===0;
    $("clearHistory").disabled=!entries.length&&!oversized.length;
    $("saveCurrent").disabled=$("share").disabled || entries[0]?.hash===encode(d);
    dialog.scrollTop=0;
    // Render one thumbnail per frame, and stop if the page changes.
    const cards=[...list.children];
    function preview(i) {
      if(!dialog.open || !cards[i]?.isConnected) return;
      const recipe=decode(items[i].hash);
      paint(cards[i].firstChild,recipe,generate(recipe),false,true);
      requestAnimationFrame(()=>preview(i+1));
    }
    requestAnimationFrame(()=>preview(0));
  }
  $("history").onclick=()=>{page=0;dialog.showModal();show();};
  $("closeHistory").onclick=()=>dialog.close();
  $("older").onclick=()=>{page++;show();};
  $("newer").onclick=()=>{page--;show();};
  $("saveCurrent").onclick=()=>{remember(d);page=0;show();};
  $("clearHistory").onclick=()=>{
    if(!confirm("Clear all Stitch Studio history in this browser? Your open pattern will stay.")) return;
    entries=[]; oversized=[]; page=0; save(); show();
  };
  window.addEventListener("storage",event=>{
    if((event.key===key || event.key===null) && !temporary) {
      load();
      if(dialog.open) {page=0;show();}
    }
  });
  load();
  return remember;
}
