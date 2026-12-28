import { defaults, embroidery, layer, motifs, generate } from "./pattern.mjs";
import { knitting, dimensions } from "./knitting.mjs";
import { primitives, shape } from "./geometry.mjs";
import { templates } from "./garments.mjs";
import { frame } from "./layout.mjs";
import { paint } from "./render.mjs";
import { lettering } from "./lettering.mjs";
import { defaultWeave, fitError, inkPair, rhythms } from "./weave.mjs";

const $=id=>document.getElementById(id);
function element(d,colors,kind,name) {
  const {cols,rows}=dimensions(d);
  const l={...layer("Snow stars"),...frame(),colors:[...colors],caption:lettering(),
    weave:defaultWeave(),free:true,width:42,height:50};
  const [dark,light]=inkPair(colors);
  if(kind==="clothes") {
    Object.assign(l,{garment:name,width:62,height:78,basis:"Solid",detail:0});
    if(dark!==0) [l.colors[dark],l.colors[0]]=[l.colors[0],l.colors[dark]];
  } else if(kind==="basics") Object.assign(l,{detail:0,basis:name,mask:true,coverage:90});
  else if(kind==="tiles") l.name=name;
  else {
    Object.assign(l,{width:64,height:40,inkOnly:true});
    if(name==="Text") {
      const size=Math.max(4,Math.min(96,Math.floor(Math.min(cols*.21,rows*.26))));
      Object.assign(l.caption,{text:"Text",size,fill:colors[light],outline:colors[dark]});
    } else {
      if(name==="Maze") l.weave.maze="Solved";
      else Object.assign(l.weave,{rhythm:name,transparent:true});
      if(fitError(l.weave,Math.round(cols*l.width/100),Math.round(rows*l.height/100)))
        l.width=l.height=100;
    }
  }
  return l;
}

export function library(d,current,apply,insert) {
  const dialog=$("title").closest("dialog");
  function open(adding) {
    $("title").textContent=adding?"Add element":"Pattern library";
    $("libraryHint").textContent=adding?"Choose an element, then drag it into position. Each element uses one layer.":
      "Choose a base shape or preset for the selected layer. Adjust the result in Shape & detail.";
    $("objects").hidden=!adding;
    const {cols,rows}=dimensions(d);
    function group(kind,items) {
      $(kind).replaceChildren(...items.map(name=>{
        const button=document.createElement("button");
        const l=element(d,current().colors,kind,name);
        const reason=fitError(l.weave,cols,rows);
        if(reason) {
          button.disabled=true;
          button.title=reason;
        }
        if(kind!=="annotations") {
          const canvas=document.createElement("canvas");
          if(!adding) l.coverage=shape.coverage;
          const sample={...(knitting(d)?defaults():embroidery()),seed:d.seed,
            colors:l.colors,width:24,height:18,layers:[{...l,width:100,height:100,mask:false}]};
          paint(canvas,sample,generate(sample),false,true);
          canvas.setAttribute("aria-hidden","true");
          button.append(canvas);
        }
        button.append(name);
        button.onclick=()=>{
          dialog.close();
          if(adding) return insert(l);
          if(kind==="basics") {
            Object.assign(current(),shape,{basis:name,detail:0,inkOnly:false});
            $("shape").open=true;
          } else Object.assign(current(),shape,{name,inkOnly:false});
          apply();
        };
        return button;
      }));
    }
    if(adding) {
      group("annotations",["Text","Maze",...rhythms.slice(1)]);
      group("clothes",templates.slice(1));
    }
    group("basics",primitives);
    group("tiles",Object.keys(motifs));
    dialog.showModal();
    dialog.scrollTop=0;
  }
  $("library").onclick=()=>open(false);
  $("insert").onclick=()=>open(true);
  $("close").onclick=()=>dialog.close();
}
