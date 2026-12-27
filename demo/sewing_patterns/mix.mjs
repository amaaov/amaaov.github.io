import { nature } from "./nature.mjs";
import { instruments, noise } from "./instruments.mjs";
import { voices } from "./music.mjs";
import { seedNumber } from "./layout.mjs";

function room(ctx,seed) {
  const impulse=noise(ctx,seed,3.8,2);
  for(const ch of [0,1]) {
    const data=impulse.getChannelData(ch);
    for(let i=0;i<data.length;i++) {
      const t=i/ctx.sampleRate;
      data[i]*=Math.min(1,t/.025)*Math.exp(-1.95*t);
    }
  }
  const convolver=ctx.createConvolver();
  convolver.buffer=impulse;
  return convolver;
}

export function ensemble(ctx,seed) {
  function gain(level=1) {
    const g=ctx.createGain();
    g.gain.value=level;
    return g;
  }
  function filter(type,frequency) {
    const node=ctx.createBiquadFilter();
    node.type=type;
    node.frequency.value=frequency;
    node.Q.value=.54;
    return node;
  }
  function saturate(amount,limit) {
    const shaper=ctx.createWaveShaper();
    shaper.curve=Float32Array.from({length:2049},(_,i)=>limit*Math.tanh(amount*(i/1024-1)));
    shaper.oversample="2x";
    return shaper;
  }
  const bus=gain(),send=gain(),out=gain(),gate=gain(0);
  const channels=voices.map((_,i)=>{
    const channel=gain();
    channel.connect(bus);
    // Keep the low end centered and out of the long feedback path.
    channel.connect(gain([.74,.085,.54,.24,.81][i])).connect(send);
    return channel;
  });
  const note=instruments(ctx,channels,seedNumber(seed));
  const delay=ctx.createDelay(2),echo=gain(.34),feedback=gain(.3);
  delay.delayTime.value=.5;
  send.connect(filter("highpass",175)).connect(delay);
  const repeat=filter("lowpass",2450);
  delay.connect(repeat).connect(feedback).connect(delay);
  repeat.connect(echo).connect(bus);
  const space=gain(.25),hall=room(ctx,seedNumber("room/"+seed));
  send.connect(hall);
  echo.connect(hall);
  hall.connect(filter("lowpass",3700)).connect(space).connect(bus);
  // Short reflections reach the opposite ear before the diffuse tail.
  // Keep them on the room return, outside the tempo delay's feedback loop.
  const walls=ctx.createChannelSplitter(2),early=ctx.createChannelMerger(2);
  send.connect(filter("highpass",270)).connect(filter("lowpass",4800)).connect(walls);
  for(const side of [0,1]) {
    const bounce=ctx.createDelay(.05);
    bounce.delayTime.value=side?.014:.023;
    walls.connect(bounce,side);
    bounce.connect(early,0,1-side);
  }
  early.connect(gain(.56)).connect(space);

  const bass=filter("lowshelf",142),cutoff=filter("lowpass",3200),drive=gain(.07);
  const compressor=ctx.createDynamicsCompressor();
  compressor.threshold.value=-16;
  compressor.knee.value=12;
  compressor.ratio.value=3;
  compressor.attack.value=.012;
  compressor.release.value=.32;
  bus.connect(filter("highpass",28)).connect(bass).connect(cutoff);
  cutoff.connect(compressor);
  cutoff.connect(saturate(4,.4)).connect(drive).connect(compressor);
  compressor.connect(saturate(1.42,.85)).connect(gate).connect(out);

  // Keep the landscape outside the musical gate and delay, under master volume.
  const background=gain(.5);
  background.connect(out);
  const shore=nature(ctx,seedNumber("nature/"+seed),background);
  function play(bar,at) {
    shore(at+bar.duration);
    const {fx,bpm,phase}=bar;
    const beat=60/bpm;
    const smooth=(param,target,seconds=.36)=>param.setTargetAtTime(target,at,seconds);
    smooth(cutoff.frequency,fx.cutoff);
    smooth(cutoff.Q,fx.resonance);
    smooth(compressor.ratio,fx.compression);
    smooth(compressor.threshold,-12-fx.compression*1.35);
    smooth(repeat.frequency,fx.repeat);
    smooth(echo.gain,fx.echo);
    smooth(bass.gain,fx.bass);
    smooth(drive.gain,fx.drive);
    smooth(space.gain,fx.room);
    smooth(delay.delayTime,fx.delay,.22);
    smooth(feedback.gain,fx.feedback,.14);
    if(phase==="Echoes") {
      gate.gain.setValueAtTime(1,at+2*beat);
      gate.gain.linearRampToValueAtTime(0,at+bar.duration);
    }
    if(phase==="Drift" && !bar.bar) {
      gate.gain.setValueAtTime(0,at);
      gate.gain.linearRampToValueAtTime(1,at+.55);
    }
    for(const event of bar.events) note(event,at+event.beat*beat,beat,fx);
  }
  return {out,channels:[...channels,background],play};
}
