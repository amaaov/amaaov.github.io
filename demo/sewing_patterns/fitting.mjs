import { garment } from "./models.mjs";
import { scene, projectGarment } from "./surface-render.mjs";
import { generate } from "./pattern.mjs";
import { paint } from "./render.mjs";
import { knitting } from "./knitting.mjs";
import { templates } from "./garments.mjs";

const $=id=>document.getElementById(id);
const limit=(v,min,max)=>Math.max(min,Math.min(max,v));

export function fittingRoom() {
  const panel=$("fitting"),canvas=$("model"),name=$("modelName");
  const ctx=canvas.getContext("2d");
  const source=document.createElement("canvas"),tile=document.createElement("canvas");
  const brush=tile.getContext("2d",{willReadFrequently:true});
  for(const item of templates.slice(1)) name.add(new Option(item,item));
  name.value="Shirt";
  let model,cloth,texture,drag,pending,lastMask;
  const area=$("modelArea");
  let yaw=-.36,pitch=-.2,zoom=1,panX=0,panY=0,panning=false;
  function build() {
    model=scene(garment(name.value));
    const pieces=new Set(model.parts.filter(p=>p.material==="fabric").map(p=>p.area));
    area.replaceChildren(new Option("All","All"));
    if(pieces.size>1) for(const key of pieces) area.add(new Option(key,key));
    area.disabled=pieces.size===1;
  }

  function draw() {
    cancelAnimationFrame(pending);
    if(panel.hidden || !cloth || !canvas.clientWidth) return;
    if(!model) build();
    const size=$("patternScale").valueAsNumber/100,placement=$("placement").value;
    const across=$("patternAcross").valueAsNumber/100,down=$("patternDown").valueAsNumber/100;
    const resolution=Math.min(drag?1:1.75,1200/canvas.clientWidth);
    const w=Math.round(canvas.clientWidth*resolution),h=Math.round(canvas.clientHeight*resolution);
    if(canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
    // Prefilter the stitch relief at the projected size to avoid skipping
    // stitches when a dense swatch is repeated many times around a sleeve.
    const px=zoom*size*Math.min(w/model.width,h/model.height);
    const tw=limit(Math.round(px*(placement==="Wrap"?model.width:cloth.width)),1,source.width);
    const th=limit(Math.round(px*(placement==="Wrap"?model.height:cloth.height)),1,source.height);
    if(!texture || texture.tw!==tw || texture.th!==th) {
      tile.width=tw; tile.height=th;
      brush.imageSmoothingQuality="high";
      brush.drawImage(source,0,0,tw,th);
      texture={...cloth,tw,th,image:brush.getImageData(0,0,tw,th).data};
    }
    projectGarment(ctx,model,texture,{yaw,pitch,zoom,size,across,down,placement,area:area.value,panX,panY});
    canvas.setAttribute("aria-label",name.value+" · "+area.value+" · "+placement+" · "+Math.round(yaw*180/Math.PI)%360+"°");
    $("fit").textContent=Math.round(zoom*100)+"%";
    $("smaller").disabled=zoom<=.75;
    $("larger").disabled=zoom>=3;
    $("placementHint").textContent=placement==="Wrap"?"At 100%, each piece wraps once from seam to seam.":
      (placement==="Single"?(area.value==="All"?"One motif per main panel":"One motif per selected piece"):"Repeating swatch")+" · "+
      (cloth.width*size).toFixed(1)+" × "+(cloth.height*size).toFixed(1)+" cm";
  }
  function queue() {
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(draw);
  }
  function update(d,grid) {
    const mask=d.layout.template;
    if(mask!=="Rectangle") {
      if(lastMask!==mask) { name.value=mask; model=null; }
      // A flat silhouette is a preview choice, not a second print on the garment.
      d={...d,layout:{...d.layout,template:"Rectangle"}};
      grid=generate(d);
    }
    lastMask=mask;
    paint(source,d,grid);
    const knit=knitting(d);
    cloth={width:grid.cols*(knit?10/d.gaugeX:1/d.density),height:grid.rows*(knit?10/d.gaugeY:1/d.density),
      fill:d.layers[0].colors[0].slice(1).match(/../g).map(v=>parseInt(v,16))};
    texture=null;
    draw();
  }
  name.onchange=()=>{ model=null; panX=panY=0; draw(); };
  area.onchange=$("placement").onchange=draw;
  for(const id of ["patternScale","patternAcross","patternDown"]) {
    $(id).oninput=()=>{ $(id+"Value").value=$(id).value+"%"; queue(); };
  }
  function pan(on) {
    panning=on;
    $("modelPan").setAttribute("aria-pressed",on);
    $("turnHint").textContent="Drag or use arrow keys to "+(on?"pan":"turn");
  }
  $("modelPan").onclick=()=>pan(!panning);
  $("modelFront").onclick=()=>{ yaw=pitch=panX=panY=0; draw(); };
  $("modelBack").onclick=()=>{ yaw=Math.PI; pitch=panX=panY=0; draw(); };
  $("modelReset").onclick=()=>{
    for(const id of ["patternScale","patternAcross","patternDown"]) {
      $(id).value=$(id).defaultValue;
      $(id).oninput();
    }
    yaw=-.36; pitch=-.2; zoom=1; panX=panY=0; pan(false); draw();
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary || e.button) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,panX,panY};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId) return;
    const dx=(e.clientX-drag.x)/canvas.clientWidth,dy=(e.clientY-drag.y)/canvas.clientHeight;
    if(panning) {
      panX=limit(drag.panX+dx,-.5,.5);
      panY=limit(drag.panY+dy,-.5,.5);
    } else {
      yaw=drag.yaw+2*Math.PI*dx;
      pitch=limit(drag.pitch-3*dy,-1.35,1.35);
    }
    queue();
  };
  canvas.onlostpointercapture=()=>{drag=null; draw();};
  canvas.onkeydown=e=>{
    const step={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key];
    if(!step) return;
    e.preventDefault();
    if(panning) {
      panX=limit(panX+step[0]/3,-.5,.5);
      panY=limit(panY-step[1]/3,-.5,.5);
    } else {
      yaw+=step[0];
      pitch=limit(pitch+step[1],-1.35,1.35);
    }
    queue();
  };
  new ResizeObserver(queue).observe(canvas);
  return {update,resize(factor){
    if(!factor) panX=panY=0;
    zoom=factor?limit(zoom*factor,.75,3):1;
    draw();
  }};
}
