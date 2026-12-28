import { blend } from "./reed-laws.mjs";
import { dampingRate, rolloff, stringRatio, transfer } from "./ensemble-laws.mjs";

// Midpoint quadrature of the contact pulse projected onto a mode.
// A wide or slow contact suppresses upper partials before decay begins.
function excitation(hz,width,power) {
  let total=0,sum=0;
  for(let i=0;i<12;i++) {
    const t=(i+.5)/12,force=Math.sin(Math.PI*t)**power;
    sum+=force*Math.cos(2*Math.PI*hz*width*(t-.5));
    total+=force;
  }
  return Math.abs(sum)/total;
}

export function modes({voice,touch,technique},fundamental,rate,{position,damping,stiffness,brightness}) {
  const string=voice===1,drum=voice===3;
  const muted=technique==="Muted" || technique==="Ghost";
  const x=.05+.44*position,contact=(.00035+.002*(1-touch))*(1.3-.6*brightness);
  const modes=[];
  for(let n=1;n<=6;n++) {
    const ratio=string?n*Math.sqrt(stringRatio(.002*stiffness,n)):
      drum?1+(n-1)*(.5+.18*stiffness+.07*n):n*(1+.004*stiffness*(n*n-1));
    const hz=fundamental*ratio;
    if(hz>=rate*.45) break;
    const location=Math.abs(Math.sin(Math.PI*x*n));
    const weight=location*excitation(hz,contact,1+3*touch)/n**(.8-.5*brightness);
    const decay=dampingRate(damping,n)*(muted?7:drum?3.5:string?1.8:.72);
    modes.push({hz,weight,decay});
    if(voice===2 && n>1) {
      // Exchange squared amplitudes across adjacent steel modes. A strike
      // on a nodal line can still excite that mode through its neighbors.
      const a=modes[n-2],b=modes[n-1],k=.12*stiffness*(1-damping);
      const x=a.weight**2,y=b.weight**2;
      a.weight=Math.sqrt(transfer(x,y,k));
      b.weight=Math.sqrt(transfer(y,x,k));
    }
  }
  const sum=modes.reduce((s,m)=>s+m.weight,0);
  for(const mode of modes) mode.weight/=Math.max(1,sum);
  return modes;
}

export function partials(base,p) {
  if(!p?.amount) return base;
  const exponent=rolloff(p.brightness,p.damping);
  return Array.from({length:13},(_,n)=>n?blend(base[n]??0,
    Math.exp(-.09*p.damping*(n-1))/n**exponent,p.amount):0);
}

// The dry bank supplies the transient. The tuned modes add the response
// of the vibrating surface or string, with a finite release for every node.
export function resonate(ctx,output,e,hz,start,span,{performance:p,skin}) {
  if(!p?.amount) return;
  if(e.voice===3) hz=(78+65*p.position+23*p.stiffness)*(1-.27*skin);
  for(const mode of modes(e,hz,ctx.sampleRate,p)) {
    const amp=mode.weight*p.amount*e.level*(e.voice===1?.26:.18);
    if(amp<.0001) continue;
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    const end=start+Math.min(e.voice===1?span+.09:2.4,6/mode.decay);
    osc.frequency.value=mode.hz;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(amp,start+.002);
    gain.gain.exponentialRampToValueAtTime(amp*Math.exp(-(end-start-.002)*mode.decay),end);
    gain.gain.linearRampToValueAtTime(0,end+.015);
    osc.connect(gain).connect(output);
    osc.start(start);
    osc.stop(end+.02);
  }
}
