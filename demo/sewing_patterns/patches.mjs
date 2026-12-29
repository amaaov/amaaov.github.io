// Filter the send and apply EQ after the returns join the dry mix.
// This keeps EQ boosts out of the feedback paths.
export const patches={
  "Off":"The score’s own delay and reverb stay on.",
  "Tape slap":"A short, saturated repeat with a little pitch drift.",
  "Cross stitch":"Darker repeats bounce between left and right.",
  "Drift":"Two slow, uneven echoes overlap and detune."
};

export function colour(ctx,send,bus,{gain,filter,saturate}) {
  const low=filter("lowshelf",120),mid=filter("peaking",900),high=filter("highshelf",3600);
  mid.Q.value=1;
  low.connect(mid).connect(high);
  const returns=new Map(),sources=[],loops=[];
  function make(name) {
    const tape=name==="Tape slap",slow=name==="Drift";
    const input=filter("highpass",tape?150:230),level=gain(0);
    send.connect(input);
    level.connect(bus);
    function tap(source,seconds,frequency,depth) {
      const delay=ctx.createDelay(seconds+.05);
      delay.delayTime.value=seconds;
      if(depth) {
        const lfo=ctx.createOscillator();
        lfo.frequency.value=frequency;
        lfo.connect(gain(depth)).connect(delay.delayTime);
        lfo.start();
        sources.push(lfo);
      }
      source.connect(delay);
      return delay.connect(filter("lowpass",slow?2400:3400));
    }
    if(tape) {
      tap(input.connect(saturate(4,.32)),.104,1.3,.0009).connect(level);
    } else {
      const split=ctx.createChannelSplitter(2),pair=ctx.createChannelMerger(2);
      input.connect(split);
      const feeds=[gain(),gain()];
      feeds.forEach((feed,i)=>{
        split.connect(feed,i);
        const seconds=slow?[1.37,2.11]:[.31,.47];
        const repeat=tap(feed,seconds[i],i?.073:.109,slow?.009:0);
        repeat.connect(pair,0,i);
        const feedback=gain(slow?.55:.42);
        repeat.connect(feedback).connect(feeds[1-i]);
        loops.push(feedback);
      });
      pair.connect(level);
    }
    return level.gain;
  }
  let initial=true;
  function tone({patch,amount,low:bass,mid:body,focus,high:air}) {
    const move=(param,value)=>{
      if(initial) param.value=value;
      else param.setTargetAtTime(value,ctx.currentTime,.018);
    };
    if(patch!=="Off" && !returns.has(patch)) returns.set(patch,make(patch));
    for(const [name,param] of returns) move(param,name===patch?amount:0);
    move(low.gain,bass);
    move(mid.gain,body);
    move(mid.frequency,focus);
    move(high.gain,air);
    initial=false;
  }
  function release() {
    for(const source of sources) source.stop();
    for(const loop of loops) loop.disconnect();
  }
  return {low,high,tone,release};
}
