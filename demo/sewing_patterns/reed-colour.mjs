export const colours=["Saxophone","Accordion","Flute","Wind","Noise","Vargan","Reed slap"];

// A damped resonator with two stored integrator states. Retuning changes
// the cavity without resetting the energy already ringing inside it.
function cavity(rate,hz,q) {
  let a,b,x=0,y=0;
  function tune(f) {
    b=Math.tan(Math.PI*Math.min(f/rate,.42));
    a=1/(1+b*(b+1/q));
  }
  tune(hz);
  return {tune,step(force) {
    const v=a*(x+b*(force-y)),p=y+b*v;
    x=2*v-x;
    y=2*p-y;
    return v/q;
  }};
}

// Each free reed uncovers a slot once a cycle. Stronger pressure widens
// the opening until flow saturates.
function valve(phase,pressure) {
  return Math.tanh(5*Math.max(0,pressure*Math.sin(phase)-.17));
}

export function colourReed(samples,contact,rate,hz,length,{touch,technique,level},colour) {
  const name=colour?.name??technique;
  const depth=colour?.depth??1;
  if(!level || !depth || !colours.includes(name) && !colour?.partial) return samples;
  const focus=colour?.partial;
  const twang=name==="Vargan",hit=name==="Reed slap";
  const air=name==="Wind",flute=name==="Flute";
  const step=2*Math.PI*hz/rate;
  const body=cavity(rate,hz,flute?5:12);
  const bell=cavity(rate,hz*(focus??(hit?3:5)),twang?12:5);
  const buzz=hit?cavity(rate,hz*2.37,3):null;
  const beat=2*Math.PI*(1.9+2*touch)/rate;
  let dc=0,jet=0,wander=0;
  for(let i=0;i<samples.length;i++) {
    const t=i/rate,phase=i*step;
    const breath=Math.max(0,Math.min(1,t/.024,(length-t)/.055));
    const reed=samples[i]/level,noise=contact[i]*(technique==="Breathy"?11:22);
    const edge=Math.min(1,(samples.length-i-1)/960);
    let sound;
    if(name==="Saxophone") {
      // Asymmetric closure feeds even partials into the radiating bell.
      const flow=Math.tanh((9+touch*7)*reed-.8)+.664;
      sound=.108*flow+.065*bell.step(flow);
    } else if(name==="Accordion") {
      const flow=valve(phase,touch+.5)+.78*valve(phase+i*beat,touch+.5);
      sound=breath*(.12*flow+.075*bell.step(flow))+.13*reed;
    } else if(flute) {
      // The jet drives one open-pipe mode. A saturating return sustains
      // the oscillation while the reed seeds its pitch and articulation.
      jet=body.step(Math.tanh(1.13*jet+1.6*reed+.1*noise)*breath);
      sound=.128*jet+.018*noise+.04*bell.step(noise);
    } else if(air || name==="Noise") {
      wander+=.001*(noise-wander);
      if(air && !focus && !(i%32)) bell.tune(hz*(3+1.2*Math.sin(13*t)+6*wander));
      const rush=air?.7+.32*Math.sin(11*t+touch):Math.exp(-t*(7+7*touch));
      sound=rush*(air?1.1*body.step(noise)+.75*bell.step(noise):.33*noise+.48*bell.step(noise));
    } else if(twang) {
      // The plucked tongue repeatedly narrows a gap. The mouth picks
      // out one of its harmonics, sweeping down as the tongue loses energy.
      const decay=Math.exp(-t*(1.6+touch));
      if(!focus && !(i%32)) bell.tune(hz*(2+(4+5*touch)*decay));
      const gap=1/(1+(16+28*touch)*(1-Math.cos(phase)));
      sound=decay*(.19*gap+.85*bell.step(gap)+.15*reed)*Math.min(1,t/.003);
    } else if(hit) {
      const tap=(.75+noise)*Math.exp(-t*630)*Math.min(1,t/.0003);
      sound=1.6*body.step(tap)+.8*bell.step(tap)+.65*buzz.step(tap)+.15*tap;
    } else {
      sound=reed+1.4*bell.step(reed);
    }
    dc+=.004*(sound-dc);
    const x=sound-dc;
    // Round off only the strongest resonant peaks, before the player fader.
    const wet=(Math.abs(x)<.26?x:Math.sign(x)*(.26+.12*Math.tanh((Math.abs(x)-.26)/.12)))*edge;
    samples[i]=level*(reed*(1-depth)+wet*depth);
  }
  return samples;
}
