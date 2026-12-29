import { attackAt, barBeats, beatFloor, pulseTicks } from "./ensemble-laws.mjs";

// Reserve enough time to finish a pass in at least 13.5 quarter notes.
// Each later bar can cover five beats, even if the current one is short.
function meter(draw,minimum) {
  let d=3+draw(6);
  const low=Math.max(2,Math.ceil(2*d/7));
  let n=low+draw(Math.floor(1.375*d)-low+1);
  if(draw(2) || barBeats(n,d)<minimum) {
    d=8;
    const first=Math.max(1,Math.ceil(minimum-.5));
    n=2*(first+draw(6-first))+1;
  }
  return {beats:barBeats(n,d),rhythm:n+"/"+d,n};
}

// p and q measure time to the next attack in hundredths of a pulse.
// Changing rate at a bar line preserves the fraction still to play.
function clock(draw) {
  let p=0;
  return (count,last)=>{
    const start=p;
    p=last || draw(3)>0?0:25+draw(51);
    const ticks=pulseTicks(count,start,p);
    const accents=1+draw(count-1),rotation=draw(count);
    return (beats,strike)=>{
      const step=attackAt(100,beats,ticks);
      for(let i=0;i<count;i++) {
        const t=attackAt(100*i+start,beats,ticks);
        const strong=(i*accents+rotation)%count<accents;
        strike(i,t,Math.min(step,beats-t),strong);
      }
    };
  };
}

function turn(grid,bass,drums,lines,answer,ornament,key,scale) {
  const {beats,n}=grid;
  const roles=["Support","Support",lines[2]?"Solo":"Rest","Support",lines[4]?"Solo":"Rest"];
  function part(voice,play,override,chord) {
    if(voice===0) {
      for(let i=0;i<n;i++) {
        const note=chord.pad[i%chord.pad.length];
        play(attackAt(i,beats,n),note>67?note-12:note,beats/n,i?.52:.85,override||"Pulse");
      }
    } else if(voice===1) {
      const root=chord.chord[0];
      bass(beats,(_,t,span,strong)=>play(t,root>46?root-12:root,span*.55,strong?1:.73,override||"Pluck"));
    } else if(voice===3) {
      drums(beats,(i,t,span,strong)=>play(t,strong?42:51,Math.min(span*.8,.32),strong?1:.58,
        override||(strong?"Bass":i%2?"Ghost":"Tone")));
    } else {
      const line=lines[voice];
      line.forEach((degree,i)=>play(attackAt(i,beats,line.length),key+12+scale[degree],beats/line.length*.86,i?.86:1));
    }
  }
  return {...grid,roles,part,answer,ornament};
}

export function conversation(random,key,scale,theme) {
  const draw=n=>Math.floor(random()*n);
  const period=5+draw(3),solos=2+draw(period-4);
  const split=solos+draw(period-solos-1);
  const lead=2+2*draw(2);
  const bass=clock(draw),drums=clock(draw);
  const degrees=theme.map(x=>Math.floor(x*scale.length));
  // Keep the reply moving even on a single-colour chart.
  function phrase(start,count) {
    const line=[start],offset=draw(degrees.length),step=draw(2)?1:-1;
    for(let i=1;i<count;i++) {
      let x=degrees[(offset+i*step+degrees.length)%degrees.length];
      if(x===line.at(-1)) x+=x===0?1:x===scale.length-1?-1:step;
      line.push(x);
    }
    return line;
  }
  const call=phrase(degrees[0],2+draw(3));
  let pivot=0;
  for(let i=1;i+1<scale.length;i++)
    if(scale[i+1]-scale[i]<scale[pivot+1]-scale[pivot]) pivot=i;

  let total=0,previous=call;
  return Array.from({length:period},(_,i)=>{
    const remaining=period-i-1;
    const grid=meter(draw,beatFloor(total,remaining));
    total+=grid.beats;
    const plucks=2+draw(4);
    let strikes=2+draw(5);
    if(strikes>=plucks) strikes++;
    const lines={};
    let answer;
    if(i<solos) {
      const voice=i%2?6-lead:lead;
      if(i) {
        answer={from:6-voice,voice};
        previous=phrase(previous.at(-1),2+draw(4));
      }
      lines[voice]=previous;
    } else if(i===split) {
      const count=3+draw(2);
      lines[lead]=phrase(pivot,count);
      lines[6-lead]=phrase(pivot+1,count-1);
    } else {
      const line=remaining?call:phrase(previous.at(-1),2+draw(3));
      if(!remaining) line.push(0);
      lines[2]=lines[4]=line;
    }
    return turn(grid,bass(plucks,!remaining),drums(strikes,!remaining),lines,answer,
      i===split || i<solos,key,scale);
  });
}
