export const fonts = {Sans:"Arial, sans-serif",Serif:"Georgia, serif",Rounded:"'Trebuchet MS', sans-serif",Heavy:"Impact, 'Arial Black', sans-serif"};
export const lettering = () => ({
  text:"",merge:"Normal",font:"Sans",size:18,bold:true,italic:false,filled:true,fill:"#fff0cc",
  outline:"#202955",stroke:1,x:50,y:50,align:"center"
});

// The mask is sampled into the stitch grid before calculating thread lengths.
// Fonts are supplied by the browser. The canvas is never sent anywhere.
export function stamp(t,cols,rows,put) {
  if(!t.text.trim()) return;
  const canvas=document.createElement("canvas"), scale=3;
  canvas.width=cols*scale;
  canvas.height=rows*scale;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.scale(scale,scale);
  ctx.font=(t.italic?"italic ":"")+(t.bold?"bold ":"")+t.size+"px "+fonts[t.font];
  ctx.textAlign=t.align;
  ctx.textBaseline="middle";
  ctx.lineWidth=Math.max(.1,2*t.stroke);
  ctx.lineJoin="round";
  const lines=t.text.split("\n");
  const x=cols*t.x/100, y=rows*t.y/100;
  const draw=method=>lines.forEach((s,i)=>ctx[method](s,x,y+(i-(lines.length-1)/2)*t.size*1.14));
  if(t.stroke) draw("strokeText");
  ctx.fillStyle="#fff";
  if(!t.filled) ctx.globalCompositeOperation="destination-out";
  draw("fillText");
  const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const k=4*((3*j+1)*canvas.width+3*i+1);
    if(data[k+3]>=110) put(j*cols+i,data[k]>127?t.fill:t.outline);
  }
}
