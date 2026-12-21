import assert from "node:assert/strict";

const size = mask => mask.toString(2).split("1").length - 1;
const count = n => ({3:3, 5:10, 7:35, 9:126})[n];

export function analyseWalk(n, path) {
  assert.ok(count(n) && path.length);
  const all = (1 << n) - 1;
  let deadline = 0;
  for (const [t,mask] of path.entries()) {
    assert.ok(Number.isInteger(mask) && mask > 0 && mask < all);
    assert.equal(Math.abs(n - 2*size(mask)),1,"middle levels");
    assert.equal(size(mask ^ path[(t+1)%path.length]),1,"edge");
  }
  const states = new Set(path).size;
  assert.equal(states,2*count(n),"cover");
  for (let start=0; start<path.length; start++) {
    let seen = path[start], wait = 0;
    while (seen !== all) seen |= path[(start + ++wait)%path.length];
    deadline = Math.max(deadline,wait);
  }
  return {period:path.length,states,deadline};
}

export function fromCatches(n, word) {
  assert.ok(count(n) && word.length && [...word].every(c=>c>="1" && c<=String(n)));
  const path = [], all = (1<<n)-1;
  for (let i=0; i<word.length; i++) {
    let missing = 0;
    for (let j=0; j<(n+1)/2; j++) {
      const bit = 1 << (Number(word[(i+j)%word.length])-1);
      assert.ok(!(missing & bit),"window");
      missing |= bit;
    }
    const before = all ^ missing;
    path.push(before, before | (1 << (Number(word[i])-1)));
  }
  return path;
}

// One rooted word per renaming. With r+1 excess windows we also rotate
// to an excess (r+1)-set, so that count needs a separate interpretation.
export function search(n, half) {
  const r = (n-1)/2, extra = half-count(n);
  assert.ok(count(n) && Number.isInteger(extra) && extra>=0 && extra<=r+1);
  if (extra && extra<=r) return {half,solutions:0,reason:"incidence bound"};
  const anchored = n===7 && extra === r+1;
  const core = (1<<(r+1))-1;
  const word = new Int32Array(half+r), used = new Uint8Array(1<<n);
  let nodes=0, solutions=0, example;
  function extend(i, tail, labels, budget) {
    nodes++;
    if (i===half+r) {
      if (anchored && used[core]<2) return;
      solutions++;
      example ??= Array.from(word.slice(0,half),b=>32-Math.clz32(b)).join("");
      return;
    }
    // Append the first r symbols again to count each cyclic window once.
    let possible = i>=half ? word[i-half] : (1<<Math.min(n,labels+1))-1;
    if (anchored && i<=r) possible=1<<i;
    for (let bits=possible & ~tail; bits; bits &= bits-1) {
      const bit = bits & -bits;
      word[i] = bit;
      const large = tail | bit;
      const next = labels + Number(bit === 1<<labels);
      if (i<r) {
        extend(i+1,large,next,budget);
        continue;
      }
      const small = large ^ word[i-r];
      const cost = Number(used[large]>0) + Number(used[small]>0);
      if (cost>budget) continue;
      if (anchored && ((used[large] && large!==core) || (used[small] && (small & ~core)))) continue;
      used[large]++;
      used[small]++;
      extend(i+1,small,next,budget-cost);
      used[large]--;
      used[small]--;
    }
  }
  extend(0,0,0,2*extra);
  return {half,nodes,solutions,example};
}
