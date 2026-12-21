import assert from "node:assert/strict";

export function completions(pattern,triple) {
  assert.match(pattern,/^[1-9]{126}$/);
  assert.match(triple,/^[1-9]{3}$/);
  assert.equal(new Set(triple).size,3);
  const free = [...triple].reduce((mask,c)=>mask^(1<<(c-1)),511);
  const fixed = Array.from(pattern,c=>triple.includes(c) ? 1<<(c-1) : 0);
  const word = new Uint16Array(130), used = new Uint8Array(512);
  const frequency = new Uint8Array(512);
  const solutions=[];
  let nodes=0;
  function extend(i,tail,available) {
    nodes++;
    if (i===130) {
      solutions.push(Array.from(word.subarray(0,126),bit=>32-Math.clz32(bit)).join(""));
      return;
    }
    const choices=i>=126 ? word[i-126] : fixed[i] || available;
    for (let bits=choices & ~tail;bits;bits &= bits-1) {
      const bit=bits & -bits;
      if (i<126 && frequency[bit]===14) continue;
      const full=tail|bit;
      const next=i<4 ? full : full^word[i-4];
      if (i>=4 && (used[full] || used[next])) continue;
      word[i]=bit;
      // Free names enter in first-occurrence order. The three fixed
      // labels can only appear in their prescribed positions.
      let choicesNext=available;
      if (i<126) {
        if (!frequency[bit] && (free&bit)) {
          const unused=free&~available;
          choicesNext|=unused & -unused;
        }
        frequency[bit]++;
      }
      if (i>=4) used[full]=used[next]=1;
      extend(i+1,next,choicesNext);
      if (i>=4) used[full]=used[next]=0;
      if (i<126) frequency[bit]--;
    }
  }
  extend(0,0,free & -free);
  return {nodes,solutions};
}
