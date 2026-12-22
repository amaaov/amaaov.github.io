// Only the two proven minimum lengths. Enumerate with the start fixed,
// naming balls by first appearance. The six-ball run is for offline use.
export function enumerateEven(n,missing,visit) {
  if (![4,6].includes(n) || ![n/2,n/2+1].includes(missing)) throw new RangeError("Unsupported layers");
  const length=n===4?8:24;
  const sets=n===4?[0,4,6,4]:[0,6,15,20,15];
  const letters=[], frequency=Array(n).fill(0);
  const visits=new Uint8Array(1<<n);
  function extend(i,tail,names,largeRepeats,smallRepeats) {
    if (i===length+missing-1) {
      visit(letters.slice(0,length).map(x=>Math.log2(x)+1).join(""));
      return;
    }
    for (let label=0;label<Math.min(n,names+1);label++) {
      const bit=1<<label;
      if (tail&bit) continue;
      if (i>=length ? letters[i-length]!==bit : frequency[label]===length/n) continue;
      letters[i]=bit;
      const next=Math.max(names,label+1);
      const large=tail|bit;
      if (i<length) frequency[label]++;
      if (i<missing-1) {
        extend(i+1,large,next,largeRepeats,smallRepeats);
      } else {
        const small=large^letters[i-missing+1];
        const leftLarge=largeRepeats-Number(visits[large]>0);
        const leftSmall=smallRepeats-Number(visits[small]>0);
        if (leftLarge>=0 && leftSmall>=0) {
          visits[large]++;
          visits[small]++;
          extend(i+1,small,next,leftLarge,leftSmall);
          visits[large]--;
          visits[small]--;
        }
      }
      if (i<length) frequency[label]--;
    }
  }
  extend(0,0,0,length-sets[missing],length-sets[missing-1]);
}
