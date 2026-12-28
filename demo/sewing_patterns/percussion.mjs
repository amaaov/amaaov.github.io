import { generate, rate, sourceFor } from "../grip_game/timbre.mjs";

const strokes=["Bass","Tone","Slap","Ghost"];

// Only cache the four drum strokes and the pitch groups actually played.
export function percussion(ctx) {
  const buffers=new Map();
  return (e,start,fx,stereo)=>{
    const drum=e.voice===3;
    const index=strokes.indexOf(e.technique);
    const {id,key,speed}=sourceFor(drum?2:1,drum?index:e.note);
    if(!buffers.has(id)) {
      const samples=generate(drum?2:1,key);
      const buffer=ctx.createBuffer(1,samples.length,rate);
      buffer.copyToChannel(samples,0);
      buffers.set(id,buffer);
    }
    const hit=ctx.createBufferSource(),gain=ctx.createGain();
    hit.buffer=buffers.get(id);
    hit.playbackRate.value=speed;
    let input=hit;
    if(drum) {
      // The wetness knob stretches the modes together and rolls off the attack.
      hit.playbackRate.value=(1-.27*fx.skin)*(.98+.04*e.touch);
      const edge=ctx.createBiquadFilter();
      edge.frequency.value=(3200+4200*e.touch)*(1-.66*fx.skin);
      edge.Q.value=.4;
      input=hit.connect(edge);
      gain.gain.value=e.level*[.68,.64,.53,.42][index];
    } else {
      const muted=e.technique==="Muted";
      gain.gain.value=e.level*(e.technique==="Harmonics"?.24:.42);
      if(muted) {
        gain.gain.setTargetAtTime(0,start+.045+.08*e.touch,.055);
      }
    }
    gain.gain.value*=1-.24*(fx.performance?.amount??0);
    input.connect(gain).connect(stereo);
    hit.start(start);
    if(e.technique==="Muted") hit.stop(start+.65);
  };
}
