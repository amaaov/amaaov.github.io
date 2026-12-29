import { score } from "../music.mjs";

const runs=Array.from({length:512},(_,i)=>{
  const first=tranceStyle=>score("listening/"+i)({blend:{},tranceGroup:"All",tranceStyle,cue:"enter"});
  const drone=first("Drone"),techno=first("Techno");
  return {tempo:drone.bpm,drone:drone.trance.seconds,techno:techno.trance.seconds};
});
const sample={runs:runs.length};
for(const key of ["tempo","drone","techno"]) {
  const values=runs.map(r=>r[key]).sort((a,b)=>a-b);
  const mid=values.length/2;
  sample[key]={min:values[0],median:(values[mid-1]+values[mid])/2,max:values.at(-1)};
}
console.log(JSON.stringify(sample));
