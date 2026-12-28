import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
import { seedNumber } from "./layout.mjs";

// Travel times in beats. Rates cap the steepest part of a smoothstep in
// parameter units per second, independently of tempo and the speed knob.
const beatsToMove={delay:4,feedback:2,compression:3.4,cutoff:2.5,resonance:3,
  bass:4,echo:2.8,room:4.5,space:6,drive:2.2,repeat:3,skin:5,fm:2,ratio:4};

export function read({points,span},seconds) {
  if(points.length===1 || seconds>=span) return points.at(-1);
  if(seconds<=0) return points[0];
  const x=seconds*(points.length-1)/span,i=Math.min(points.length-2,Math.floor(x));
  return points[i]+(points[i+1]-points[i])*(x-i);
}

// Schedule the same straight segments that the meters sample. A short
// move holds its last value until the next bar, even if scheduled ahead.
export function sweep(param,{points,span},at,map=x=>x) {
  param.setValueAtTime(map(points[0]),at);
  for(let i=1;i<points.length;i++)
    param.linearRampToValueAtTime(map(points[i]),at+span*i/(points.length-1));
}

export function movement(seed) {
  const random=seededRandom(seedNumber("faders/"+seed));
  const memory={};
  let previousDrop=false;
  return ({fx,bpm,beats,phase,roles,style,panStarts},{faderSpeed=1,quick=true,pans=[],motion=1})=>{
    const beat=60/bpm,duration=beats*60/bpm;
    const slow=phase==="Drift" || style==="Drone" || style==="Glide";
    const driving=phase==="Free play" || style==="Techno" || phase==="Reunion";
    const rate=beat*(slow?1.8:driving?.63:1)*(.78+.44*random())/faderSpeed;
    const accent=random()<(slow?.003:driving?.046:.014);
    const drop=quick && !!memory.level0 && accent && !previousDrop && roles.some(role=>role!=="Rest");
    const moves={};
    function travel(name,target,time,limit=Infinity,cut=false) {
      const old=memory[name],from=old?.value??target;
      const speed=.7+.6*random();
      const delta=target-from;
      // Preserve unfinished moves to a stationary target. A new destination
      // starts at the actual endpoint, never the previous bar's target.
      const wanted=cut?.07+.085*speed:
        old?.target===target?old.left:Math.max(.32,time*rate*speed);
      const full=Math.max(wanted,1.5*Math.abs(delta)/limit);
      const span=Math.min(duration,full);
      const to=span===full?target:from+delta*span/full;
      const points=from===to?[to]:Array.from({length:13},(_,i)=>{
        if(i===12) return to;
        const x=i/12,u=x*x*(3-2*x);
        return name==="cutoff" || name==="repeat"?from*(to/from)**u:from+(to-from)*u;
      });
      memory[name]={value:to,target,left:full-span};
      moves[name]={span,points};
    }

    // Changing delay time retunes sound already in the line. Ease the
    // feedback down during a fast sweep, then rebuild it more slowly.
    if(fx.delay!=null) {
      travel("delay",fx.delay,beatsToMove.delay,.15);
      const {points,span}=moves.delay;
      const velocity=span?Math.abs(points.at(-1)-points[0])/span:0;
      const target=fx.feedback*(1-4*velocity);
      const falling=target<memory.feedback?.value;
      travel("feedback",target,falling?.65:beatsToMove.feedback,falling?.7:.16);
    }
    for(const [name,time] of Object.entries(beatsToMove)) {
      if(name==="delay" || name==="feedback" || fx[name]==null) continue;
      const cut=drop && ["cutoff","echo","drive"].includes(name) && fx[name]<memory[name]?.value;
      travel(name,fx[name],time,name==="compression"?3:Infinity,cut);
    }
    for(const [i,role] of roles.entries()) {
      const lead=role==="Solo",base=lead?.97:role==="Loop"?.92:role==="Rest"?.72:.85;
      const level=base*(.89+.11*random());
      travel("level"+i,drop?level*(lead?.62:.35):level,lead?1.7:3.2,drop?Infinity:.42,drop);
    }
    if(panStarts) fx.pans.forEach((target,i)=>{
      const name="pan"+i,locked=pans[i]!=null || !motion;
      if(locked || !memory[name]) memory[name]={value:locked?target:panStarts[i]};
      travel(name,target,beats*.86,i===1?.4:1.15);
    });
    previousDrop=drop;
    return moves;
  };
}
