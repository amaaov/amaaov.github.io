import assert from "node:assert/strict";

export function canonical(word) {
  let best = word;
  for (let i=0; i<word.length; i++) {
    const rotation = word.slice(i)+word.slice(0,i);
    const order = [...new Set(rotation)];
    const named = rotation.replace(/./g,c=>order.indexOf(c)+1);
    if (named<best) best=named;
  }
  return best;
}

function classify(words) {
  const starts = new Map();
  for (const word of words) {
    const key = canonical(word);
    starts.set(key,(starts.get(key) ?? 0)+1);
  }
  const classes = [...starts].map(([word,starts])=>({word,starts}));
  return {roots:words.length,classes};
}

const digits = bits => Array.from(bits,b=>32-Math.clz32(b)).join("");

export function optimalSeven() {
  // The five frequent labels form the core. Name the first repeated
  // quadruple 1234, the remaining core label 5, and the outsiders in order.
  const word = new Uint8Array(43), used = new Uint8Array(128);
  const remaining = new Uint8Array(128), words = [];
  word.set([1,2,4,8]);
  for (const bit of [1,2,4,8,16,32,64]) remaining[bit] = bit===16 ? 6 : 5;
  used[15]=used[14]=1;
  function extend(i,tail,choices,extras) {
    if (i===43) {
      words.push(digits(word.subarray(0,40)));
      return;
    }
    const possible = i>=40 ? word[i-40] : choices;
    for (let bits=possible & ~tail; bits; bits &= bits-1) {
      const bit = bits & -bits;
      if (i<40 && !remaining[bit]) continue;
      const large = tail | bit, small = large ^ word[i-3];
      if (used[large] >= (large & 96 ? 1 : 2)) continue;
      const cost = Number(used[small]>0);
      if (cost && (!extras || (small & 96) || used[small]>=3)) continue;
      word[i]=bit;
      if (i<40) remaining[bit]--;
      used[large]++;
      used[small]++;
      extend(i+1,small,bit===32 ? 127 : choices,extras-cost);
      used[small]--;
      used[large]--;
      if (i<40) remaining[bit]++;
    }
  }
  extend(4,14,63,5);
  return classify(words);
}

export function symmetricNine(moving) {
  assert.ok(moving===7 || moving===9);
  const length = 126/moving;
  const word = new Uint16Array(length+4), words = [];
  const used = new Uint8Array(512);
  const last = 1<<(moving-1);
  const shift = bit => bit>last ? bit : bit===last ? 1 : bit*2;
  const orbit = Array.from({length:512},(_,mask)=>{
    let least = mask;
    for (let i=1;i<moving;i++) {
      let next=0;
      for (let bits=mask; bits; bits &= bits-1) next |= shift(bits & -bits);
      mask=next;
      least=Math.min(least,mask);
    }
    return least;
  });
  function extend(i,tail) {
    if (i===length+4) {
      const block = word.slice(0,length);
      let spelling = "";
      for (let j=0;j<moving;j++) {
        spelling+=digits(block);
        for (let k=0;k<length;k++) block[k]=shift(block[k]);
      }
      words.push(spelling);
      return;
    }
    // Rotate to a moving label and name it 1. Include the next seam.
    const possible = i>=length ? shift(word[i-length]) : i ? 511 : 1;
    for (let bits=possible & ~tail; bits; bits &= bits-1) {
      const bit=bits & -bits;
      word[i]=bit;
      const large=tail | bit;
      if (i<4) {
        extend(i+1,large);
        continue;
      }
      const small=large ^ word[i-4];
      const a=orbit[large], b=orbit[small];
      if (used[a] || used[b]) continue;
      used[a]=used[b]=1;
      extend(i+1,small);
      used[a]=used[b]=0;
    }
  }
  extend(0,0);
  return classify(words);
}
