import { peakScale } from "./field-laws.mjs";

export const controls={
  depth:["Depth",60],width:["Spread",95],breath:["Breathing",65],
  grains:["Grains",18],resonance:["Resonators",24],tape:["Tape",20],
  float:["Pitch drift",24],radio:["Radio haze",0]
};

export function peaks(bins,rate) {
  const tones=[],step=rate/(2*bins.length);
  for(let i=1;i<bins.length-1;i++) {
    const db=bins[i],a=bins[i-1],b=bins[i+1];
    if(db< -72 || db<=a || db<b) continue;
    const shift=Number.isFinite(a+b)?.5*(a-b)/(a-2*db+b):0;
    const hz=(i+shift)*step;
    if(hz>=90 && hz<=6200) tones.push({hz,gain:2*10**(db/20)});
  }
  tones.sort((a,b)=>b.gain-a.gain);
  tones.length=Math.min(12,tones.length);
  const scale=peakScale(tones.reduce((sum,t)=>sum+t.gain,0));
  for(const tone of tones) tone.gain*=scale;
  return tones;
}

export async function loadField(ctx) {
  await ctx.audioWorklet.addModule(new URL("./field-worklet.mjs",import.meta.url));
}

export function stereo(ctx,send,bus,seed,failed) {
  const node=new AudioWorkletNode(ctx,"shared-room",{
    numberOfInputs:2,outputChannelCount:[2],processorOptions:{seed}
  });
  const analyser=ctx.createAnalyser(),level=ctx.createGain();
  analyser.fftSize=4096;
  analyser.smoothingTimeConstant=0;
  level.gain.value=0;
  send.connect(analyser).connect(node);
  node.connect(level).connect(bus);
  node.onprocessorerror=failed;

  let stop;
  function release() {
    stop?.();
    stop=undefined;
  }
  function hold() {
    const bins=new Float32Array(analyser.frequencyBinCount);
    analyser.getFloatFrequencyData(bins);
    const tones=peaks(bins,ctx.sampleRate);
    if(!tones.length) return false;
    release();
    const voices=tones.map(({hz,gain})=>{
      const osc=ctx.createOscillator(),amp=ctx.createGain();
      osc.frequency.value=hz;
      amp.gain.value=0;
      amp.gain.setTargetAtTime(gain,ctx.currentTime,.12);
      osc.connect(amp).connect(node,0,1);
      osc.start();
      return {osc,amp};
    });
    stop=()=>{
      for(const {osc,amp} of voices) {
        amp.gain.setTargetAtTime(0,ctx.currentTime,.06);
        osc.stop(ctx.currentTime+.5);
      }
    };
    return true;
  }
  return {
    hold,release,
    tune(bar,at) {
      node.parameters.get("root").setValueAtTime(440*2**((bar.tonic-57)/12),at);
    },
    adjust(settings) {
      for(const key of Object.keys(controls)) {
        const param=key==="depth"?level.gain:node.parameters.get(key);
        param.setTargetAtTime(settings[key],ctx.currentTime,.04);
      }
    },
    close() {
      release();
      node.onprocessorerror=null;
      node.port.postMessage("stop");
      node.disconnect();
    }
  };
}
