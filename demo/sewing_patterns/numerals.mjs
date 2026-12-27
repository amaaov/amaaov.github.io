import { boardFor, boardTypes } from "./boards.mjs";

// Each digit consists of five three-bit rows, read from the high bit.
const digits = [
  [7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],
  [7,4,7,1,7],[7,4,7,5,7],[7,1,2,2,2],[7,5,7,5,7],[7,5,7,1,7]
];
export const faces=["Pixel","Wide","Slant"];
export const pitch=w=>w.face==="Wide"?7:w.face==="Slant"?6:4;

export function numeralField(w,seed,cols,lines) {
  const grid=boardTypes.includes(w.rhythm);
  const rows=grid?boardFor(w,seed):[[...w.word].map(Number)];
  const step=pitch(w),width=rows[0].length*step;
  // Only print complete puzzle repeats. Center the unused edge margin.
  const extent=(space,n,skip)=>{
    const count=Math.floor((space+skip)/(n+skip));
    const total=count*(n+skip)-skip;
    return [Math.floor((space-total)/2),total];
  };
  const [left,across]=extent(Math.floor(cols/w.span),width+1,1);
  const [top,down]=extent(Math.floor(lines/w.span),rows.length*6+1,3);
  return (x,y)=>{
    if(grid) {
      x-=left; y-=top;
      if(x<0 || y<0 || x>=across || y>=down) return;
    }
    const row=y%(rows.length*6+4), col=x%(width+2);
    if(row>rows.length*6 || col>width) return;
    const value=rows[Math.floor(Math.max(0,row-1)/6)][Math.floor(Math.max(0,col-1)/step)];
    if(value===null) return;
    const r=row%6, c=col%step;
    if(!r || !c) return w.transparent?undefined:false;
    const bit=w.face==="Wide"?Math.floor((c-1)/2):c-1-(w.face==="Slant"?Math.floor((5-r)/2):0);
    if(bit>=0 && bit<3 && digits[value][r-1] & (4>>bit)) return true;
    return w.transparent?undefined:false;
  };
}
