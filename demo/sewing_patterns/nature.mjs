import { weather as climate } from "./performance.mjs";
import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";

const rate=12000,seconds=12,overlap=3,tau=2*Math.PI;
export const layers=["Birds","Waves","Wind","Forest","Rain","Insects"];

// Damped modes driven by air turbulence, bubbles or short branch impacts.
// Decay is the time to 1/e amplitude. Retune at envelope rate for gusts.
function mode(hz,decay) {
  const r=Math.exp(-1/(rate*decay));
  let a,x=0,y=0;
  function tune(f) { a=2*r*Math.cos(tau*f/rate); }
  tune(hz);
  return {tune,sample(force) {
    const next=a*x-r*r*y+force;
    y=x;
    x=next;
    return x;
  }};
}

function birds([left,right],random) {
  for(let i=0;i<5;i++) {
    const base=880+random()*1200,pan=.08+.84*random();
    const start=.55+i*2+random()*.75;
    const sweep=random()*.72-.36;
    const count=2+Math.floor(random()*2);
    for(let j=0;j<count;j++) {
      const onset=Math.floor((start+j*.42)*rate);
      const length=(.14+random()*.23)*rate;
      let carrier=0,modulator=0;
      for(let k=0;k<length;k++) {
        const u=k/length,breath=Math.sin(Math.PI*u)**2;
        const f=base*(1+sweep*u+.06*j+.12*Math.sin(5*u));
        modulator+=tau*(.48*f+12)/rate;
        carrier+=tau*f*(1+.23*breath*Math.sin(modulator)+.024*Math.sin(36*u))/rate;
        const call=.057*breath*(Math.sin(carrier)+.16*Math.sin(2*carrier));
        left[onset+k]+=call*(1-pan);
        right[onset+k]+=call*pan;
      }
    }
  }
}

function weather(waves,wind,forest,rain,insects,random,phase,side,seed,elapsed) {
  const pitch=3200+random()*700;
  let drop=0,deep=0;
  const air=mode(185,.024),bubble=mode(580,.006);
  const wood=mode(365+random()*180,.049),twig=mode(1470,.014);
  let sea=0,low=0,leaves=0,burst=0;
  for(let base=0;base<waves.length;base+=24) {
    const t=base/rate;
    const storm=climate(seed,elapsed+t);
    const gust=.48*storm+.32+.15*Math.sin(phase+.98*t)+.05*Math.sin(3*t+.57*side);
    const swell=(.5+.5*Math.sin(phase+1.24*t+.45*side))**3;
    const roll=storm>.7?Math.max(0,1-Math.abs(t-5)/3.5)**2:0;
    const pulse=Math.max(0,Math.sin(phase+2.7*t+side))*Math.max(0,Math.sin(73*t))**2;
    air.tune(150+125*gust+9*side);
    for(let i=base;i<base+24;i++) {
      const white=random()*2-1;
      sea+=.37*(white-sea);
      low+=.032*(sea-low);
      const pop=random()<.003*swell;
      waves[i]=(.022+.048*swell)*low+.019*swell*(sea-low)+.006*bubble.sample(pop?white:0);
      wind[i]=(.35+gust)*(.000064*air.sample(random()*2-1)+.018*low);
      const noise=random()*2-1;
      leaves+=.65*(noise-leaves);
      drop=random()<.002?random():drop*.988;
      deep+=.019*(low-deep);
      rain[i]=(.35+.65*storm)*(white-sea)*(.008+.036*drop)+.34*roll*(low-deep);
      insects[i]=.011*pulse*Math.sin(tau*pitch*i/rate);
      burst=random()<.0009?random():burst*.996;
      const snap=random()<.00014*gust?noise:0;
      forest[i]=(.007+.048*burst)*gust*(noise-leaves)+.012*wood.sample(snap)+.017*twig.sample(snap);
    }
  }
}

export function nature(ctx,seed,output) {
  const random=seededRandom(seed);
  let next=ctx.currentTime,section=0;
  return until=>{
    if(next+overlap<ctx.currentTime) next=ctx.currentTime;
    while(next<until) {
      const buffers=layers.map(()=>ctx.createBuffer(2,seconds*rate,rate));
      const phase=random()*tau;
      birds([0,1].map(side=>buffers[0].getChannelData(side)),random);
      for(const side of [0,1]) {
        const channels=buffers.slice(1).map(b=>b.getChannelData(side));
        weather(...channels,random,phase,side,seed,section*(seconds-overlap));
      }
      // Crossfade every layer, including calls that straddle the overlap.
      for(const [i,buffer] of buffers.entries()) {
        const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
        for(let k=0;k<overlap*rate;k++) {
          const fade=Math.sin(Math.PI/2*k/(overlap*rate));
          const attack=section?fade:Math.min(1,k/(rate*.45));
          const end=left.length-1-k;
          left[k]*=attack;
          right[k]*=attack;
          left[end]*=fade;
          right[end]*=fade;
        }
        const source=ctx.createBufferSource();
        source.buffer=buffer;
        source.connect(output[layers[i]]);
        source.start(next);
      }
      next+=seconds-overlap;
      section++;
    }
  };
}
