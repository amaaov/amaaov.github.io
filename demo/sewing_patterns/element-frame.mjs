import { dimensions } from "./knitting.mjs";
import { panes } from "./layout.mjs";

const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const percent=(n,d)=>d?Math.round(n*10000/d)/100:50;

export function duplicate(l,box,d) {
  const {cols,rows}=dimensions(d);
  const shift=(x,n)=>percent(clamp(x+(x+2>n?-2:2),0,n),n);
  return {...structuredClone(l),free:true,
    width:Math.max(1,percent(box.w,cols)),height:Math.max(1,percent(box.h,rows)),
    left:shift(box.x,cols-box.w),top:shift(box.y,rows-box.h)};
}

// Convert an integer stitch rectangle back into the pane-relative recipe.
export function transform(d,index,part,box,dx,dy,resize) {
  const {cols,rows}=dimensions(d);
  const pane=panes(d,cols,rows)[index],l=d.layers[index];
  // Text embedded in an existing pattern has an anchor inside the layer.
  // A standalone label moves with its own frame.
  if(!resize && part==="lettering" && !l.inkOnly) {
    const t=l.caption;
    const caption={...t,x:clamp(t.x+Math.round(100*dx/box.w),0,100),
      y:clamp(t.y+Math.round(100*dy/box.h),0,100)};
    return {...box,settings:{caption}};
  }
  let {x,y,w,h}=box;
  if(resize) {
    w=clamp(w+dx,Math.ceil(pane.w/100),pane.x+pane.w-x);
    h=clamp(h+dy,Math.ceil(pane.h/100),pane.y+pane.h-y);
  } else {
    x=clamp(x+dx,pane.x,pane.x+pane.w-w);
    y=clamp(y+dy,pane.y,pane.y+pane.h-h);
  }
  const settings={left:percent(x-pane.x,pane.w-w),top:percent(y-pane.y,pane.h-h)};
  if(resize) Object.assign(settings,{width:percent(w,pane.w),height:percent(h,pane.h)});
  else if(part==="pattern" && l.garment==="Rectangle") {
    if(w===pane.w) settings.x=clamp(l.x+Math.round(dx*100/w),-100,100);
    if(h===pane.h) settings.y=clamp(l.y+Math.round(dy*100/h),-100,100);
  }
  return {x,y,w,h,settings};
}
