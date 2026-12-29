import { scatter, blend, breathe, spread, travelTime, modalStep } from "./field-laws.mjs";

const tau=2*Math.PI;

// Four different flight times. Damping precedes the orthogonal scatter.
function path(rate,seconds) {
  const ring=new Float32Array(Math.round(rate*seconds));
  const damping=1-Math.exp(-tau*4600/rate);
  let index=0,low=0;
  return {
    read() { return low=blend(low,ring[index],damping); },
    write(x) {
      ring[index]=x;
      if(++index===ring.length) index=0;
    }
  };
}

// A rotating pair stores each narrow resonance. Change pitch without
// clearing a ringing mode or changing its decay constant.
function mode(rate,ratio) {
  const r=Math.exp(-1/(.37*rate));
  let x=0,y=0,c,s;
  return {
    tune(root) {
      const phase=tau*root*ratio/rate;
      c=Math.cos(phase);
      s=Math.sin(phase);
    },
    tick(input) {
      const u=c*x-s*y;
      y=r*(s*x+c*y);
      x=modalStep(u,input,r);
      return x;
    }
  };
}

export function field(rate,seed) {
  const a=path(rate,.0371),b=path(rate,.0533),c=path(rate,.0719),d=path(rate,.0893);
  const modes=[1,1.5,2,3].map(ratio=>mode(rate,ratio));
  const ring=new Float32Array(Math.ceil(rate*1.5));
  let head=0,frame=0,env=0,soft=0,air=0,carrier=0,tonic;
  const attack=1-Math.exp(-1/(.012*rate)),release=1-Math.exp(-1/(.48*rate));
  const warmth=1-Math.exp(-tau*2400/rate),narrow=1-Math.exp(-tau*710/rate);
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function tap(samples) {
    const n=Math.floor(samples),i=(head-n+ring.length)%ring.length;
    return blend(ring[i],ring[i?i-1:ring.length-1],samples-n);
  }
  // Stagger the windows. The read head can advance or retreat relative
  // to the writer, always within the last 1.5 seconds of the send.
  function grain(offset) {
    const length=Math.round(rate*.18);
    let age=Math.floor(length*offset),lag=.32*rate,speed=0,pan=0;
    return {
      left:0,right:0,
      tick() {
        if(age===length) {
          age=0;
          lag=(.23+.82*random())*rate;
          speed=random()<.5?-.49:.51;
          pan=random();
        }
        const u=age++/length;
        const w=Math.sin(Math.PI*u);
        const right=blend(pan,1-pan,u);
        const x=tap(lag+speed*u*length)*w*w;
        this.left=x*(1-right);
        this.right=x*right;
      }
    };
  }
  const g=grain(0),h=grain(.5);
  return (left,right,held,outL,outR,root,k)=>{
    if(root!==tonic) {
      tonic=root;
      for(const m of modes) m.tune(root);
    }
    for(let i=0;i<outL.length;i++) {
      const l=left?.[i]??0,r=right?.[i]??l,x=(l+r)*.5;
      const t=frame++/rate;
      const level=Math.min(1,9*Math.max(Math.abs(l),Math.abs(r)));
      env=blend(env,level,level>env?attack:release);
      ring[head]=x;
      g.tick();
      h.tick();
      const sway=Math.sin(tau*.19*t);
      const wow=.0018*sway+.00012*Math.sin(tau*4.7*t);
      soft=blend(soft,Math.tanh(5*tap((.048+wow)*rate))*.2,warmth);
      const pitchL=tap(rate*travelTime(1,sway)),pitchR=tap(rate*travelTime(-1,sway));
      if(++head===ring.length) head=0;

      const bellL=modes[0].tick(x)+modes[2].tick(x);
      const bellR=modes[1].tick(x)+modes[3].tick(x);
      const fade=.5+.5*Math.sin(tau*.137*t);
      const signal=x+.09*env*(2*random()-1);
      air=blend(air,signal,1-Math.exp(-tau*(900+850*fade)/rate));
      carrier=blend(carrier,air,narrow);
      const radio=k.radio*fade*fade*(air-carrier);

      const common=.65*k.tape*soft+radio+(held?.[i]??0);
      const u=common+k.grains*(g.left+h.left)+k.float*.6*pitchL+2*k.resonance*bellL;
      const v=common+k.grains*(g.right+h.right)+k.float*.6*pitchR+2*k.resonance*bellR;
      const p=a.read(),q=b.read(),s=c.read(),z=d.read();
      a.write(.34*l+.25*u+scatter(p,q,s,z));
      b.write(.34*r+.25*v+scatter(p,-q,s,-z));
      c.write(.23*r+.16*v+scatter(p,q,-s,-z));
      d.write(-.23*l-.16*u+scatter(p,-q,-s,z));
      const gain=breathe(env,k.breath,Math.sin(tau*t/9));
      // Opposite signs on the early pair add lateral energy without
      // sending the added difference signal back into the delay network.
      const side=.5*(p-q);
      const wetL=.45*Math.tanh(gain*(p+s+u+side)*2);
      const wetR=.45*Math.tanh(gain*(q-z+v-side)*2);
      outL[i]=spread(wetL,wetR,k.width);
      outR[i]=spread(wetR,wetL,k.width);
    }
  };
}
