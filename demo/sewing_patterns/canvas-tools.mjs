import { dimensions } from "./knitting.mjs";
import { transform, duplicate } from "./element-frame.mjs";
import { maxLayers } from "./recipe.mjs";
import { fitError } from "./weave.mjs";

const $=id=>document.getElementById(id);
const hint="Select a stitch to edit its layer. Drag to move or pull the corner to resize.";

export function elementName(l) {
  if(l.inkOnly && l.caption.text.trim()) return "Text · "+l.caption.text.trim().slice(0,20);
  if(l.inkOnly && l.weave.rhythm!=="Off") return l.weave.rhythm;
  if(l.inkOnly && l.weave.maze!=="Off") return "Maze";
  return l.garment!=="Rectangle"?l.garment:l.detail===0?l.basis:l.name;
}

export function canvasTools(d,hit,choose,insert,preview) {
  const view=$("viewport"),surface=$("surface"),outline=$("selection"),list=$("elementList");
  let active,box,selected=false,part,drag,pan=false;
  const layer=()=>d.layers[active];
  function show(rect) {
    const {cols,rows}=dimensions(d);
    Object.assign(outline.style,{left:rect.x*100/cols+"%",top:rect.y*100/rows+"%",
      width:rect.w*100/cols+"%",height:rect.h*100/rows+"%"});
  }
  function inspect(focus) {
    const target=part==="lettering"?$("lettering"):part==="weaving"?$("weaving"):$("activeLayer");
    if(target.tagName==="DETAILS") target.open=true;
    if(part==="pattern" && !layer().detail) $("shape").open=true;
    const aside=target.closest("aside");
    if(focus) {
      target.scrollIntoView({block:"start"});
      const weave=layer().weave.rhythm==="Off"?"maze":"rhythm";
      $(part==="lettering"?"caption":part==="weaving"?weave:"garment").focus({preventScroll:true});
    } else if(getComputedStyle(aside).position==="sticky") {
      aside.scrollTop+=target.getBoundingClientRect().top-aside.getBoundingClientRect().top-18;
    }
  }
  function select(index,kind) {
    selected=true;
    choose(index);
    part=kind??part;
    inspect(false);
  }
  function panning(on) {
    pan=on;
    surface.classList.toggle("pan",on);
    $("panCanvas").setAttribute("aria-pressed",on);
    $("canvasHint").textContent=on?"Drag to scroll. Turn off Pan canvas to select stitches.":hint;
  }
  $("panCanvas").onclick=()=>panning(!pan);
  $("toCanvas").onclick=()=>{ view.scrollIntoView({block:"center"}); view.focus({preventScroll:true}); };
  $("editElement").onclick=()=>{
    if(pan) panning(false);
    if(box) { selected=true; outline.hidden=false; show(box); }
    inspect(true);
  };
  list.onchange=()=>{ panning(false); select(+list.value); };
  $("duplicate").onclick=()=>insert(duplicate(layer(),box,d));
  const position=(dx,dy,resize)=>transform(d,active,part,box,dx,dy,resize);
  function cancel() {
    if(!drag) return;
    cancelAnimationFrame(drag.frame);
    if(drag.rect) { show(box); preview(); }
    drag=null;
  }
  function commit(rect) {
    const error=fitError(layer().weave,rect.w,rect.h);
    if(error) { preview(); show(box); $("canvasHint").textContent=error; return; }
    Object.assign(layer(),rect.settings);
    const kind=part;
    choose(active);
    part=kind;
  }
  view.onkeydown=e=>{
    if(e.key==="Escape") { cancel(); selected=false; outline.hidden=true; return; }
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if(!step || drag || pan || !box || !selected) return;
    e.preventDefault();
    commit(position(...step,e.target===$("resizeElement")));
  };
  surface.onpointerdown=e=>{
    if(e.button || !e.isPrimary || !box || (pan && e.pointerType==="touch")) return;
    const rect=surface.getBoundingClientRect(),{cols,rows}=dimensions(d);
    const resize=e.target===$("resizeElement");
    if(!pan && !resize) {
      const col=Math.floor((e.clientX-rect.x)*cols/rect.width);
      const row=Math.floor((e.clientY-rect.y)*rows/rect.height);
      const cell=row*cols+col,k=hit.layers[cell];
      if(!(k>=0)) { selected=false; outline.hidden=true; return; }
      select(k,hit.parts[cell]);
      view.focus({preventScroll:true});
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,resize,sx:cols/rect.width,sy:rows/rect.height,
      left:view.scrollLeft,top:view.scrollTop};
    surface.setPointerCapture(e.pointerId);
  };
  surface.onpointermove=e=>{
    if(drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(pan) { view.scrollTo(drag.left-dx,drag.top-dy); return; }
    if(!drag.rect && Math.hypot(dx,dy)<3) return;
    drag.rect=position(Math.round(dx*drag.sx),Math.round(dy*drag.sy),drag.resize);
    show(drag.rect);
    if(!drag.frame) drag.frame=requestAnimationFrame(()=>{
      drag.frame=null;
      const {w,h,settings}=drag.rect;
      if(!fitError(layer().weave,w,h)) preview(active,settings);
    });
  };
  surface.onpointerup=e=>{
    if(drag?.id!==e.pointerId) return;
    cancelAnimationFrame(drag.frame);
    const rect=drag.rect;
    drag=null;
    if(rect) commit(rect);
  };
  surface.onlostpointercapture=cancel;
  return (index,frame,added)=>{
    const invalid=$("share").disabled;
    box=invalid?null:frame;
    active=index;
    if(added) { selected=true; panning(false); }
    if(!pan) $("canvasHint").textContent=invalid?$("error").textContent:d.layers.length>=maxLayers?
      "All seven layers are in use. Remove a layer to add another.":hint;
    const l=layer();
    part=l.caption.text?"lettering":l.weave.rhythm!=="Off"||l.weave.maze!=="Off"?"weaving":"pattern";
    if(list.length!==d.layers.length) list.replaceChildren(...d.layers.map((_,i)=>new Option("",i)));
    d.layers.forEach((v,i)=>list.options[i].text=(i+1)+" · "+elementName(v));
    list.value=index;
    list.disabled=invalid;
    $("duplicate").disabled=$("insert").disabled=invalid || d.layers.length>=maxLayers;
    $("templateNote").hidden=d.layout.template==="Rectangle";
    outline.hidden=!box || !selected;
    if(box && selected) show(box);
    if(added) inspect(false);
  };
}
