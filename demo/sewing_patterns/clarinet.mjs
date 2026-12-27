import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";

export const rate=48000;

// Pressure is relative to the pressure that shuts the reed. Bore impedance
// is one, so mouthpiece pressure = 2 * incoming wave + volume flow.
export function clarinet(hz,span,{touch,technique,level},seed,fm) {
  const random=seededRandom(seed^Math.floor(touch*2**32));
  const airy=technique==="Breathy",tongue=technique==="Tongued";
  const length=span*(tongue?.61:airy?.96:1.15);
  const attack=Math.min(length*.34,tongue?.009:airy?.079:.046);
  const release=Math.min(length*.24,tongue?.025:.095);
  const samples=new Float32Array(Math.ceil((length+.08)*rate));
  const roundTrip=rate/(2*hz);
  const pressure=(airy?.495:.54)+.18*touch;
  // Combined filter and reed latency, tuned in samples at 48 kHz.
  const latency=3.05-.46*touch+(airy?.13:0);
  const speed=4.2+1.4*touch,phase=random()*2*Math.PI;
  let reflected=0,opening=1,dc=0,sound=0,wander=0;
  for(let i=0;i<samples.length;i++) {
    const t=i/rate;
    const breath=Math.max(0,Math.min(1,t/attack,(length-t)/release));
    wander+=.001*(2*random()-1-wander);
    const vibrato=Math.sin(2*Math.PI*speed*t+phase+3*wander)*Math.min(1,t/.32);
    const mouth=pressure*breath*(1+.035*vibrato+.45*wander-.05*t/length);
    // An open end reverses pressure. Interpolate the round trip for lip
    // modulation without stepping between integer sample delays.
    const lag=roundTrip*(1+.006*Math.exp(-32*t)-(.001+.003*touch+.001*fm)*vibrato)-latency;
    const j=i-Math.ceil(lag);
    const wave=j<0?0:samples[j]+(i-lag-j)*(samples[j+1]-samples[j]);
    reflected+=.36*(-.966*wave-reflected);
    // Solve flow = aperture * sqrt(|pressure drop|) for this reed opening.
    const delta=mouth-2*reflected;
    const aperture=.42*opening;
    const velocity=(Math.sqrt(aperture*aperture+4*Math.abs(delta))-aperture)*.5;
    const flow=Math.sign(delta)*aperture*velocity;
    opening+=.43*(Math.max(0,1-delta+flow)-opening);
    const turbulence=(airy?.095:.026)*(2*random()-1);
    samples[i]=reflected+flow*(1+turbulence);
  }
  // Remove steady flow and soften the radiated sound at the bell.
  const brightness=.055+.35*touch;
  for(let i=0;i<samples.length;i++) {
    dc+=.012*(samples[i]-dc);
    sound+=brightness*(samples[i]-dc-sound);
    samples[i]=sound*.235*level*Math.min(1,(samples.length-i-1)/960);
  }
  return samples;
}
