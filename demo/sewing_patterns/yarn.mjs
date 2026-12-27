import { symbol } from "./symbols.mjs";

export const backRow=(d,row)=>d.work==="Flat" && row%2===0;
export const plainBasis=d=>d.technique!=="Stranded" || d.basisYarn==="Plain";

function distance(a,b) {
  const byte=(s,i)=>parseInt(s.slice(i,i+2),16);
  return [1,3,5].reduce((n,i)=>n+(byte(a,i)-byte(b,i))**2,0);
}

// A pair works the same needles in both directions. A slip retains the
// previous pair's loop, so a needle cannot slip for two consecutive pairs.
function mosaic(d,grid,plan) {
  const {cols,rows,colors,cells}=grid;
  const pair=d.layers[0].colors.slice(0,2);
  const cost=pair.map(a=>colors.map(b=>distance(a,b)));
  const slips=plan.slips=new Uint8Array(cells.length);
  for(let r=0;r<rows;r+=2) {
    const active=r/2%2,other=1-active;
    let run=0;
    for(let x=cols-1;x>=0;x--) {
      const i=(rows-r-1)*cols+x;
      const error=k=>cost[k][cells[i]]+cost[k][cells[i-cols]];
      const slip=r>0 && x>0 && x<cols-1 && run<2 && cells[i+cols]===other && error(other)<error(active);
      run=slip?run+1:0;
      const yarn=slip?other:active;
      for(const j of [i,i-cols]) {
        if(pair[yarn]!==colors[cells[j]]) plan.changed++;
        cells[j]=yarn;
        if(slip) {
          slips[j]=1;
          plan.carried[active]++;
        }
      }
    }
  }
  grid.colors=pair;
}

// Positions count from the start of the actual knitting path, including
// turns. A color absent for a whole row is cut and rejoined on next use.
function track(d,grid,plan) {
  const {cols,rows,cells}=grid;
  const last=new Map();
  for(let r=0;r<rows;r++) {
    const seen=new Set();
    let panels=0,previous;
    for(let j=0;j<cols;j++) {
      const x=backRow(d,r+1)?j:cols-j-1;
      const yarn=cells[(rows-r-1)*cols+x];
      seen.add(yarn);
      if(previous!==yarn) panels++;
      previous=yarn;
      if(d.technique!=="Stranded") continue;
      const at=r*cols+j,start=(last.get(yarn)??at)+1;
      last.set(yarn,at);
      if(start>=at) continue;
      const gap=at-start;
      plan.longest=Math.max(plan.longest,gap);
      plan.carried[yarn]+=gap;
      for(let pos=start+d.floatLimit-1;pos<at-1;pos+=d.floatLimit) {
        const row=Math.floor(pos/cols);
        const catches=plan.catches[row]??=new Map();
        if(!catches.has(yarn)) catches.set(yarn,[]);
        catches.get(yarn).push(pos%cols+1);
      }
    }
    for(const k of last.keys()) if(!seen.has(k)) last.delete(k);
    plan.panels=Math.max(plan.panels,panels);
    plan.colors=Math.max(plan.colors,seen.size);
  }
}

export function planKnitting(d,grid) {
  const paired=d.technique==="Mosaic";
  const plan=grid.knit={carried:Array(paired?2:grid.colors.length).fill(0),changed:0,
    catches:[],panels:0,colors:0,longest:0};
  if(paired) mosaic(d,grid,plan);
  else track(d,grid,plan);
  return grid;
}

export function rowNotes(d,grid,row) {
  if(d.technique==="Mosaic") return "Use "+symbol(Math.floor((row-1)/2)%2)+
    " · Sl purlwise with yarn "+(row%2?"in back":"in front")+".";
  if(d.technique==="Intarsia") return "Separate bobbin per block. Pick up the new yarn under the old.";
  return Array.from(grid.knit?.catches[row-1]??[],([k,positions])=>
    "Catch "+symbol(k)+" at "+positions.join(", ")+".").join(" ");
}

export function method(d) {
  if(d.technique==="Mosaic") return "Mosaic · Knit letters. – = slip purlwise, yarn behind on odd rows and in front on even rows. Switch yarn every two rows.";
  if(d.technique==="Intarsia") return "Intarsia · Use a bobbin per color block. Pick up the next yarn under the old at each change.";
  const hold=d.dominant==="None"?"":" Hold "+d.dominant+" below the other yarn.";
  return "Stranded · Catch every "+d.floatLimit+" sts on longer gaps across rows. Rejoin after absent rows."+hold;
}
