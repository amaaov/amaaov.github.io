import assert from "node:assert/strict";

// Each vertex represents a whole orbit of missing sets under the block shift.
function graph(permutation) {
  const change = new Uint16Array(512), orbit = new Uint16Array(512);
  for (let mask=1;mask<512;mask++) {
    for (let i=0;i<9;i++) if (mask & (1<<i)) change[mask] |= 1<<(Number(permutation[i])-1);
  }
  const adjacent = Array(512);
  let length=0;
  for (let mask=1;mask<512;mask++) {
    const size = mask.toString(2).split("1").length-1;
    if (orbit[mask] || (size!==4 && size!==5)) continue;
    if (size===4) length++;
    let next=mask;
    do {
      orbit[next]=mask;
      next=change[next];
    } while (next!==mask);
  }
  for (let v=1;v<512;v++) {
    if (orbit[v]!==v) continue;
    const neighbors = new Set();
    for (let i=0;i<9;i++) {
      const other = orbit[v^(1<<i)];
      if (other) neighbors.add(other);
    }
    adjacent[v]=[...neighbors];
  }
  return {change,orbit,adjacent,length};
}

export function anchored(permutation) {
  const triples = permutation==="231564897";
  assert.ok(triples || permutation==="234567189");
  const {change,orbit,adjacent,length}=graph(permutation);
  assert.equal(length,triples ? 42 : 18);
  const used=new Uint8Array(512), degree=new Uint8Array(512);
  adjacent.forEach((list,v)=>{degree[v]=list.length});
  const letters=new Uint16Array(length+4);
  const words=[];
  let nodes=0, blocks=0;

  // Remove interior vertices of the path. Every untouched vertex still
  // needs two different neighbors, including any available endpoints.
  function remove(v) {
    const list=adjacent[v];
    let valid=true;
    for (let j=0;j<list.length;j++) {
      const u=list[j];
      if (--degree[u]<2 && !used[u]) valid=false;
    }
    return valid;
  }
  function restore(v) {
    const list=adjacent[v];
    for (let j=0;j<list.length;j++) degree[list[j]]++;
  }

  function extend(i,tail,alphabet) {
    nodes++;
    if (i===length) blocks++;
    if (i===length+4) {
      let word="";
      for (let row=0;row<126/length;row++) {
        for (let j=0;j<length;j++) {
          let bit=letters[j];
          for (let k=0;k<row;k++) bit=change[bit];
          word+=32-Math.clz32(bit);
        }
      }
      words.push(word);
      return;
    }
    const available=i<length ? alphabet : change[letters[i-length]];
    for (let bits=available & ~tail;bits;bits &= bits-1) {
      const bit=bits & -bits;
      const full=tail|bit, next=full^letters[i-4];
      const high=orbit[full], low=orbit[next];
      const closing=i===length+3;
      if (used[high] || (closing ? low!==15 : used[low])) continue;
      letters[i]=bit;
      used[low]=used[high]=1;
      const previous=orbit[tail];
      const highOk=remove(high);
      if (previous===15 || remove(previous)) {
        if (highOk) extend(i+1,next,bit===64 ? 511 : alphabet);
      }
      if (previous!==15) restore(previous);
      restore(high);
      used[high]=0;
      if (!closing) used[low]=0;
    }
  }

  // Every full tour visits 1234. In the triple case rotate names within
  // 123 and 789 so their first appearances are 1 and 7 respectively.
  function begin(i,left) {
    if (i===4) {
      used[15]=1;
      extend(4,15,triples ? 127 : 511);
      return;
    }
    for (let bits=left;bits;bits &= bits-1) {
      const b=bits & -bits;
      if (triples && (left&7)===7 && b!==1 && b!==8) continue;
      letters[i]=b;
      begin(i+1,left^b);
    }
  }
  begin(0,15);
  return {nodes,blocks,words};
}
