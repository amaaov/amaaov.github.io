import { harmony, scales } from "./harmony.mjs";
import { follow, motionCost, pressure } from "./ensemble-laws.mjs";
import { blend, unit } from "./reed-laws.mjs";

const distance=(a,b)=>Math.abs(((a-b)%12+18)%12-6);
const average=values=>values.reduce((a,b)=>a+b,0)/Math.max(1,values.length);

// Search scale degrees without advancing any player's random clock.
export function route(plan,previous,goal,last) {
  const size=scales[plan.scale].length;
  let best,cost=Infinity;
  for(let degree=0;degree<size;degree++) {
    const candidate=harmony({...plan,progression:"Cadence",changes:[degree]},0);
    if(!previous) return candidate;
    const steps=candidate.chord.map(n=>Math.min(...previous.chord.map(p=>distance(n,p))));
    const common=steps.filter(x=>x<1e-6).length/steps.length;
    const tension=distance(candidate.chord[0],plan.key)/6;
    const repeat=Number(candidate.chord[0]===previous.chord[0])+.25*Number(candidate.chord[0]===last);
    const value=motionCost(average(steps)/6,tension-goal,repeat,common);
    if(value<cost) { best=candidate; cost=value; }
  }
  return best;
}

// A finite queue gives each section a turn. Learn how much activity each
// section produced, then bias the next choice toward the missing contrast.
export function conductor() {
  let state={energy:.5,tension:.5,density:.5,change:.5,repetition:.5,novelty:.5,space:.5,coordination:.5};
  let previous=new Set(),root,call;
  const activity=new Map();
  function observe({phase,beats,events,tonic},bass) {
    const stamps=new Set(events.map(e=>e.voice+"/"+e.beat));
    const onsets=new Set(events.map(e=>e.beat));
    const density=unit(events.length/(8*beats));
    const repetition=average([...stamps].map(x=>Number(previous.has(x))));
    const change=root==null?0:distance(root,bass)/6;
    const intensity=average(events.map(e=>e.level*e.touch));
    const target={
      energy:unit(intensity+.4*density),density,change,repetition,
      tension:(distance(bass,tonic)/6+change+intensity)/3,
      novelty:(1-repetition+change)/2,
      space:1-unit(onsets.size/(4*beats)),
      coordination:events.length?1-onsets.size/events.length:0
    };
    state=Object.fromEntries(Object.keys(target).map(k=>[k,follow(state[k],target[k])]));
    previous=stamps;
    root=bass;
    activity.set(phase,follow(activity.get(phase)??.5,target.energy));
  }

  function develop(bar,chord,amount,entries) {
    const {events,roles,phase}=bar;
    // Keep an interval and an accent, never a reference to a captured bar.
    const players=events.filter(e=>(e.voice===2 || e.voice===4) && !entries[e.voice]);
    const lead=players.filter(e=>roles[e.voice]==="Solo");
    const line=lead.filter(e=>e.voice===lead[0]?.voice);
    if(amount && call && phase!=="Theme") {
      const reply=players.find(e=>e.voice!==call.voice && e.touch<=.25+.75*amount);
      if(reply) {
        const target=reply.note+call.interval;
        const top=reply.voice===2?77:65;
        const candidates=chord.chord.flatMap(p=>[p,p+12,p+24,p+36])
          .filter(p=>p<=top && p>top-24);
        if(candidates.length) {
          reply.note=candidates.reduce((a,b)=>Math.abs(a-target)<=Math.abs(b-target)?a:b);
          reply.touch=blend(reply.touch,call.touch,amount);
          bar.answer={voice:reply.voice,note:reply.note,from:call.voice};
        }
      }
    }
    if(line.length>1) {
      const end=line.at(-1);
      call={voice:end.voice,touch:end.touch,interval:Math.max(-7,Math.min(7,end.note-line[0].note))};
    }
    observe(bar,chord.chord[0]);
    bar.state={...state};
  }
  function next(form,amount) {
    if(!amount || !form.length) return;
    const {energy,tension,density}=state;
    const target=1-pressure(energy,tension,density);
    const cost=(s,i)=>Math.abs((activity.get(s.phase)??.5)-target)+i*(1-amount)*.08;
    let j=0;
    for(let i=1;i<form.length;i++) if(cost(form[i],i)<cost(form[j],j)) j=i;
    const [section]=form.splice(j,1);
    if(section.phase!=="Theme") {
      const drift=amount*(state.novelty+state.space-state.repetition-state.coordination);
      section.count=Math.max(2,section.count+Math.round(2*drift));
    }
    form.unshift(section);
  }
  return {develop,next,get state(){return state;}};
}

// Divide a sixteen-slot bar into nearly equal gaps, rotating emphasis
// without crossing a bar line. All gaps are at least two slots.
export function pulse(state,index) {
  const count=3+Math.round(4*state.space);
  const rotation=Math.floor(index*state.novelty*count)%count;
  const accents=Array.from({length:count},(_,i)=>Math.floor((i*16+rotation)/count)/4);
  return {beats:4,accents};
}
