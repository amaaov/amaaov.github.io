import { backRow, rowNotes, plainBasis } from "./yarn.mjs";
import { symbol } from "./symbols.mjs";

export const textures=["Stockinette","Garter","Seed stitch","1×1 rib"];
export const knitting=d=>textures.includes(d.stitch);
export const gauge={gaugeX:20,gaugeY:28,yarn:140,work:"Flat",technique:"Stranded",
  finish:"Crisp",diameter:1.8,floatLimit:5,dominant:"None",basisYarn:"Inclusive"};
export const stitchCount=(cm,perTen)=>Math.round(cm*perTen/10);
export function dimensions(d) {
  return knitting(d)?{cols:stitchCount(d.width,d.gaugeX),rows:d.technique==="Mosaic"?
    2*Math.max(1,Math.round(d.height*d.gaugeY/20)):stitchCount(d.height,d.gaugeY)}:
    {cols:d.width*d.density,rows:d.height*d.density};
}
export function knitSpec(d) {
  return `${d.gaugeX} stitches × ${d.gaugeY} rows / 10 cm · ${d.yarn} cm / 100 ${plainBasis(d)?"plain loops":"sts incl. floats"} · ${d.strands} held together`;
}
export function instructions(d) {
  if(d.technique==="Mosaic") return "Garter · Work both edge stitches and knit all stitches of the first pair with A.";
  const turn=d.work==="Flat"?" Reverse K and P on even rows.":"";
  const repeat={
    "Stockinette":"K all.",
    "Garter":"K odd rows, P even rows.",
    "Seed stitch":"K1, P1 from the right. Swap on even rows.",
    "1×1 rib":"K1, P1 from the right on every row."
  }[d.stitch];
  return "Right-side texture · "+repeat+turn;
}
export function knitPath(d,cols) {
  return "Cast on "+cols+". Start at bottom right. "+(d.work==="Flat"?
    "Read odd rows right to left, even rows left to right.":"Read every round right to left.");
}

// The chart shows the right side. Turn flat work after each row.
export function purl(texture,col,row) {
  if(texture==="Garter") return row%2===0;
  if(texture==="Seed stitch") return (col+row)%2===0;
  return texture==="1×1 rib" && col%2===1;
}

export function rowInstructions(d,grid,row) {
  const {cols,rows,cells}=grid;
  const back=backRow(d,row);
  const runs=[];
  let blips=0;
  for(let i=0;i<cols;i++) {
    const col=back?i:cols-1-i;
    const index=(rows-row)*cols+col;
    const slip=grid.knit?.slips?.[index];
    const yarn=slip?"":symbol(cells[index]);
    const bump=purl(d.stitch,cols-1-col,row);
    if(!slip && bump && row>1 && cells[index]!==cells[index+cols]) blips++;
    const action=slip?"Sl":bump!==back?"P":"K";
    const last=runs.at(-1);
    if(last && last.yarn===yarn && last.action===action) last.count++;
    else runs.push({yarn,action,count:1});
  }
  return (d.work==="Flat"?"Row ":"Round ")+row+" of "+rows+" · "+
    [back?"left to right":"right to left",rowNotes(d,grid,row),
      blips?blips+" purl color change"+(blips===1?"":"s")+" on the face may show both shades.":"",runs.map((r,i)=>{
      const join=d.technique==="Intarsia" && i && runs[i-1].yarn!==r.yarn;
      return (join?"join, ":"")+r.action+r.count+(r.yarn?" "+r.yarn:"");
    }).join(", ")].filter(Boolean).join(" · ");
}

export function sizeLabel(d,{cols,rows}) {
  const cm=(n,g)=>+(10*n/g).toFixed(2);
  return cm(cols,d.gaugeX)+" × "+cm(rows,d.gaugeY)+" cm";
}

// The legs of the loop form a V. A purl shows a transverse bump.
export function loopTile(color,bump,size,width) {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d");
  ctx.scale(size,size);
  ctx.fillStyle="#60565a";
  ctx.fillRect(0,0,1,1);
  ctx.globalAlpha=Math.min(.9,width*.8);
  ctx.fillStyle=color;
  ctx.fillRect(0,0,1,1);
  ctx.globalAlpha=1;
  ctx.fillStyle="#130c1866";
  ctx.fillRect(0,0,1,1);
  ctx.lineCap="round";
  function loop(x,y,u,v,a,b) {
    for(const [w,shift,shade] of [[.47,.045,"#140e1755"],[.41,0,color],[.22,-.045,"#fff8df28"],[.075,-.09,"#fff8df42"]]) {
      ctx.beginPath();
      ctx.moveTo(x+shift*width,y);
      ctx.quadraticCurveTo(u+shift*width,v,a+shift*width,b);
      ctx.strokeStyle=shade;
      ctx.lineWidth=w*width;
      ctx.stroke();
    }
  }
  loop(.14,-.12,.16,.51,.51,1.08);
  loop(.86,-.12,.84,.51,.49,1.08);
  if(bump) {
    // The loop below shows through on the face at a purl color change.
    color=bump;
    loop(.09,.45,.5,.92,.91,.45);
  }
  return canvas;
}
