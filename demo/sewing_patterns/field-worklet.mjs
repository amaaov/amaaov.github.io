import { field } from "./field.mjs";

class SharedRoom extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    const controls=["width","breath","grains","resonance","float","tape","radio"];
    return [...controls.map(name=>({name,minValue:0,maxValue:1,automationRate:"k-rate"})),
      {name:"root",defaultValue:220,automationRate:"k-rate"}];
  }
  constructor(options) {
    super();
    this.render=field(sampleRate,options.processorOptions.seed);
    this.settings={};
    this.port.onmessage=()=>{ this.render=null; };
  }
  process([input,held],outputs,params) {
    if(!this.render) return false;
    for(const key in params) this.settings[key]=params[key][0];
    const [left,right]=outputs[0];
    this.render(input[0],input[1],held[0],left,right,this.settings.root,this.settings);
    return true;
  }
}

registerProcessor("shared-room",SharedRoom);
