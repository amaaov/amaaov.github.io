import { groovePart } from "./groove.mjs";

const floating=[Math.SQRT2,(1+Math.sqrt(5))/2,Math.sqrt(3)/2];
function loose(random,step,offset,beats) {
  const times=[];
  for(let t=offset;t<beats-.03;t+=step*(.94+.12*random())) times.push(t);
  return times;
}

function register(note,top) {
  while(note>top) note-=12;
  return note;
}

// Fit the four-note call and response to the full span of the timeline.
function fourNotes(accents,beats) {
  if(accents.length>=4) return [0,1,2,3].map(i=>accents[Math.round(i*(accents.length-1)/3)]);
  const line=[...accents,beats-.5];
  if(accents.length===2) line.push(.5);
  return line.sort((a,b)=>a-b);
}

export function phrase(frame) {
  const {phase,bar,roles,theme,playing,groove,low,overrides,entries,
    parts,clocks,meter:{beats,accents},harmony:{pitch,chord,pad,size,drone},rhythm}=frame;
  const events=[];
  for(const [voice,role] of roles.entries()) {
    const random=clocks[voice],pick=a=>a[Math.floor(random()*a.length)];
    const mode=entries[voice];
    const notes=parts(voice,mode,overrides[voice],role,random,render);
    if(!notes.length) roles[voice]="Rest";
    else if(role==="Rest") roles[voice]="Support";
    events.push(...notes);

    function render(unique,aperiodic) {
      const notes=[];
      const free=aperiodic || (!mode && !frame.turn && ["Solo","Drift","Free play"].includes(phase));
      const lead=role==="Solo";
      const sway=voice===1?0:.12*(random()-.5);
      const tilt=voice===1?0:.16*(random()-.5);
      const technique=playing[voice];
      function play(beat,note,length,accent=1,stroke=technique,offset=0,extra) {
        const level=(lead?.94:.62)*(.82+.18*random())*accent;
        notes.push({voice,beat,note,length,level,offset,sway,tilt,technique:stroke,touch:.25+.75*random(),...extra});
      }
      if(frame.turn && !mode && (!frame.named || voice===2 || voice===4)) {
        frame.turn.part(voice,play,overrides[voice],frame);
        return notes;
      }
      const motif=rhythm==="Dub" && beats===4?groove:fourNotes(accents,beats);
      if(frame.blend && !mode) {
        groovePart({...frame,voice,lead,play,motif,override:overrides[voice]});
        return notes;
      }
      const times=()=>loose(random,pick(floating)*(lead?.72:1.55),voice===2||lead?0:random()*.65,beats);
      // Move each entrance within its own subdivision, preserving order.
      const pulse=unique?accents.map(t=>t+.19*random()):accents;
      const hook=phase==="Theme" && !mode;
      switch(voice) {
        case 0: {
          const cluster=pad.map(n=>register(n,67));
          const sound=(j,t,length,accent)=>play(t,cluster[j],length,accent,technique,
            [-.82,.54,-.54,.82][j]);
          if(technique==="Broken") cluster.forEach((_,j)=>sound(j,unique?pulse[j%pulse.length]:motif[j],1.65,.92));
          else if(technique==="Pulse") {
            for(const t of pulse) cluster.forEach((_,j)=>sound(j,t,.68,.8));
          } else cluster.forEach((_,j)=>sound(j,unique?pulse[0]:free?.07*j:0,free?Math.min(6,beats+.5):beats-.15,.78));
          if(lead) for(const [i,t] of (free?times():pulse).entries()) play(t,cluster[i%4]+12,1.4,.78);
          if(!free && technique==="Cloud") for(const t of pulse.slice(1,3)) for(let j=1;j<4;j++) sound(j,t,.24,.8);
          break;
        }
        case 1: {
          const line=free?times():technique==="Glide"?[pulse[0],pulse.at(-1)]:pulse;
          for(const [j,t] of line.entries()) {
            const note=register(j && !drone?pick(chord):chord[0],46);
            play(t,note,Math.min((line[j+1]??beats)-t,lead?.68:1.36),j?.83:1);
          }
          break;
        }
        case 2:
        case 4: {
          const reed=voice===4;
          const line=free?times():mode?pulse:lead?motif:[motif[1],motif[3]];
          for(const [i,t] of line.entries()) {
            let note=unique?pitch(Math.floor(random()*size)):pick(chord);
            if(hook && lead) note=pitch(bar%4===3 && i===3?0:Math.floor(size*theme[bar%2?3-i:i]));
            const n=register(note+24,77)+(reed?-12:low);
            const space=(line[i+1]??beats)-t;
            play(t,n,reed?Math.max(.18,Math.min(2,space*.8)):pick([1.2,1.6,2.1]),i===0?1:.8);
          }
          break;
        }
        case 3: {
          const line=free?times():pulse;
          for(const [j,t] of line.entries()) {
            const stroke=overrides[3]||(j===0||t===2?"Bass":pick([technique,"Tone","Slap","Ghost"]));
            const bass=stroke==="Bass";
            play(t,bass?register(chord[0],46):51,bass?.48:.23,bass?1:.8,stroke);
            if(lead && free && j%2===0 && t<beats-.3) play(t+.18,56,.14,.5,overrides[3]||"Ghost");
          }
          break;
        }
      }
      return notes;
    }
  }
  return events;
}
