export const merges=["Normal","Contrast","Multiply","Screen","Difference","Lighten","Darken"];
const rgb=color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
function distance(a,b) {
  return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
}

// Resolve a pair once per layer. Snap the blended RGB to an existing
// thread so a new shade is never required for every overlap.
export function inkMixer(colors,blend) {
  const cache=new Map();
  return (mode,under,ink)=>{
    if(mode==="Normal") return ink;
    const key=mode+under+ink;
    if(cache.has(key)) return cache.get(key);
    const a=rgb(under),b=rgb(ink);
    const contrast=mode==="Contrast";
    const target=contrast?a:a.map((v,i)=>blend(v*1000/255,b[i]*1000/255,mode,100)*255/1000);
    let best=Infinity,result;
    for(const c of [ink,...colors,under]) {
      const score=distance(target,rgb(c))*(contrast?-1:1);
      if(score<best) { best=score; result=c; }
    }
    cache.set(key,result);
    return result;
  };
}
