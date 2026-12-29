import { clockBeat, gesture, inflect } from "./genre-laws.mjs";
import { shiftBeat } from "./ensemble-laws.mjs";

// Swing bends the second eighth toward the last triplet, keeping every
// subdivision in order and the endpoints of each beat fixed.
function swingTime(t,swing) {
  const fraction=t%1;
  return t+Math.min(fraction,1-fraction)*swing/3;
}

export function groovePart({blend,evolution,state,pattern,voice,lead,play,override,theme,bar,index,phase,low,
  motif,meter:{beats,accents},rhythm,harmony:{pitch,chord,pad,size,drone},progression}) {
  const {swing,syncopation,breaks,half,attack,color,runs,repeat}=blend;
  const {cross,interlock,shift,gaps,sustain}=blend;
  const {improvise=0,micro=0,polytempo=0,noise=0,chip=0}=blend;
  const random=pattern(voice);
  const automatic=rhythm==="Straight";
  const bend=t=>automatic?swingTime(t,swing):t;
  const displace=t=>bend(t+(automatic && random()<syncopation?.5:0));
  const fold=(n,top)=>n>top?fold(n-12,top):n;
  const level=lead?1:.86;
  if(voice===3) {
    const slow=random()<half;
    function drum(t,stroke,weight) {
      const bass=stroke==="Bass";
      play(bend(t),bass?42:51,bass?.4:.18,weight,override||stroke,0,bass && attack>.45?{kick:true}:null);
    }
    if(!automatic) {
      accents.forEach((t,i)=>drum(t,i%2?"Slap":"Bass",1));
      return;
    }
    const steady=!slow && random()<repeat*(1-breaks)*attack;
    const skip=random()<gaps?1+Math.floor(random()*3):-1;
    for(const t of accents) {
      const back=slow?t===2:t%2===1;
      if(back) drum(t,"Slap",1);
      if(t!==skip && (steady || !back && (!t || random()>half*.7))) drum(t,"Bass",1);
      if(random()<breaks*.65) drum(t+.25,"Ghost",.54);
      if(random()<Math.max(breaks,attack*.6,syncopation*.5))
        drum(t+.5,random()<breaks*.35?"Bass":"Tone",.78);
      if(random()<breaks*.75) drum(t+.75,random()<.65?"Ghost":"Slap",.64);
      if(random()<breaks**3*attack) drum(t+.875,"Ghost",.58);
    }
    return;
  }
  if(voice===1) {
    // Keep thirds independent of the swung binary drum grid.
    const line=automatic && random()<cross?Array.from({length:6},(_,i)=>2*i/3):
      accents.filter((_,i)=>!i || random()>half*.75).map(t=>t?displace(t):0);
    if(automatic && lead && random()<breaks) line.push(bend(3.75));
    for(const [i,t] of line.entries()) {
      const degree=i && !drone?Math.floor(random()*3):0;
      const length=((line[i+1]??beats)-t)*(.98-.55*attack);
      play(t,fold(chord[degree],46),length,i?.88:1,override||(attack>.5?"Pluck":"Round"));
    }
    return;
  }
  if(voice===0) {
    // Preserve the drone and PLR's common voices. Other harmonies grow
    // from open fifths through triads to sevenths and added ninths.
    let cluster=pad;
    if(!drone && progression!=="PLR") {
      cluster=[chord[0],chord[2]];
      if(color>.22) cluster.push(chord[1]);
      if(color>.5) cluster.push(chord[3]);
      if(color>.8) cluster[0]=pitch(size+1);
      cluster=cluster.map(n=>n+12);
    }
    const held=random()<sustain**2;
    const sustained=held || attack<.35 && syncopation<.35;
    const line=sustained?[0]:accents.filter((_,i)=>!i || random()>=Math.max(half*.6,gaps)).map(displace);
    for(const t of line) cluster.forEach((n,j)=>{
      const length=sustained?beats:.68-.45*attack;
      play(t,fold(n,67),length,.74,override||(sustained?"Cloud":"Pulse"),[-.82,.54,-.54,.82][j],noise || chip?{noise,chip}:held?{sustain:true}:null);
    });
    return;
  }

  const hook=phase==="Theme" && lead;
  // Complement the same four attacks, then rotate just the reply.
  const paired=automatic && (phase==="Theme" || phase==="Together") && pattern("pair")()<interlock;
  const offset=lead?0:Math.floor(bar*shift)%4;
  const timing=pattern("onsets");
  const octave=voice===4?-12:low;
  const degrees=theme.map((_,i)=>{
    const step=Math.floor(size*theme[bar%2?3-i:i]);
    if(hook) return bar%4===3 && i===3?0:step;
    return random()<runs?step:[0,2,4][Math.floor(random()*3)];
  });
  const tune=n=>phase==="Theme"?n:inflect(n,voice===4?-1:1,micro);
  const melodic=(t,degree,span)=>play(t,tune(fold(pitch(degree)+24,77)+octave),span*(.96-.3*attack),level,
    override||(voice===4?(attack>.5?"Tongued":"Legato"):(attack>.5?"Muted":"Open")));
  // Count through rests as well. A new bar need not start on a reed pulse.
  if(voice===4 && automatic && polytempo && phase!=="Theme") {
    const rate=100+Math.round(50*polytempo);
    const start=index*4*rate;
    let j=0;
    for(let t=(100-start%100)%100;t<4*rate;t+=100)
      melodic(clockBeat(t,rate),degrees[(offset+j++)%4],clockBeat(100,rate));
    return;
  }
  const line=[];
  const solo=pattern("gesture/"+index+"/"+voice);
  for(let i=0;i<4;i++) {
    if(!lead && !paired && i%2===0) continue;
    let degree=degrees[(i+offset)%4];
    const t=automatic?i:motif[i];
    const end=automatic?i+1:(motif[i+1]??beats);
    const late=paired?(timing()<syncopation)===lead:automatic && random()<syncopation;
    // A returning figure keeps its accents. Between statements move
    // unpaired free entrances inside their original beat.
    const free=automatic && !hook && !paired && phase!=="Together";
    let onset=free?shiftBeat(late?t+.5:t,t+.75*state.space,
      evolution*(1-repeat)*state.novelty):late?t+.5:t;
    if(free && phase!=="Theme" && improvise) {
      onset=gesture(onset,solo(),improvise);
      if(solo()<improvise) degree=Math.floor(size*solo());
    }
    line.push([bend(onset),degree]);
    if(!hook && !paired && end-onset>=.5 && random()<runs) {
      const target=degrees[(i+offset+1)%4];
      const passing=degree+(degree<target || !degree?1:-1);
      line.push([bend((onset+end)/2),passing]);
    }
  }
  for(const [i,[t,degree]] of line.entries()) {
    const span=(line[i+1]?.[0]??beats)-t;
    melodic(t,degree,span);
  }
}
