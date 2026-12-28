import { unit, contrast, brevity, edgeBias, spreadBias, airBias, impactBias, dampingBias, exposure } from "./reed-laws.mjs";

// A pin applies to every note. Other dimensions still follow the phrase.
export function reedShape({touch,seconds},{space=.5,cutoff=4800},blend={},wind=0,pins={},clear=1) {
  const {attack=touch,breaks=0,swing=0,repeat=0,sustain=0,ambience=space}=blend;
  const room=unit((space+ambience)/2),short=brevity(seconds);
  const axis=(key,x)=>Number.isFinite(pins[key])?unit(pins[key]):contrast(unit(x));
  return {
    edge:axis("edge",edgeBias(attack,swing,unit(cutoff/9600),touch)),
    spread:axis("spread",spreadBias(sustain,short,repeat)),
    air:axis("air",airBias(room,breaks,unit(wind))),
    impact:axis("impact",impactBias(short,attack,sustain))*clear,
    damping:axis("damping",dampingBias(attack,breaks,repeat)),
    partial:pins.partial
  };
}

export function reedPlayer() {
  let rest=false;
  return (bar,options)=>{
    const {events,phase,roles,fx,blend}=bar;
    const {experiment=.5,reedDepth=1,reed={},wind=0}=options;
    const wait=rest;
    rest=false;
    let index=-1;
    for(const [i,e] of events.entries()) {
      if(e.voice===4 && (index<0 || e.beat>=events[index].beat)) index=i;
    }
    if(index<0 || !reedDepth) return bar;
    const {touch,length,beat}=events[index],seconds=length*60/bar.bpm;
    const manual=Object.values(reed).some(Number.isFinite);
    if(!manual && (wait || !experiment || options.entries?.[4] || options.techniques?.[4]
      || roles[4]!=="Solo" || !["Free play","Solo","Improvisation","Drift"].includes(phase)
      || events.some(e=>e.voice===4 && !["Legato","Breathy","Tongued"].includes(e.technique)))) return bar;

    const nearby=events.filter(e=>e.voice!==4 && e.beat<=beat+.12 && e.beat+e.length>beat);
    const clear=events.reduce((c,e)=>e.voice===3?Math.min(c,Math.abs(beat-e.beat)*60/bar.bpm/.11):c,1);
    if(!manual && (touch<.64-.42*experiment || seconds<.3 && clear<1)) return bar;
    const shape=reedShape({touch,seconds},fx,blend,wind,reed,manual?1:clear);
    const depth=manual?unit(reedDepth):exposure(unit(reedDepth),unit(experiment),unit(touch),
      unit(fx.space),unit(wind),nearby.length);
    fx.reed={...shape,depth,index:manual?undefined:index};
    rest=!manual;
    return bar;
  };
}
