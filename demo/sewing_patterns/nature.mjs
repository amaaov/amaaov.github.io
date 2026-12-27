import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";

const rate=12000,seconds=12,overlap=3,tau=2*Math.PI;

// A continuous shore, with weather and birds on a slower clock than the score.
export function nature(ctx,seed,output) {
  const random=seededRandom(seed);
  let next=ctx.currentTime,section=0;
  return until=>{
    // A throttled tab may have missed entire buffers. Resume in the present.
    if(next+overlap<ctx.currentTime) next=ctx.currentTime;
    while(next<until) {
      const buffer=ctx.createBuffer(2,seconds*rate,rate);
      const dawn=.5-.5*Math.cos(section*.65);
      const rain=random()**2;
      const thunder=rain>.62 && random()<.45;
      const tide=random()*tau;
      const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
      for(const [side,data] of [left,right].entries()) {
        let wind=0,sea=0,low=0,deep=0,drop=0;
        // Update the slow envelopes once per 2 ms, not at the noise rate.
        for(let base=0;base<data.length;base+=24) {
          const t=base/rate;
          const swell=.5+.5*Math.sin(tide+.8*t+.47*side);
          const roll=thunder?Math.max(0,1-Math.abs(t-4.5)/3.5)**2:0;
          const fade=Math.sin(Math.PI/2*Math.min(1,t/(section?overlap:.5),(seconds-t)/overlap));
          const spray=.004+.012*swell**3;
          for(let i=base;i<base+24;i++) {
            const white=2*random()-1;
            // Split the noise into spray, wind and distant low rolls.
            sea+=.46*(white-sea);
            wind+=.092*(sea-wind);
            low+=.032*(wind-low);
            deep+=.019*(low-deep);
            drop=random()<.002?random():drop*.988;
            const shore=(wind-deep)*(.046+.043*swell)+(sea-wind)*spray;
            const shower=rain*(white-sea)*(.006+.06*drop);
            data[i]=(shore+shower+.42*roll*(low-deep))*fade;
          }
        }
      }
      // Short pulsed night insects give way to pairs of sliding dawn calls.
      for(let i=0;i<5;i++) {
        const bird=random()<dawn;
        const start=1+random()*8,pan=random();
        const pitch=bird?850+random()*950:3350+random()*650;
        for(let j=0;j<(bird?2:5);j++) {
          const length=bird?.17+random()*.23:.045;
          let phase=0;
          const onset=Math.floor((start+j*(bird?.46:.082))*rate);
          for(let k=0;k<length*rate;k++) {
            const u=k/(length*rate);
            phase+=tau*pitch/rate*(bird?1-.19*u+.08*Math.sin(5*u)+.1*j:1);
            const call=Math.sin(phase)*Math.sin(Math.PI*u)**2*(bird?.0036:.0012);
            left[onset+k]+=call*(1-pan);
            right[onset+k]+=call*pan;
          }
        }
      }
      const source=ctx.createBufferSource();
      source.buffer=buffer;
      source.connect(output);
      source.start(next);
      next+=seconds-overlap;
      section++;
    }
  };
}
