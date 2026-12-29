import { score } from "../music.mjs";

// A return means another nonempty bar with the same bass and drum onsets.
// Exclude interludes and silence to compare like sections across scores.
const lengths=[];
let returns=0;
for(let i=0;i<64;i++) {
  const next=score("section/"+i);
  let section=[],duration=0;
  for(;;) {
    const b=next({blend:{},silence:0,tranceChance:0});
    if(!b.bar && section.length) {
      lengths.push(duration);
      if(section.some((v,j)=>v && section.slice(0,j).includes(v))) returns++;
      if(b.start) break;
      section=[];
      duration=0;
    }
    duration+=b.duration;
    section.push(b.events.filter(e=>e.voice===1 || e.voice===3)
      .map(e=>[e.voice,e.beat].join("/")).join(","));
  }
}
lengths.sort((a,b)=>a-b);
const mid=Math.floor(lengths.length/2);
const median=(lengths[mid]+lengths[Math.ceil(lengths.length/2)-1])/2;
console.log(JSON.stringify({sections:lengths.length,underFour:lengths.filter(t=>t<4).length,median,returns}));
