import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
import { colourReed } from "./reed-colour.mjs";

export const rate=48000;
const tau=2*Math.PI;

export function clarinet(hz,span,event,seed,fm,colour) {
  const {touch,technique,level}=event;
  if(colour?.at!=null && colour.at!==event.beat)
    colour=colour.partial?{partial:colour.partial,depth:colour.depth}:undefined;
  const random=seededRandom(seed^Math.floor(touch*2**32));
  const airy=technique==="Breathy",tongue=technique==="Tongued";
  const clicks=technique==="Clicks",voiced=technique==="Voiced";
  const whistle=technique==="Whistle";
  const length=clicks?.1:span*(tongue?.61:airy?.96:1.15);
  const attack=Math.min(length*.24,tongue?.007:airy?.055:.029);
  const release=Math.min(length*.24,tongue?.025:.095);
  const size=Math.ceil((length+.08)*rate);
  const contact=new Float32Array(size);
  const speed=4.2+1.4*touch,phase=random()*tau;

  // Pressure is relative to the pressure that shuts the reed. Bore impedance
  // is one, so mouthpiece pressure = 2 * incoming wave + volume flow.
  function bore(pitch,primary) {
    const waves=new Float32Array(size);
    const roundTrip=rate/(2*pitch);
    const pressure=(airy?.495:.54)+.18*touch;
    // Combined filter and reed latency, tuned in samples at 48 kHz.
    const latency=3.05-.46*touch+(airy?.13:0);
    let reflected=0,opening=1,wander=0,voicePhase=0;
    for(let i=0;i<size;i++) {
      const t=i/rate;
      const breath=clicks?0:Math.max(0,Math.min(1,t/attack,(length-t)/release));
      wander+=.001*(2*random()-1-wander);
      const vibrato=Math.sin(tau*speed*t+phase+3*wander)*Math.min(1,t/.32);
      let mouth=pressure*breath*(1+.024*vibrato+.45*wander-.05*t/length);
      if(voiced) {
        voicePhase+=tau*hz*.75/rate*(1+.007*vibrato+.18*wander);
        mouth+=breath*.15*(Math.sin(voicePhase)+.3*Math.sin(2*voicePhase));
      }
      if(primary) mouth+=.085*primary[i]*breath;
      // An open end reverses pressure. Interpolate the round trip for lip vibrato.
      const scoop=primary && whistle?.067*Math.exp(-14*t):.006*Math.exp(-32*t);
      const lag=roundTrip*(1+scoop-(.001+.002*touch+.001*fm)*vibrato)-latency;
      const j=i-Math.ceil(lag);
      const wave=j<0?0:waves[j]+(i-lag-j)*(waves[j+1]-waves[j]);
      reflected+=.36*(-.966*wave-reflected);
      const delta=mouth-2*reflected;
      const aperture=.42*opening;
      const velocity=(Math.sqrt(aperture*aperture+4*Math.abs(delta))-aperture)*.5;
      const flow=Math.sign(delta)*aperture*velocity;
      const motion=.43*(Math.max(0,1-delta+flow)-opening);
      opening+=motion;
      const noise=2*random()-1;
      const turbulence=(airy?.15:.073)*noise;
      // Close contact also transmits the reed's motion outside the air column.
      if(!primary) contact[i]=noise*breath*((airy?.047:.022)+.17*Math.abs(motion));
      // Tongue release and a shorter, harder tap on the mouthpiece excite the bore.
      let tap=0;
      if(clicks || tongue || voiced) {
        if(t<.009) tap=(clicks?.52:.1)*(.6+noise)*Math.exp(-520*t);
        if(clicks && t>=.035 && t<.04) tap=.86*(noise-.65)*Math.exp(-940*(t-.035));
      }
      waves[i]=reflected+flow*(1+turbulence)+tap;
    }
    return waves;
  }

  const samples=bore(hz);
  // A second air column driven by the first approximates a split resonance.
  const sax=(colour?.name??technique)==="Saxophone" && colour?.depth!==0;
  const ratio=sax?2:whistle?4.5:technique==="Multiphonics"?2.59:0;
  const upper=ratio?bore(hz*ratio,samples):null;
  // Remove steady flow, then colour the reed with a broad mouthpiece resonance.
  const brightness=.055+.35*touch;
  const frequency=tau*(550+260*touch)/rate;
  let dc=0,upperDC=0,grit=0,sound=0,low=0,band=0;
  for(let i=0;i<size;i++) {
    dc+=.004*(samples[i]-dc);
    sound+=brightness*(samples[i]-dc-sound);
    low+=frequency*band;
    band+=frequency*(sound-low-.72*band);
    grit+=.32*(contact[i]-grit);
    let out=sound+.64*band+grit;
    if(upper) {
      upperDC+=.004*(upper[i]-upperDC);
      if(sax) out+=.34*(colour?.depth??1)*(upper[i]-upperDC);
      else out=.82*out+(whistle?.36:.52)*(upper[i]-upperDC);
    }
    samples[i]=out*.24*level*Math.min(1,(size-i-1)/960);
  }
  return colourReed(samples,contact,rate,hz,length,event,colour);
}
