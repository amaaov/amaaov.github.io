// The caller supplies a valid decimal word. A beat has ten ticks.
// Two bits per written slot identify its release and catch across the seam.
export function events(word,dwell,fixed,minimum,early) {
  const variable=Array.isArray(dwell);
  const legal=variable ? dwell.length===word.length &&
    Array.from(dwell).every(d=>Number.isInteger(d) && d>10 && d+minimum<=20) :
    Number.isInteger(dwell) && dwell>0 && dwell+minimum<=20;
  if (!legal ||
      ![fixed,minimum].every(n=>Number.isInteger(n) && n>0 && n<10) ||
      !/^[0-9]{1,15}$/.test(word)) throw new RangeError("outside clock domain");
  const period=10*word.length;
  const phase=time=>(time+period)%period;
  const rows=[];
  for (let j=0;j<word.length;j++) {
    const height=Number(word[j]);
    if (height===0 || height===2) continue;
    const d=variable ? dwell[(j+height)%word.length] : dwell;
    const start=10*j-(early && height===1 ? Math.max(0,d+minimum-10) : 0);
    const end=10*(j+height)-(height===1 && !early ? 10-fixed : d);
    rows.push({tick:phase(start),tag:1<<(2*j),duration:end-start});
    rows.push({tick:phase(end),tag:2<<(2*j),duration:0});
  }
  rows.sort((a,b)=>a.tick-b.tick);
  const order=[];
  let pairedCatches=0,pairedReleases=0,immediate=0;
  for (let i=0;i<rows.length;i++) {
    const row=rows[i];
    if (row.tick===rows[i-1]?.tick) {
      order[order.length-1] |= row.tag;
      if (row.duration && rows[i-1].duration) pairedReleases++;
      if (!row.duration && !rows[i-1].duration) pairedCatches++;
    } else order.push(row.tag);
    const offset=row.tick===rows[i+1]?.tick ? 2 : 1;
    const next=rows[i+offset]?.tick ?? rows[0].tick+period;
    if (row.duration && next-row.tick===row.duration) immediate++;
  }
  const first=order.indexOf(Math.min(...order));
  return {groups:order.length,order:order.slice(first).concat(order.slice(0,first)),
    pairedCatches,pairedReleases,immediate};
}

export function compare(word,dwell,flight,minimum) {
  const fixed=events(word,dwell,flight,minimum,false);
  const early=events(word,dwell,flight,minimum,true);
  const distinct=fixed.groups!==early.groups || fixed.order.some((v,i)=>v!==early.order[i]);
  return {fixed,early,distinct,gain:early.immediate-fixed.immediate};
}
