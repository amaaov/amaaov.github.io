import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";

export const layouts = ["Stack","Tile left","Tile top","Grid","Spiral","Cascade","Seeded split"];
export const defaultLayout = () => ({type:"Stack",template:"Rectangle",ratio:55,gap:0,columns:2,ground:"#fff0cc"});
export const frame = () => ({free:false,garment:"Rectangle",width:100,height:100,left:50,top:50,inkOnly:false});
export function seedNumber(seed) {
  return Array.from(seed).reduce((a,c)=>Math.imul(a,31)+c.codePointAt(0),0);
}

function split(box,axis,at,gap,reverse=false) {
  const pos=axis==="w"?"x":"y";
  const length=box[axis]-gap;
  const first={...box,[axis]:at};
  const rest={...box,[axis]:length-at};
  if(reverse) first[pos]+=length-at+gap;
  else rest[pos]+=at+gap;
  return [first,rest];
}

function strips(box,axis,count,gap) {
  const result=[];
  for(let n=count;n>1;n--) {
    const part=Math.floor((box[axis]-(n-1)*gap)/n);
    const [next,rest]=split(box,axis,part,gap);
    result.push(next);
    box=rest;
  }
  return [...result,box];
}

function slots(d,box) {
  const {type,ratio,gap,columns}=d.layout;
  const n=d.layers.length;
  if(n===1 || type==="Stack") return Array(n).fill(box);
  if(type==="Cascade") {
    const w=Math.round(box.w*ratio/100),h=Math.round(box.h*ratio/100);
    return d.layers.map((_,i)=>({w,h,x:Math.round((box.w-w)*i/(n-1)),y:Math.round((box.h-h)*i/(n-1))}));
  }
  if(type==="Grid") {
    const rows=strips(box,"h",Math.ceil(n/columns),gap);
    return rows.flatMap((r,i)=>strips(r,"w",Math.min(columns,n-i*columns),gap));
  }
  if(type==="Seeded split") {
    const random=seededRandom(seedNumber(d.seed));
    const boxes=[box];
    while(boxes.length<n) {
      const biggest=boxes.reduce((a,b)=>a.w*a.h>=b.w*b.h?a:b);
      const axis=biggest.w>biggest.h?"w":"h";
      const part=Math.round((biggest[axis]-gap)*(.35+random()*.3));
      boxes.splice(boxes.indexOf(biggest),1,...split(biggest,axis,part,gap,random()<.5));
    }
    return boxes;
  }
  const result=[];
  for(let i=0;i<n-1;i++) {
    const axis=type==="Tile top" || i%2?"h":"w";
    const part=Math.round((box[axis]-gap)*ratio/100);
    const [head,rest]=split(box,axis,part,gap,i%4>=2);
    result.push(head);
    if(type!=="Spiral") return result.concat(strips(rest,axis==="w"?"h":"w",n-1,gap));
    box=rest;
  }
  return [...result,box];
}

export function panes(d,cols,rows) {
  const {type,gap,columns,ratio}=d.layout;
  if(!layouts.includes(type) || ![gap,columns,ratio].every(Number.isInteger) ||
     gap<0 || gap>12 || columns<1 || columns>8 || ratio<20 || ratio>90)
    throw Error("Choose 1–8 columns, a gap of 0–12 cells and a main pane of 20–90%.");
  const canvas={x:0,y:0,w:cols,h:rows};
  const layers=d.layers.filter(l=>!l.free);
  const boxes=layers.length?slots({...d,layers},canvas):[];
  let i=0;
  return d.layers.map(l=>l.free?canvas:boxes[i++]);
}

export function arrange(d,cols,rows) {
  return panes(d,cols,rows).map((box,i)=>{
    if(box.w<1 || box.h<1) throw RangeError("Layers do not fit. Reduce gaps or choose a larger canvas or a grid.");
    const l=d.layers[i];
    const w=Math.max(1,Math.round(box.w*l.width/100)), h=Math.max(1,Math.round(box.h*l.height/100));
    return {x:box.x+Math.round((box.w-w)*l.left/100),y:box.y+Math.round((box.h-h)*l.top/100),w,h};
  });
}
