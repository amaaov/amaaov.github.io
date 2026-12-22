import assert from "node:assert/strict";
import { scheduleEvents } from "../../../siteswap.js";
import { holdingFlagsAtTime } from "../../../schedule.js";
import { count, makeWord, notation, replayFrames } from "./packet_words.mjs";

function simulate(word,n) {
  const {events,period} = word;
  const source=notation(word);
  const frames=replayFrames(source,period);
  assert.equal(frames.ballCount,n);
  const run=2*period+1<=2000 ? scheduleEvents(source,true,period) : null;
  if(run) {
    assert.equal(run.ballCount,n);
    assert.equal(run.cycleLength,period);
    const route=e=>[e.beat,e.height,e.ball,e.fromHand,e.toHand,e.hold];
    const recorded=run.events.filter(e=>e.beat>=0 && e.beat<period);
    assert.deepEqual(recorded.map(route),frames.events.map(route));
  }
  const runs=Array.from({length:n},()=>[]);
  for(const e of frames.events) {
    assert.equal(e.fromHand,e.toHand);
    runs[e.ball].push([e.beat,e.height,e.fromHand]);
  }
  const route=xs=>JSON.stringify(xs);
  const ids=runs.map(route);
  const labels=Array.from({length:n},(_,i)=>{
    const expected=events.filter(e=>e.ball===i).map(e=>[e.beat,e.height,e.hand]);
    const id=ids.indexOf(route(expected));
    assert.ok(id>=0,"missing labelled route: "+route(expected));
    ids[id]=null;
    return id;
  });
  return {run,labels};
}

function measure(word,n,capacity,dwell) {
  const {events,period,mode} = word;
  const ticks=4*period;
  const hands=[new Uint32Array(ticks),new Uint32Array(ticks)];
  const arrivals=[],departures=[];
  const laps=Array(n).fill(0);
  for(const {beat,height,hand,ball} of events) {
    const hold=height===2;
    assert.ok(hold ? mode==="hold" : height*4>dwell);
    assert.equal(height%2,0);
    const end=beat+height;
    arrivals.push([end%period,hand,ball].join());
    departures.push([beat,hand,ball].join());
    laps[ball]+=height;
    for(let i=1;i<=(hold?8:dwell);i++) {
      const t=(4*end-i)%ticks;
      assert.equal((hands[0][t]|hands[1][t])&(1<<ball),0);
      hands[hand][t]|=1<<ball;
    }
  }
  assert.ok(laps.every(x=>x===period));
  assert.deepEqual(arrivals.sort(),departures.sort());
  const cells=new Int32Array(2**n);
  const playback=simulate(word,n);
  let mixed=0;
  for(let t=0;t<ticks;t++) {
    const a=hands[0][t],b=hands[1][t];
    assert.ok(count(a)<=capacity && count(b)<=capacity);
    const mask=a|b;
    cells[mask]++;
    if(mask>0 && mask<cells.length-1) mixed++;
    if(n<=5) {
      const flags=holdingFlagsAtTime(playback.run,(t+0.5)/4,dwell/8);
      assert.equal(playback.labels.reduce((m,id,i)=>m+(Number(flags[id])<<i),0),mask);
    }
  }
  for(let bit=1;bit<cells.length;bit*=2) {
    for(let mask=0;mask<cells.length;mask++) if(!(mask&bit)) cells[mask]+=cells[mask|bit];
  }
  assert.equal(cells[0],ticks);
  return {cells,mixed,ticks,played:Boolean(playback.run)};
}

function check(n,capacity,mode,dwell) {
  const overlap=mode!=="async" || dwell>4;
  const maxHeld=Math.min(n,(overlap?2:1)*capacity);
  const order=maxHeld-Number(maxHeld===n && n%2===1);
  const words=[0,1].map(parity=>makeWord(n,capacity,mode,order,parity));
  const inventory=word=>word.events.map(e=>[e.ball,e.height].join()).sort();
  if(order>=2) assert.deepEqual(inventory(words[0]),inventory(words[1]));
  const [a,b]=words.map(w=>measure(w,n,capacity,dwell));
  assert.equal(a.ticks,b.ticks);
  let first=n+1;
  for(let i=0;i<a.cells.length;i++) if(a.cells[i]!==b.cells[i]) first=Math.min(first,count(i));
  assert.equal(first,order);
  assert.equal(a.played,b.played);
  const span=dwell+(mode==="hold"?8:0);
  const common=span-Number(order>capacity && ["async","hold"].includes(mode))*4;
  assert.equal(b.mixed-a.mixed,common*(order===n?2:1));
  return [n,capacity,mode,dwell,order,a.ticks,a.mixed,b.mixed,Number(a.played&&b.played)];
}

console.log("balls,capacity_per_hand,mode,dwell_quarters,order,cycle_quarters,even_mixed,odd_mixed,full_scheduler");
for(let n=2;n<=10;n++) for(let cap=1;cap<=n;cap++)
  for(const mode of ["async","hold","sync","hybrid"]) for(const dwell of [2,3,4,5,6,7])
    console.log(check(n,cap,mode,dwell).join(","));
