function gcd(a,b) {
  while (b) [a,b]=[b,a%b];
  return a;
}

export function multipliers(n) {
  const values=[];
  for (let a=1;a<n;a++) if (gcd(n,a*(a+1))===1) values.push(a);
  return values;
}

export function original(n,a) {
  return Array.from({length:n},(_,i)=>a*i%n);
}

export function edits(n,a) {
  const rows=[], base=original(n,a);
  if (!multipliers(n).includes(a)) return rows;
  const step=n/gcd(n,a*a+a+1);
  // Start at the smallest of the three changed beats to count each cycle once.
  for (let i=0;i<n;i++) for (let d=step;d<n;d+=step) {
    const j=(i+d)%n, k=(i+(a+1)*d)%n;
    if (i<j && i<k) {
      const row=base.slice();
      [row[i],row[j],row[k]]=[base[j],base[k],base[i]];
      rows.push(row);
    }
  }
  return rows;
}

export function exposure(rates,phase,horizon,duty=1/3) {
  // Intersect streams of held intervals, advancing the earliest ending one.
  const offsets=rates.map(()=>0), cycle=rates.map(()=>0);
  offsets[rates.length-1]=phase;
  let total=0;
  while (true) {
    let first=0, last=horizon, earliest=-1;
    for (let i=0;i<rates.length;i++) {
      const start=(cycle[i]-offsets[i])/rates[i];
      first=Math.max(first,start);
      const end=start+duty/rates[i];
      if (end<last) {
        last=end;
        earliest=i;
      }
    }
    total+=Math.max(0,last-first);
    if (earliest===-1 || first>=horizon) return total/horizon;
    cycle[earliest]++;
  }
}

export function signShares([a,b,c],phase,horizon,duty) {
  if (duty===0) return [1,0,0];
  if (duty===1) return [0,0,1];
  const time=(rates,shift=0)=>exposure(rates,shift,horizon,duty);
  // q - choose(q,2) is the mixed indicator for exactly three balls.
  const mixed=time([a])+time([b])+time([c],phase)-time([a,b])-time([a,c],phase)-time([b,c],phase);
  const held=time([a,b,c],phase);
  return [1-mixed-held,mixed,held].map(x=>Math.max(0,Math.min(1,x)));
}

export const witnesses={
  9:[0,1,5,3,4,8,6,7,2],
  11:[0,1,3,5,6,4,8,10,7,9,2]
};

export function alternatives(base) {
  const rows=[], n=base.length;
  for (let i=0;i<n;i++) for (let j=i+1;j<n;j++) {
    const k=(j+base[j]-base[i]+n)%n;
    if (k<=i || base[k] !== (i+base[i]-j+n)%n) continue;
    const row=base.slice();
    [row[i],row[j],row[k]]=[base[j],base[k],base[i]];
    rows.push(row);
  }
  return rows;
}

function ratio(a,b) {
  const d=gcd(a,b);
  return d===b ? String(a/b) : a/d+"/"+b/d;
}

export function sumClock(m,choice) {
  const turns=[0,60-m,(120-m)%120];
  const areas=[
    2*(m*m+Math.max(0,2*m-60)**2),
    Math.max(0,3*m-60)**2,
    m<=40 ? 3*m*m : 4*(3600-180*m+3*m*m)
  ];
  const mixed=12*m*(60-m);
  return {mixed:ratio(mixed,14400),free:ratio(14400-mixed-areas[choice],14400),
          fraction:ratio(areas[choice],14400),offset:turns[choice]/120,
          labels:turns.map(t=>ratio(t,120)),duty:ratio(m,60)};
}

export function erasedTriples(base,rows) {
  const hidden=rows.map(row=>row.map((h,i)=>h===base[i]?0:1).join(""));
  return new Set(hidden).size;
}
