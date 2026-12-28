import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
import { seedNumber } from "./layout.mjs";

const tau=2*Math.PI;
const clamp=x=>Math.max(-1,Math.min(1,x));

export function stage(seed) {
  const random=seededRandom(seedNumber("stage/"+seed));
  const angle=tau*random(),room=tau*random();
  const paths=[.75,.31,.98,.85,.98].map((range,i)=>({
    range,phase:angle+i*2.4,rate:(.65+.65*random())*(random()<.5?-1:1)
  }));
  let clock=0,bars=0;
  return (notes,beats,fx,{pans=[],motion=1,width=1,period=6,space})=>{
    fx.space=space??(.5+.45*Math.sin(room+bars*.37));
    const start=clock;
    clock+=tau/period;
    bars++;
    function center(i,beat) {
      const path=paths[i];
      const phase=path.phase+path.rate*(start+beat/beats*tau/period);
      return motion*path.range*(.82+.18*fx.width)*Math.sin(phase);
    }
    fx.pans=paths.map((_,i)=>pans[i]??center(i,0));
    // Place notes after retrieving a loop. The musical pattern can repeat
    // without resetting its position or modifying a previously queued bar.
    return notes.map(({offset,sway,tilt,...note})=>{
      const i=note.voice;
      function position(beat) {
        if(pans[i]!=null) return width*pans[i];
        const x=clamp(center(i,beat)+motion*(sway+tilt*(beat-note.beat)/note.length));
        return width*(x+offset*(1-Math.abs(x)));
      }
      const pan=position(note.beat);
      return {...note,pan,drift:position(note.beat+note.length)-pan};
    });
  };
}
