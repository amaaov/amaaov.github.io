import { stereo } from "./stereo.mjs";
import { colour } from "./patches.mjs";
import { musicClock } from "./chart-music.mjs";
import { masking } from "./performance.mjs";
import { wallTime } from "./ensemble-laws.mjs";
import { read, sweep } from "./faders.mjs";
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

export function ensemble(ctx,seed,onFieldError) {
  seed=musicClock(seed);
  const out=ctx.createGain();
  // Keep the landscape outside the musical gate and delay, under master volume.
  const background=ctx.createGain();
  background.gain.value=.5;
  background.connect(out);
  const landscape=Object.fromEntries(layers.map(name=>{
    const level=ctx.createGain();
    level.connect(background);
    return [name,level];
  }));
  const shore=nature(ctx,seedNumber("nature/"+seed),landscape);
  let music=section(ctx,seed,out,onFieldError);
  return {
    out,layers:landscape,
    get field() { return music.field; },
    get channels() { return [...music.channels,background]; },
    tone(settings) { music.tone(settings); },
    restart() {
      music.release();
      music=section(ctx,seed,out,onFieldError);
    },
    play(bar,at) {
      shore(at+bar.duration);
      music.play(bar,at);
    }
  };
}

function section(ctx,seed,out,onFieldError) {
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
  const bus=gain(),send=gain(),gate=gain();
  const expression=voices.map(()=>gain());
  // Keep the sustained cloud behind the dub bass, including its effect sends.
  const cloud=filter("lowshelf",220);
  cloud.gain.value=-4;
  const channels=voices.map((_,i)=>{
    const channel=gain();
    const source=i===0?channel.connect(cloud):channel;
    source.connect(expression[i]).connect(bus);
    // Send less bass into the long feedback path.
    expression[i].connect(gain([.74,.085,.54,.24,.81][i])).connect(send);
    return channel;
  });
  let field;
  if(onFieldError) {
    try {
      const feed=send.connect(filter("highpass",155));
      field=stereo(ctx,feed,bus,seedNumber(seed),onFieldError);
    } catch { onFieldError(); }
  }
  const note=instruments(ctx,channels,seedNumber(seed));
  const delay=ctx.createDelay(2),echo=gain(.34),feedback=gain(.3);
  delay.delayTime.value=.5;
  send.connect(filter("highpass",175)).connect(delay);
  const repeat=filter("lowpass",2450);
  delay.connect(repeat).connect(feedback).connect(delay);
  repeat.connect(echo).connect(bus);
  // Crossfade two fixed impulse responses so resizing never cuts off a tail.
  const space=gain(),diffuse=filter("lowpass",3700);
  const roomCut=filter("highpass",155);
  roomCut.Q.value=-3;
  diffuse.connect(roomCut).connect(space).connect(bus);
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
  const rack=colour(ctx,send,bus,{gain,filter,saturate});
  bus.connect(filter("highpass",28)).connect(bass).connect(rack.low);
  rack.high.connect(cutoff);
  cutoff.connect(compressor);
  cutoff.connect(saturate(4,.4)).connect(drive).connect(compressor);
  compressor.connect(saturate(1.42,.85)).connect(gate).connect(out);

  function play(bar,at) {
    field?.tune(bar,at);
    const beat=60/bar.bpm,m=bar.fx.moves;
    sweep(cutoff.frequency,m.cutoff,at);
    sweep(cutoff.Q,m.resonance,at);
    sweep(compressor.ratio,m.compression,at);
    sweep(compressor.threshold,m.compression,at,x=>-12-x*1.35);
    sweep(repeat.frequency,m.repeat,at);
    sweep(echo.gain,m.echo,at);
    sweep(bass.gain,m.bass,at);
    sweep(drive.gain,m.drive,at);
    sweep(space.gain,m.room,at);
    sweep(rooms[0],m.space,at,x=>Math.cos(x*Math.PI/2));
    sweep(rooms[1],m.space,at,x=>Math.sin(x*Math.PI/2));
    const performance=bar.fx.performance;
    const distance=performance?.distance??0;
    diffuse.frequency.setTargetAtTime(4800-2200*distance,at,.08);
    sweep(reflections[0],m.space,at,x=>wallTime(x,distance));
    sweep(reflections[1],m.space,at,x=>.005+.027*x+.006*distance);
    sweep(delay.delayTime,m.delay,at);
    sweep(feedback.gain,m.feedback,at);
    expression.forEach((node,i)=>sweep(node.gain,m["level"+i],at));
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
    const reed=bar.fx.reed;
    const cuts=masking(bar.events,bar.roles,performance?.listening);
    for(const [index,event] of bar.events.entries()) {
      const elapsed=event.beat*beat;
      note(event,at+elapsed,beat,{elapsed,performance,cut:cuts[index],reed:reed?.index==null || index===reed.index?reed:undefined,
        pan:m["pan"+event.voice],
        fm:read(m.fm,elapsed),ratio:read(m.ratio,elapsed),skin:read(m.skin,elapsed)});
    }
  }
  function release() {
    gate.disconnect();
    feedback.disconnect();
    rack.release();
    field?.close();
  }
  return {channels,play,field,tone:rack.tone,release};
}
