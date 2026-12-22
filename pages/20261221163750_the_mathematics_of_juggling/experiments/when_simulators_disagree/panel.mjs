export const engines=["Juggling Lab","gswap","JMLib","Juggling Tools","Holding Topology","FM-1"];

// Sort complete binary histories once per cycle. A new permutation at each frame
// would make an exchange indistinguishable from an uninterrupted hold.
export function histories(flags) {
  const tracks=flags[0].map((_,i)=>flags.map(row=>Number(row[i])).join("")).sort().reverse();
  return flags.map((_,t)=>tracks.map((track,i)=>track[t]==="1" ? "ABCDE"[i] : "").join(""));
}

export function classify(groups) {
  return engines.map(name=>{
    const row=groups.find(group=>group.engines.includes(name));
    if (!row?.slots.length || row.slots.length>30 || row.held.length!==4*row.slots.length)
      throw new Error("Incomplete recording");
    return row;
  });
}

export function compare(rows,reference,mode) {
  const beats=rows.map(row=>row.slots.length);
  function gcd(a,b) { return b ? gcd(b,a%b) : a; }
  const period=beats.reduce((a,b)=>a/gcd(a,b)*b);
  if (!period || period>30) throw new RangeError("Outside the recorded period range");
  const length=4*period;
  const values=rows.map(({slots,held})=>Array.from({length},(_,i)=>{
    if (mode==="held") return held[i%held.length];
    const slot=slots[Math.floor(i/4)%slots.length];
    return mode==="throws" ? slot.replaceAll("H","") : slot;
  }));
  const agree=values.map(row=>row.every((value,i)=>value===values[reference][i]));
  return {length,values,agree};
}
