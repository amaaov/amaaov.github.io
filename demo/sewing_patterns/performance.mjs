import { unit, blend } from "./reed-laws.mjs";
import { climate, notch, pressure } from "./ensemble-laws.mjs";

// A low-frequency trajectory common to the score and the overlapping
// sections of the landscape. Both sample elapsed music seconds.
export function weather(seed,t) {
  const phase=seed/4294967296*2*Math.PI;
  return climate(Math.sin(phase+.13*t),Math.sin(.63*phase+.037*t));
}

export function performance(state,weatherLevel,options,cycle) {
  const {energy,tension,density,coordination,novelty,space,change}=state;
  const {evolution=.65,listening=.75,experiment=.5,material={}}=options;
  const heat=pressure(energy,tension,density);
  const position=(coordination+novelty+cycle)/3;
  return {
    amount:Math.sqrt(unit(experiment)),listening:unit(listening),weather:weatherLevel,
    position:unit(material.position??blend(.5,position,evolution)),
    damping:unit(material.damping??blend(.5,(density+weatherLevel+1-space)/3,evolution)),
    stiffness:unit(material.stiffness??blend(.5,(heat+change+cycle)/3,evolution)),
    brightness:blend(.5,heat,evolution),distance:blend(.5,(space+weatherLevel)/2,evolution)
  };
}

// Linear interpolation between six-semitone bins. Estimate energy before
// scheduling. A score proxy keeps offline and real-time decisions identical.
function spectrum(e) {
  const bins=new Float64Array(24);
  for(let n=1;n<=6;n++) {
    const pitch=e.voice===3?(e.technique==="Bass"?41:56):e.note;
    const bin=(pitch+12*Math.log2(n))/6,i=Math.floor(bin);
    const weight=e.level**2/n**(2.6-e.touch);
    bins[i]+=weight*(1-bin+i);
    bins[i+1]+=weight*(bin-i);
  }
  const norm=Math.sqrt(bins.reduce((sum,x)=>sum+x*x,0));
  return norm?bins.map(x=>x/norm):bins;
}

export function masking(events,roles,amount) {
  const leads=events.filter(e=>roles[e.voice]==="Solo" && e.level>0)
    .map(e=>({e,bins:spectrum(e)}));
  return events.map(e=>{
    const cut={depth:0,hz:0};
    if(!amount || roles[e.voice]!=="Support" || !leads.length || !e.level) return cut;
    const bins=spectrum(e);
    for(const {e:lead,bins:other} of leads) {
      const overlap=Math.min(e.beat+e.length,lead.beat+lead.length)-Math.max(e.beat,lead.beat);
      if(overlap<=0) continue;
      let sum=0,peak=0,bin=0;
      for(let i=0;i<bins.length;i++) {
        const shared=bins[i]*other[i];
        sum+=shared;
        if(shared>peak) {peak=shared;bin=i;}
      }
      const depth=notch(amount,unit(sum),unit(lead.level*overlap/e.length));
      if(depth>cut.depth) {
        cut.depth=depth;
        cut.hz=440*2**((bin*6-69)/12);
      }
    }
    return cut;
  });
}
