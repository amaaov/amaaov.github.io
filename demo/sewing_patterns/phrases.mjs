// Time is in quarter notes. The free players use independent clocks. Their
// onsets reset at the bar line so the ensemble can rejoin without drift.
const floating=[Math.SQRT2,(1+Math.sqrt(5))/2,Math.sqrt(3)/2];
function loose(random,step,offset) {
  const times=[];
  for(let t=offset;t<3.96;t+=step*(.94+.12*random())) times.push(t);
  return times;
}

export function phrase({phase,bar,free,roles,root,pitch,theme,random,pick,width,playing,groove,register,drum}) {
  const events=[];
  const hook=phase==="Theme";
  const chord=[0,2,4,6];
  const spread=.78+.22*width;
  for(const [voice,role] of roles.entries()) {
    if(role==="Rest") continue;
    const lead=role==="Solo";
    const place=[0,0,-.78,.36,.78][voice];
    const pan=voice===1?0:spread*(place+.18*(2*random()-1));
    const drift=voice===1?0:(random()-.5)*spread*(voice===0?.8:.38);
    const technique=playing[voice];
    function play(beat,note,length,accent=1,stroke=technique,position=pan) {
      const level=(lead?.94:.62)*(.82+.18*random())*accent;
      events.push({voice,beat,note,length,level,pan:position,drift,technique:stroke,touch:.25+.75*random()});
    }
    const times=()=>loose(random,pick(floating)*(lead?.72:1.55),voice===2||lead?0:random()*.65);
    const tone=offset=>pitch(root+offset);
    const lowNote=k=>{
      let n=tone(k);
      while(n>46) n-=12;
      return n;
    };
    switch(voice) {
      case 0: {
        // Close-position sevenths over a separate bass. Short upbeats answer the pad.
        const cluster=chord.map(k=>tone(k+7)).map(n=>n>67?n-12:n);
        // Interleave chord tones across the stage, keeping each pitch in place.
        const chordNote=(j,t,length,accent)=>play(t,cluster[j],length,accent,technique,
          pan+spread*[-.82,.54,-.54,.82][j]);
        if(technique==="Broken") cluster.forEach((_,j)=>chordNote(j,groove[j],1.65,.92));
        else if(technique==="Pulse") {
          for(const t of [0,1.5,3]) cluster.forEach((_,j)=>chordNote(j,t,.68,.8));
        } else cluster.forEach((_,j)=>chordNote(j,free?.07*j:0,free?4.6:3.85,.78));
        if(lead) for(const [i,t] of times().entries()) play(t,cluster[i%4]+12,1.4,.78);
        if(!free && technique==="Cloud") for(const t of [.5,2.5]) for(let j=1;j<4;j++) chordNote(j,t,.24,.8);
        break;
      }
      case 1: {
        const line=free?times():technique==="Pluck"?[0,.75,1.5,2.5,3.5]:
          technique==="Glide"?[0,2.5]:pick([[0,1.75,3],[0,2.5],[0,.75,2.5,3.5]]);
        for(const [j,t] of line.entries()) {
          const note=lowNote(j===0?0:pick(lead?[0,2,4,6]:[0,0,4]));
          play(t,note,Math.min((line[j+1]??4)-t,lead?.68:1.36),j?.83:1);
        }
        break;
      }
      case 2:
      case 4: {
        const reed=voice===4;
        const line=free?times():lead?(hook?groove:pick([groove,[0,1.5,2.5,3.25]])):[groove[1],groove[3]];
        for(const [i,t] of line.entries()) {
          // A two-bar question and reply, handed from metal to reed after four bars.
          let step=hook&&lead?theme[bar%2?3-i:i]:pick(chord);
          if(hook&&lead&&bar%4===3&&i===3) step=0;
          let n=tone(step+14);
          if(n>77) n-=12;
          if(!reed) n+=register;
          const space=(line[i+1]??4)-t;
          play(t,n,reed?Math.max(.18,Math.min(2,space*.8)):pick([1.2,1.6,2.1]),i===0?1:.8);
        }
        break;
      }
      case 3: {
        const line=free?times():pick([[0,1.5,2,3.5],[0,.75,1.5,2,2.75,3.5],[0,1.5,2,3.25]]);
        for(const [j,t] of line.entries()) {
          const stroke=drum||(j===0||t===2?"Bass":pick([technique,"Tone","Slap","Ghost"]));
          const low=stroke==="Bass";
          play(t,low?lowNote(0):51,low?.48:.23,low?1:.8,stroke);
          if(lead && j%2===0 && t<3.7) play(t+.18,56,.14,.5,drum||"Ghost");
        }
        break;
      }
    }
  }
  return events;
}
