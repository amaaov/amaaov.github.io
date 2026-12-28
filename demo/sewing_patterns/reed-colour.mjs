import { unit, blend, focus, gap, velocity, position, advance, coupling, radiation, gain, knee } from "./reed-laws.mjs";

// Implicit midpoint update. Both integrator states survive a change of tuning.
function cavity(rate,hz,q) {
  let b,x=0,y=0;
  const r=1/q;
  function tune(f) {
    b=Math.tan(Math.PI*Math.min(f/rate,.42));
  }
  tune(hz);
  return {tune,step(force) {
    const v=velocity(x,y,b,r,force),p=position(y,b,v);
    x=advance(x,v);
    y=advance(y,p);
    return v*r;
  }};
}

function valve(phase,pressure) {
  return Math.tanh(5*Math.max(0,pressure*Math.sin(phase)-.17));
}

export function colourReed(samples,contact,rate,hz,length,{touch,technique,level},shape) {
  if(!shape || !level) return samples;
  const read=(key,fallback=0)=>Number.isFinite(shape[key])?unit(shape[key]):fallback;
  const depth=read("depth",1);
  if(!depth) return samples;
  const edge=read("edge"),spread=read("spread"),air=read("air");
  const impact=read("impact"),damping=read("damping");
  const pinned=Number.isFinite(shape.partial);
  const h=pinned?Math.min(12,Math.max(2,shape.partial)):5+6*touch*impact;
  const step=2*Math.PI*hz/rate,beat=2*Math.PI*(1.9+2*touch)*spread/rate;
  const body=cavity(rate,hz,5+7*air);
  const bell=cavity(rate,hz*h,5+7*impact*(1-damping));
  const direct=radiation(air,impact,damping),resonant=gain(air,impact,damping);
  const returnGain=blend(.128,1,coupling(air,impact));
  let dc=0,jet=0,wander=0;
  for(let i=0;i<samples.length;i++) {
    const t=i/rate,phase=i*step;
    const breath=unit(Math.min(t/.024,(length-t)/.055));
    const reed=samples[i]/level;
    // A closed mouthpiece has no breath noise. Its impact still drives both modes.
    const noise=technique==="Clicks"?Math.tanh(12*reed):contact[i]*(technique==="Breathy"?11:22);
    const decay=Math.exp(-t*(1.6+touch+15*damping));
    wander=blend(wander,noise,.001);
    if(!pinned && !(i%32)) {
      const motion=blend(1,decay,impact)+air*(.24*Math.sin(13*t)+wander-.34);
      bell.tune(hz*focus(h,unit(motion)));
    }

    // Pressure and slot separation alter both the direct flow and the
    // feedback that sustains the fundamental. All forces share the same bell.
    const pressure=touch+.5+.4*reed;
    const slots=valve(phase,pressure)+.78*valve(phase+i*beat,pressure);
    const closure=Math.tanh((9+touch*7)*reed-.8)+.664;
    const flow=blend(.108*edge*closure,.12*breath*slots,spread);
    const rush=noise*blend(.7+.32*Math.sin(11*t+touch),Math.exp(-t*(7+7*touch)),damping);
    const pulse=gap(touch,Math.cos(phase))*decay*unit(t/.003);
    const tap=(.75+noise)*Math.exp(-630*t)*unit(t/.0003);
    const strike=blend(.19*pulse,.15*tap,damping);
    const force=blend(blend(flow,.33*rush,air),strike,impact);
    const drive=breath*Math.tanh(1.13*jet+1.6*reed+.1*noise)*(1-spread)*(1-edge);
    jet=body.step(blend(blend(drive,1.1*(1-damping)*rush,air),1.6*damping*tap,impact));
    const resonance=bell.step(force+.055*jet)*resonant;
    const sound=direct*force+resonance+jet*returnGain;
    dc=blend(dc,sound,.004);
    const x=sound-dc;
    const wet=Math.sign(x)*knee(Math.abs(x),Math.tanh(Math.max(0,Math.abs(x)-.26)/.12));
    samples[i]=blend(samples[i],level*wet*unit((samples.length-i-1)/960),depth);
  }
  return samples;
}
