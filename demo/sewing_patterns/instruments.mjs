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

export function instruments(ctx,channels,seed) {
  const air=noise(ctx,seed,3);
  const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials));
  const pad=wave([0,1,.28,.16,.045,.02]);
  const reed=wave([0,1,.045,.55,.04,.22,.025,.095,.013,.04]);
  const bass=wave([0,1,.32,.11,.025]);
  const strike=percussion(ctx);
  return (e,start,beat,fx)=>{
    const {technique,touch}=e;
    const span=e.length*beat;
    const hz=440*2**((e.note-69)/12);
    const stereo=ctx.createStereoPanner();
    stereo.pan.setValueAtTime(e.pan,start);
    stereo.pan.linearRampToValueAtTime(Math.max(-1,Math.min(1,e.pan+e.drift)),start+span);
    stereo.connect(channels[e.voice]);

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
    function breath(center,amp,end) {
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
      source.buffer=air;
      filter.type="bandpass";
      filter.frequency.value=center;
      filter.Q.value=1.1;
      source.connect(filter);
      envelope(filter,amp,.008,0,end);
      source.start(start,touch*.6,end+.02);
    }
    switch(e.voice) {
      case 0:
        if(e.length<1) tone(pad,hz,.085,.014,0,span*1.65,.6);
        else if(technique==="Broken") tone(pad,hz,.10,.043,.16,span+1.1,1.3);
        else for(const side of [-1,1])
          tone(pad,hz*(1+side*(.0007+touch*.003)),.049,.65,span*.74,span+1.75,.4);
        break;
      case 1: {
        const pluck=technique==="Pluck",glide=technique==="Glide";
        const osc=tone(bass,hz,pluck?.46:.39,pluck?.005:.028,pluck?0:span*.54,span+.19,pluck?.72:.22);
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
        break;
      case 4: {
        const tongue=technique==="Tongued",soft=technique==="Breathy";
        const length=span*(tongue?.61:soft?.96:1.15);
        const osc=tone(reed,hz,soft?.106:.133,Math.min(tongue?.014:.116,length*.38),
          length*.81,length+.24,tongue?.85:.38);
        osc.detune.setValueAtTime(-9,start);
        osc.detune.linearRampToValueAtTime(0,start+.105);
        const vibrato=ctx.createOscillator(),depth=ctx.createGain();
        vibrato.frequency.value=4.1+1.7*touch;
        depth.gain.setValueAtTime(0,start);
        depth.gain.linearRampToValueAtTime(3+9*touch,start+.39);
        vibrato.connect(depth).connect(osc.detune);
        vibrato.start(start);
        vibrato.stop(start+length+.26);
        breath(1250+touch*1150,soft?.072:.022,length+.06);
        break;
      }
    }
  };
}
