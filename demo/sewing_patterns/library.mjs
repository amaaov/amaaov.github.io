import { defaults, embroidery, layer, motifs, generate } from "./pattern.mjs";
import { knitting } from "./knitting.mjs";
import { primitives, shape } from "./geometry.mjs";
import { paint } from "./render.mjs";

const $=id=>document.getElementById(id);
export function library(d,current,apply) {
  const dialog=$("title").closest("dialog");
  function tile(name,basic) {
    const button=document.createElement("button"),canvas=document.createElement("canvas");
    const l=basic?{...layer(current().name),basis:name,detail:0}:layer(name);
    const sample={...(knitting(d)?defaults():embroidery()),seed:d.seed,
      colors:[...current().colors],width:24,height:18,layers:[l]};
    paint(canvas,sample,generate(sample),false,true);
    canvas.setAttribute("aria-hidden","true");
    button.append(canvas,name);
    button.onclick=()=>{
      if(basic) {
        Object.assign(current(),shape,{basis:name,detail:0,inkOnly:false});
        $("shape").open=true;
      } else Object.assign(current(),shape,{name,inkOnly:false});
      apply();
      dialog.close();
    };
    return button;
  }
  $("library").onclick=()=>{
    $("basics").replaceChildren(...primitives.map(name=>tile(name,true)));
    $("tiles").replaceChildren(...Object.keys(motifs).map(name=>tile(name,false)));
    dialog.showModal();
    dialog.scrollTop=0;
  };
  $("close").onclick=()=>dialog.close();
}
