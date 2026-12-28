import { nature, layers } from "./nature.mjs";
import { instruments, noise } from "./instruments.mjs";
import { voices } from "./music.mjs";
import { seedNumber } from "./layout.mjs";

function room(ctx,seed,seconds) {
  const impulse=noise(ctx,seed,seconds,2);
  for(const ch of [0,1]) {
    const data=impulse.getChannelData(ch);
    for(let i=0;i<data.length;i++) {
      const t=i/ctx.sampleRate;
      data[i]*=Math.min(1,t/(.008*seconds))*Math.exp(-7*t/seconds);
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
    // Send less bass into the long feedback path.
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
  // Crossfade two fixed impulse responses so resizing never cuts off a tail.
  const space=gain(),diffuse=filter("lowpass",3700);
  diffuse.connect(space).connect(bus);
  const rooms=[.65,3.8].map(seconds=>{
    const hall=room(ctx,seedNumber("room/"+seconds+"/"+seed),seconds);
    const level=gain();
    send.connect(hall);
    echo.connect(hall);
    hall.connect(level).connect(diffuse);
    return level.gain;
  });
  // Short reflections reach the opposite ear before the diffuse tail.
  // Keep them on the room return, outside the tempo delay's feedback loop.
  const walls=ctx.createChannelSplitter(2),early=ctx.createChannelMerger(2);
  send.connect(filter("highpass",270)).connect(filter("lowpass",4800)).connect(walls);
  const reflections=[0,1].map(side=>{
    const bounce=ctx.createDelay(.06);
    walls.connect(bounce,side);
    bounce.connect(early,0,1-side);
    return bounce.delayTime;
  });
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
  const landscape=Object.fromEntries(layers.map(name=>{
    const level=gain();
    level.connect(background);
    return [name,level];
  }));
  const shore=nature(ctx,seedNumber("nature/"+seed),landscape);
  let first=true;
  function play(bar,at) {
    shore(at+bar.duration);
    const {fx,bpm}=bar;
    const beat=60/bpm;
    const smooth=(param,target,seconds=.36)=>first?param.setValueAtTime(target,at):
      param.setTargetAtTime(target,at,seconds);
    smooth(cutoff.frequency,fx.cutoff);
    smooth(cutoff.Q,fx.resonance);
    smooth(compressor.ratio,fx.compression);
    smooth(compressor.threshold,-12-fx.compression*1.35);
    smooth(repeat.frequency,fx.repeat);
    smooth(echo.gain,fx.echo);
    smooth(bass.gain,fx.bass);
    smooth(drive.gain,fx.drive);
    smooth(space.gain,fx.room);
    smooth(rooms[0],Math.cos(fx.space*Math.PI/2));
    smooth(rooms[1],Math.sin(fx.space*Math.PI/2));
    smooth(reflections[0],.009+.039*fx.space);
    smooth(reflections[1],.005+.027*fx.space);
    smooth(delay.delayTime,fx.delay,.22);
    smooth(feedback.gain,fx.feedback,.14);
    first=false;
    if(bar.fadeOut!==undefined) {
      const end=at+bar.duration;
      if(bar.fadeOut) {
        gate.gain.setValueAtTime(1,end-bar.fadeOut*beat);
        gate.gain.linearRampToValueAtTime(0,end);
      } else gate.gain.setValueAtTime(0,end);
    }
    if(bar.fadeIn!==undefined) {
      if(bar.fadeIn) {
        gate.gain.setValueAtTime(0,at);
        gate.gain.linearRampToValueAtTime(1,at+bar.fadeIn*beat);
      } else gate.gain.setValueAtTime(1,at);
    }
    for(const event of bar.events) note(event,at+event.beat*beat,beat,fx);
  }
  return {out,layers:landscape,channels:[...channels,background],play};
}
