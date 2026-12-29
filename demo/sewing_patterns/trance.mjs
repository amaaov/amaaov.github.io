import { harmony } from "./harmony.mjs";
import { loopSeconds, warp } from "./ensemble-laws.mjs";
import { meter } from "./rhythms.mjs";

export const textures=["Trance","Techno","Drone","Glide","Sparse","Scale","Chords"];
const all=[0,1,2,3,4];

// Keep one tempo and meter until the downbeat of the return. Never queue
// a whole passage in Web Audio: the conductor yields one bar per call.
export function passage(random,plan,bpm,{tranceGroup,tranceStyle,tranceSeconds,progression}) {
  const pick=a=>a[Math.floor(random()*a.length)];
  const style=tranceStyle||pick(textures);
  const group=tranceGroup||pick(["All","Group"]);
  const {beats}=meter(plan.rhythm,0),seconds=beats*60/bpm;
  const min=Math.ceil(10/seconds),max=Math.floor(120/seconds);
  const draw=tranceSeconds?0:random();
  let count=max;
  const lead=pick([2,4]);
  const players=group==="All"?all:style==="Techno"?[3,1]:style==="Scale"?[lead===2?4:2,1]:[0,1];
  if(group==="Group") {
    const available=all.filter(i=>i!==lead && !(i===3 && ["Drone","Glide"].includes(style)));
    const size=Math.min(available.length,pick([2,3,4]));
    while(players.length<size) players.push(pick(available.filter(i=>!players.includes(i))));
  }
  const soloLength=pick([2,3,4]);
  const changes=style==="Chords" && !progression?"Fourths":plan.progression;
  const route={...plan,progression:changes};
  const motif=Array.from({length:4},()=>pick([0,1,2,3]));
  const soloist=pick(all);
  let index=0;
  return ({cue,techniques=[],evolution=.65})=>{
    if(cue==="return") index=Math.max(index,count+soloLength);
    const looping=index<count,solo=!looping && index<count+soloLength;
    const phase=looping?"Trance":solo?"Improvisation":"Reunion";
    const bar=looping?index:solo?index-count:index-count-soloLength;
    const roles=all.map(i=>looping && players.includes(i)?"Loop":
      (looping && i===lead || solo && i===soloist)?"Solo":looping?"Rest":"Support");
    const notes=[];
    const step=looping?0:solo?bar:1-bar;
    const chord=harmony(route,step);
    const {accents}=meter(plan.rhythm,bar);
    const play=(voice,beat,note,length,technique,level,extra)=>notes.push({
      voice,beat,note,length,technique:techniques[voice]||technique,level,
      offset:0,sway:0,tilt:0,touch:.68,...extra
    });
    const low=n=>n>46?low(n-12):n;
    const upper=(i,n)=>n>(i===4?65:77)?upper(i,n-12):n;
    const pad=(at,h,len,pulse=false)=>h.pad.forEach((n,j)=>
      play(0,at,upper(2,n),len,pulse?"Pulse":"Cloud",pulse?.55:.41,
        {offset:[-.72,.42,-.42,.72][j],sustain:!pulse}));
    const bass=(t,n,len,extra)=>play(1,t,low(n),len,extra?.from!=null?"Glide":extra?"Round":"Pluck",.63,extra);
    const sing=(i,t,n,len,level=.55)=>play(i,t,upper(i,n+(i===4?12:24)),len,i===4?"Legato":"Open",level);
    const drum=(t,kick)=>play(3,t,42,kick?.35:.15,kick?"Bass":"Ghost",kick?.84:.43,
      {kick:looping && style==="Techno" && kick});

    function repeat(i) {
      const root=chord.chord[0];
      if(style==="Drone" || style==="Glide") {
        const glide=style==="Glide";
        const a=chord.pitch(bar%2?2:0),b=chord.pitch(bar%2?0:2);
        if(i===0) pad(0,chord,beats);
        if(i===1) bass(0,glide?b:root,beats,glide?{sustain:true,from:low(a)}:{sustain:true});
        if(i===2) sing(i,beats*.38,glide?a:root,2,.34);
        if(i===4) {
          sing(i,0,a,glide?beats/2:beats,.37);
          if(glide) sing(i,beats/2,b,beats/2,.37);
        }
        return;
      }
      if(style==="Chords") {
        for(const half of [0,1]) {
          const t=half*beats/2,h=harmony(route,(bar*2+half)%4);
          if(i===0) pad(t,h,beats/2);
          if(i===1) bass(t,h.chord[0],beats/2,{sustain:true});
          if(i===3) drum(t,true);
          if(i===2 || i===4) sing(i,t,h.chord[i===2?2:1],beats/2);
        }
        return;
      }
      if(style==="Scale" && (i===2 || i===4)) {
        const span=beats/(chord.size+1),descending=i===4?bar%2===0:bar%2===1;
        // Choose one octave for the entire run, including the last tonic.
        const octave=upper(i,root+36)-12-root;
        for(let j=0;j<=chord.size;j++) {
          const note=octave+chord.pitch(descending?chord.size-j:j);
          play(i,j*span,note,span,i===4?"Legato":"Open",.44);
        }
        return;
      }
      const sparse=style==="Sparse",techno=style==="Techno";
      const line=sparse?[0,beats*.625]:techno?Array.from({length:beats*2},(_,j)=>j/2):accents;
      for(const [j,t] of line.entries()) {
        const length=(line[j+1]??beats)-t;
        if(i===3) {
          drum(t,techno || j%2===0);
          if(techno) drum(t+.25,false);
        }
        if(i===1) bass(t+(techno?.25:0),j%3===2?chord.chord[2]:root,techno?.21:length*.75);
        if(i===0 && (!techno || j%4===0)) pad(t,chord,sparse?length:.38,!sparse);
        if((i===2 || i===4) && (!techno || j%2===(i===4?1:0)))
          sing(i,t,chord.chord[motif[(j+(i===4?2:0))%4]],Math.min(1.6,length*.9));
      }
    }

    for(const [i,role] of roles.entries()) {
      if(role==="Loop") repeat(i);
      if(role==="Solo") {
        let degree=pick([0,2,4]);
        for(let t=random()*.4;t<beats-.12;) {
          const space=.32+random()*.86;
          const n=chord.pitch(degree),length=Math.min(beats-t,space*.89);
          if(i===0) play(i,t,upper(2,n+12),length,"Broken",.85);
          if(i===1) bass(t,n,length);
          if(i===2 || i===4) sing(i,t,n,length,.79);
          if(i===3) play(i,t,51,.23,pick(["Slap","Tone","Ghost"]),.9);
          degree=(degree+pick([-2,-1,1,2])+chord.size)%chord.size;
          t+=space;
        }
      }
      if(role==="Support") {
        if(i===0) pad(0,chord,beats);
        if(i===1) bass(0,chord.chord[0],beats,{sustain:true});
        if(i===3) drum(0,!solo);
        if(i===2 || i===4) sing(i,0,chord.chord[i===2?2:1],beats*.8,solo?.3:.62);
      }
    }
    if(!index) {
      // Measure the written opening once. A chord is one attack per player.
      const strikes=new Set(notes.map(e=>e.voice+"/"+e.beat));
      const target=tranceSeconds||loopSeconds(draw,strikes.size/seconds);
      count=Math.min(max,Math.max(min,Math.round(target/seconds)));
    }
    if(looping && !tranceStyle && evolution) {
      // Warp time inside the bar only. Sustained endpoints still join.
      const arc=Math.sin(Math.PI*bar/Math.max(1,count-1));
      const amount=.32*evolution*arc*Math.sin(bar*(1+motif[0]/4));
      for(const e of notes) {
        const end=e.beat+e.length;
        e.beat=warp(e.beat,beats,amount);
        e.length=(end>=beats?end:warp(end,beats,amount))-e.beat;
        e.touch+=amount*.75;
      }
    }
    for(const i of all) if(!notes.some(e=>e.voice===i)) roles[i]="Rest";
    index++;
    const trance={style,group,seconds:count*seconds,remaining:looping?(count-bar)*seconds:0};
    return {phase,bar,beats,roles,notes,trance,progression:changes,done:index===count+soloLength+2};
  };
}
