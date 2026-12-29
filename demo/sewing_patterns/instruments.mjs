import { texture } from "./genre-laws.mjs";
import { partials, resonate } from "./materials.mjs";
import { read } from "./faders.mjs";
import { clarinet, rate } from "./clarinet.mjs";
import { percussion } from "./percussion.mjs";
import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";

export function noise(context,seed,seconds=1,channels=1) {
  const random=seededRandom(seed);
  const buffer=context.createBuffer(channels,Math.ceil(context.sampleRate*seconds),context.sampleRate);
  for(let i=0;i<channels;i++) {
    const data=buffer.getChannelData(i);
    for(let j=0;j<data.length;j++) data[j]=2*random()-1;
  }
  return buffer;
}

// Follow the center's motion between the two written pan positions.
// The endpoints also include chord spread, stereo width and individual sway.
function panNote(param,e,start,span,{pan,elapsed},joined=false) {
  const tie=joined?Math.min(span,.06):0;
  if(joined) param.linearRampToValueAtTime(e.pan,start+tie);
  else param.setValueAtTime(e.pan,start);
  const position=t=>Math.max(-1,Math.min(1,e.pan+e.drift*t));
  if(pan && e.drift) {
    const from=read(pan,elapsed),delta=read(pan,elapsed+span)-from;
    if(Math.abs(delta)>1e-6) {
      for(let i=1;i<pan.points.length;i++) {
        const t=pan.span*i/(pan.points.length-1)-elapsed;
        if(t>tie && t<span) param.linearRampToValueAtTime(position((pan.points[i]-from)/delta),start+t);
      }
    }
  }
  param.linearRampToValueAtTime(position(1),start+span);
}

export function reedSource(ctx,hz,span,event,seed,fx) {
  const samples=clarinet(hz,span,event,seed,fx.fm,fx.reed);
  const source=ctx.createBufferSource();
  source.buffer=ctx.createBuffer(1,samples.length,rate);
  source.buffer.copyToChannel(samples,0);
  return source;
}

export function instruments(ctx,channels,seed) {
  const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials));
  const base=[0,1,.28,.16,.045,.02],padWave=wave(base);
  let current,pad=padWave,hiss,pulse;
  function projection(e,start,source,fx) {
    if(!fx.cut?.depth && !e.sustain) return source.connect(channels[e.voice]);
    const filter=ctx.createBiquadFilter();
    filter.type="peaking";
    filter.frequency.value=Math.min(.45*ctx.sampleRate,fx.cut?.hz || 440);
    filter.Q.value=1.2;
    filter.gain.setValueAtTime(-(fx.cut?.depth??0),start);
    source.connect(filter).connect(channels[e.voice]);
    return filter;
  }
  const bass=wave([0,1,.32,.11,.025]);
  const strike=percussion(ctx);
  // Extend a sounding oscillator one bar at a time. Every bar schedules
  // its release in case the next one changes pitch or exits the passage.
  const held=new Map();
  function sustain(e,start,span,hz,fx) {
    const key=e.voice+":"+e.offset,end=start+span;
    const from=e.technique==="Glide" && e.from!=null?e.from:e.note;
    let part=held.get(key);
    const level=e.level*(e.voice===1?.31:.11);
    if(!part || Math.abs(part.end-start)>.00001 || part.note!==from) {
      const osc=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
      osc.setPeriodicWave(e.voice===1?bass:pad);
      osc.connect(gain).connect(pan);
      const filter=projection(e,start,pan,fx);
      gain.gain.setValueAtTime(0,start);
      osc.start(start);
      part={osc,filter,gain:gain.gain,pan:pan.pan};
      held.set(key,part);
    } else {
      part.gain.cancelScheduledValues(start);
      part.filter.gain.setTargetAtTime(-(fx.cut?.depth??0),start,.02);
      if(fx.cut?.depth) part.filter.frequency.setTargetAtTime(Math.min(.45*ctx.sampleRate,fx.cut.hz),start,.02);
    }
    part.osc.frequency.setValueAtTime(440*2**((from-69)/12),start);
    part.osc.frequency.exponentialRampToValueAtTime(hz,start+span*.85);
    part.gain.linearRampToValueAtTime(level,start+.14);
    part.gain.setValueAtTime(level,end);
    part.gain.linearRampToValueAtTime(0,end+.22);
    panNote(part.pan,e,start,span,fx,part.end!==undefined);
    part.osc.stop(end+.24);
    part.end=end;
    part.note=e.note;
  }
  return (e,start,beat,fx)=>{
    const {technique,touch}=e;
    const span=e.length*beat;
    const hz=440*2**((e.note-69)/12);
    if(!e.voice && current!==fx.performance) {
      current=fx.performance;
      pad=current?.amount?wave(partials(base,current)):padWave;
    }
    if(e.sustain && ["Cloud","Round","Glide"].includes(technique)) return sustain(e,start,span,hz,fx);
    const stereo=ctx.createStereoPanner();
    panNote(stereo.pan,e,start,span,fx);
    projection(e,start,stereo,fx);
    if(e.voice>=1 && e.voice<=3) resonate(ctx,stereo,e,hz,start,span,fx);

    function envelope(source,peak,attack,hold,end) {
      const gain=ctx.createGain(),p=gain.gain;
      const amp=peak*e.level;
      p.setValueAtTime(0,start);
      p.linearRampToValueAtTime(amp,start+attack);
      if(hold>attack) p.linearRampToValueAtTime(amp*.86,start+hold);
      p.exponentialRampToValueAtTime(.00001,start+end);
      p.linearRampToValueAtTime(0,start+end+.01);
      source.connect(gain).connect(stereo);
    }
    function tone(waveform,pitch,peak,attack,hold,end,depth=0) {
      const osc=ctx.createOscillator();
      if(waveform) osc.setPeriodicWave(waveform);
      osc.frequency.setValueAtTime(pitch,start);
      // Index decays with the strike. Modulation frequency tracks the played note.
      if(depth && fx.fm) {
        const mod=ctx.createOscillator(),index=ctx.createGain();
        mod.frequency.value=pitch*fx.ratio;
        index.gain.setValueAtTime(pitch*fx.fm*depth*touch,start);
        index.gain.setTargetAtTime(0,start+attack,.11+.14*hold);
        mod.connect(index).connect(osc.frequency);
        mod.start(start);
        mod.stop(start+end+.02);
      }
      envelope(osc,peak,attack,hold,end);
      osc.start(start);
      osc.stop(start+end+.02);
      return osc;
    }
    switch(e.voice) {
      case 0:
        if(e.noise || e.chip) {
          const amount=(p,c,n)=>texture(p,c,n,e.noise,e.chip);
          const end=span+.09,hold=span*.9;
          if(e.noise) {
            const source=ctx.createBufferSource();
            source.buffer=hiss??=noise(ctx,seed,2);
            source.loop=true;
            envelope(source,amount(0,0,.14),.008,hold,end);
            source.start(start,touch);
            source.stop(start+end+.02);
          }
          if(e.chip && e.noise<1) {
            pulse??=wave([0,1,0,1/3,0,.2,0,1/7,0,1/9]);
            tone(pulse,hz,amount(0,.085,0),.005,hold,end);
          }
          if(e.chip<1 && e.noise<1) tone(pad,hz,amount(.085,0,0),.014,hold,end,.6);
        } else if(e.length<1) tone(pad,hz,.085,.014,0,span*1.65,.6);
        else if(technique==="Broken") tone(pad,hz,.10,.043,.16,span+1.1,1.3);
        else for(const side of [-1,1])
          tone(pad,hz*(1+side*(.0007+touch*.003)),.049,.65,span*.74,span+1.75,.4);
        break;
      case 1: {
        const pluck=technique==="Pluck",glide=technique==="Glide";
        const osc=tone(bass,hz,(pluck?.46:.39)*(1-.25*(fx.performance?.amount??0)),pluck?.005:.028,pluck?0:span*.54,span+.19,pluck?.72:.22);
        osc.detune.setValueAtTime(glide?-190:pluck?51:15,start);
        osc.detune.linearRampToValueAtTime(0,start+(glide?.24:.057));
        break;
      }
      case 2:
        strike(e,start,fx,stereo);
        if(technique==="Harmonics") {
          tone(null,hz*2.002,.097,.007,0,1.95,1.1);
          tone(null,hz*2.994,.053,.013,0,1.35,.61);
        }
        break;
      case 3:
        strike(e,start,fx,stereo);
        if(e.kick && technique==="Bass") {
          const kick=tone(null,154,.35,.004,.046,.33);
          kick.frequency.exponentialRampToValueAtTime(52,start+.067);
        }
        break;
      case 4: {
        const source=reedSource(ctx,hz,span,e,seed,fx);
        source.connect(stereo);
        source.start(start);
        break;
      }
    }
  };
}
