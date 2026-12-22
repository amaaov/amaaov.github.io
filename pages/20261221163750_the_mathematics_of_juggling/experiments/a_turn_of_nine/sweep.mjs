const seed = "125643815942675948";

export function sweep(shift) {
  if (!Number.isInteger(shift) || shift<0 || shift>6) throw new RangeError();
  const word = Array.from({length:7},(_,i)=>
    seed.replace(/[1-7]/g,c=>(Number(c)-1+i*shift)%7+1)).join("");
  const fours = new Set(), fives = new Map(), windows = [];
  let invalid=0, collision, duplicate;
  for (let i=0;i<word.length;i++) {
    const sequence=(word+word).slice(i,i+5);
    const small=[...sequence.slice(1)].sort().join("");
    const large=[...sequence].sort().join("");
    if (new Set(small).size===4) fours.add(small);
    const valid=new Set(large).size===5;
    windows.push({sequence,small,large,valid,previous:fives.get(large)});
    if (!valid) {
      invalid++;
      collision ??= i;
    } else if (fives.has(large)) {
      duplicate ??= i;
    } else {
      fives.set(large,i);
    }
  }
  return {word,windows,fours:fours.size,fives:fives.size,invalid,problem:collision ?? duplicate};
}

export const ninePath = sweep(1).windows.flatMap(({large,sequence})=>{
  const missing=[...large].reduce((mask,c)=>mask | (1<<(Number(c)-1)),0);
  const held=511 ^ missing;
  return [held,held | (1<<(Number(sequence[0])-1))];
});
