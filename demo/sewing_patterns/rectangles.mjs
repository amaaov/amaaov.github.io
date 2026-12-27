const cache=new Map();
const legal=line=>new Set(line.map((n,i)=>(n+i)%line.length)).size===line.length;

// A row changes at most three heights from the mean. The last row is
// forced by the outstanding column totals and may change more entries.
function search(width,height,mean) {
  const variants=new Map();
  for(let i=0;i<width;i++) for(let j=i+1;j<width;j++) for(let k=j+1;k<width;k++) {
    for(let a=-3;a<=3;a++) for(let b=-3;b<=3;b++) {
      const row=Array(width).fill(mean);
      row[i]+=a; row[j]+=b; row[k]-=a+b;
      if((a||b) && row.every(n=>n>=0 && n<=9) && legal(row)) variants.set(row.join(),row);
    }
  }
  const pool=Array.from(variants.values());
  const rows=[];
  let budget=150000;
  function extend() {
    if(rows.length===height-1) {
      const last=Array.from({length:width},(_,x)=>height*mean-rows.reduce((s,r)=>s+r[x],0));
      if(legal(last) && last.every((v,x)=>v>=0 && v<=9 && rows.some(r=>r[x]!==mean) &&
        legal([...rows.map(r=>r[x]),v]))) return [...rows,last];
      return;
    }
    for(const row of pool) {
      if(--budget<0) return;
      if(row.some((v,x)=>rows.some((r,i)=>(i+r[x]-rows.length-v)%height===0))) continue;
      rows.push(row);
      const result=extend();
      rows.pop();
      if(result) return result;
    }
  }
  return extend() ?? null;
}

export function rectangle(width,height,mean,random) {
  const key=[width,height,mean].join();
  if(!cache.has(key)) cache.set(key,search(width,height,mean));
  const rows=cache.get(key);
  if(!rows) return null;
  const dx=Math.floor(random()*width),dy=Math.floor(random()*height);
  return rows.map((row,y)=>row.map((_,x)=>rows[(y+dy)%height][(x+dx)%width]));
}
