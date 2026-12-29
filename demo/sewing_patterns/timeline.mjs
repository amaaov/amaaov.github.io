export function clock(seconds) {
  const whole=Math.floor(seconds),minutes=Math.floor(whole/60);
  const two=value=>String(value).padStart(2,"0");
  return (minutes<60?"":Math.floor(minutes/60)+":")+two(minutes%60)+":"+two(whole%60);
}

// Only the frontier advances the stateful composer. Retain scores, never PCM.
export function timeline(write) {
  const bars=[];
  let first=0,cursor=0,seconds=0;
  function take() {
    if(cursor===first+bars.length) {
      const bar=write();
      bars.push({bar,seconds,index:cursor});
      seconds+=bar.duration;
      if(bars.length>128) {
        bars.shift();
        first++;
      }
    }
    return bars[cursor++-first];
  }
  return {
    take,
    get first() { return first; },
    get replaying() { return cursor<first+bars.length; },
    jump(index,step) {
      const target=Math.max(first,index+step);
      while(cursor<target) take();
      cursor=target;
    }
  };
}
