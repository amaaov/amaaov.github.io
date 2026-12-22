import assert from "node:assert/strict";
import { advanceHands, framesOf, readSiteswap, rejectIdleLanding, siteswapBallCount,
  siteswapHighest, tossFromHand } from "../../../siteswap.js";

// Time is in beats. A flight goes to the next listed release of its own label.
export const count = mask => mask.toString(2).split("1").length-1;

export function makeWord(n,capacity,mode,order,parity) {
  const sync = mode==="sync" || mode==="hybrid";
  const length = 12+2*(n-order);
  const blocks = Array.from({length:2**order},(_,i)=>i).filter(i=>count(i)%2===parity);
  const period = length*blocks.length;
  const split = sync ? Math.ceil(order/2) : Math.min(order,capacity);
  const times = Array.from({length:n},()=>[]);
  const hands = times.map((_,i)=>i>=split && i<order ? 0 : 1);
  const paired = new Set();

  blocks.forEach((mask,k)=>{
    const start = k*length;
    if (sync) {
      paired.add(start);
      paired.add(start+4);
    }
    for (const [i,route] of times.entries()) {
      if (i>=order) {
        route.push(start+10+2*(i-order));
        continue;
      }
      const anchor = start+Number(!sync && hands[i]===0);
      route.push(anchor);
      if (mask & (1<<i)) {
        route.push(anchor+4);
        if (mode==="hold") route.push(anchor+6);
      }
      if (mode==="hybrid" && hands[i]===1) route.push(start+8);
    }
  });

  const events = [];
  for (const [ball,route] of times.entries()) {
    route.forEach((beat,j)=>{
      const height = (route[j+1]??(period+route[0]))-beat;
      events.push({ball,beat,height,hand:hands[ball]});
    });
  }
  return {period,events,paired,mode};
}

function packet(list) {
  const digits=list.map(x=>x.height.toString(36)).join("");
  return list.length>1 ? "["+digits+"]" : digits||"0";
}

// At a common landing the simulator routes the earliest launched ball first.
// Break ties by the previous packet's order, going back at most one period.
export function notation({events,period,mode,paired}) {
  const slots = Array.from({length:period},()=>[[],[]]);
  const incoming = new Map();
  for (const e of events) {
    slots[e.beat][e.hand].push(e);
    incoming.set(e.ball+"@"+(e.beat+e.height)%period,e);
  }
  const earlier=(a,b)=>{
    const start=a.beat;
    do {
      a=incoming.get(a.ball+"@"+a.beat);
      b=incoming.get(b.ball+"@"+b.beat);
      if (a.height!==b.height) return b.height-a.height;
    } while (a.beat!==start);
    return a.ball-b.ball;
  };
  let word="";
  for(let t=0;t<period;t++) {
    const [left,right]=slots[t].map(list=>packet(list.sort(earlier)));
    if (mode==="sync" || paired.has(t)) {
      word+="("+left+","+right+")";
      t++;
    } else {
      word+=t%2 ? left : right;
    }
  }
  return word;
}

// These generated words have even period, no start markers and no changes of cast.
// Replay one warm-up and one labelled period without searching for a repeat.
export function replayFrames(source,period) {
  const pattern=readSiteswap(source);
  const frames=framesOf(pattern);
  const ballCount=siteswapBallCount(source);
  const depth=siteswapHighest(source);
  const landing=[0,1].map(()=>Array.from({length:depth},()=>[]));
  const intro=Array.from({length:ballCount},(_,i)=>i);
  const events=[];
  function lap(record) {
    let beat=0;
    for(const frame of frames) {
      const available=advanceHands(landing);
      const toss=(packet,hand)=>{
        events.push(...tossFromHand(packet,landing,available,intro,hand,beat,true,record));
      };
      if(frame.kind==="sync") {
        toss(frame.left,0);
        toss(frame.right,1);
      } else {
        toss(frame.throws,1-beat%2);
      }
      rejectIdleLanding(available,beat++);
      if(frame.duration===2) rejectIdleLanding(advanceHands(landing),beat++);
    }
    assert.equal(beat,period);
    assert.equal(intro.length,0);
  }
  lap(false);
  const start=structuredClone(landing);
  lap(true);
  assert.deepEqual(landing,start);
  return {events,ballCount};
}
