import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
import { seedNumber } from "./layout.mjs";
import { phrase } from "./phrases.mjs";

export const voices=["Atmosphere","Dub bass","Handpan","Djembe","Clarinet"];
const extendedReed=["Clicks","Whistle","Multiphonics","Voiced"];
const regular=[
  ["Cloud","Pulse","Broken"],["Round","Glide","Pluck"],["Open","Muted","Harmonics"],
  ["Bass","Tone","Slap","Ghost"],["Breathy","Legato","Tongued"]
];
export const techniques=regular.map((list,i)=>i===4?[...list,...extendedReed]:list);
export const moods=["Joyful","Wistful","Sad"];
// Scale degrees start at zero. Each cadence leads back to the tonic.
const modes={
  Joyful:{scale:[0,2,4,5,7,9,11],bpm:80,brightness:5200,changes:[[0,5,3,4],[0,3,1,4],[0,2,5,4]]},
  Wistful:{scale:[0,2,3,5,7,9,10],bpm:70,brightness:3400,changes:[[0,3,6,0],[0,6,3,0],[0,2,3,6]]},
  Sad:{scale:[0,2,3,5,7,8,10],bpm:62,brightness:2150,changes:[[0,5,3,4],[0,6,5,4],[0,3,5,4]]}
};
const phases=["Drift","Solo","Together","Theme","Free play","Echoes","Rest"];
const themes=[[0,.75,1.5,2.75],[0,2,2.75,3.5],[.5,1.5,2.25,3],[0,.5,1,3.5],[0,1.25,1.75,2.5],[0,.25,2.5,3.25]];

// A trim scales a generated value above its minimum. Feedback stays independent.
const bounds={fm:[0,2],echo:[0,.75],room:[0,.84],drive:[0,.85],compression:[1,10],
  cutoff:[600,9600],resonance:[0,10]};

export function score(seed,choice="Journey") {
  const random=seededRandom(seedNumber("music/"+seed));
  const pick=a=>a[Math.floor(random()*a.length)];
  let journey=pick([0,1,2]);
  const direction=pick([-1,1]);
  let section=0,bar=0,bag=[],solo,roles,mood,mode,bpm,key,changes,theme,tap;
  let lengths,opening,groove,register,style,touch,skin,character;
  function begin() {
    mood=choice==="Journey"?moods[journey]:choice;
    journey=(journey+direction+3)%3;
    mode=modes[mood];
    bpm=mode.bpm+pick([-4,-2,0,2,4]);
    key=pick([36,38,40,41,43]);
    changes=pick(mode.changes);
    // A shuffled bag gives each instrument a turn before the next round.
    if(!bag.length) bag=voices.map((_,i)=>i);
    solo=bag.splice(Math.floor(random()*bag.length),1)[0];
    theme=Array.from({length:4},()=>pick([0,1,2,4,5,6]));
    lengths=[pick([1,2,3]),pick([2,3,4]),pick([2,4,6]),8,pick([3,4]),1,1];
    opening=pick([[2,0],[4,1],[1,3],[3,0],[0,4],[2,1],[4,2],[3,2]]);
    groove=pick(themes);
    register=pick([0,-12,-12]);
    skin=random()*.9;
    character=random();
    style=regular.map(pick);
  }
  function cast(phase) {
    if(phase==="Echoes" || phase==="Rest") return voices.map(()=>"Rest");
    if(phase==="Drift") return voices.map((_,i)=>i===opening[0]?"Solo":i===opening[1]?"Support":"Rest");
    if(phase==="Solo") return voices.map((_,i)=>i===solo?"Solo":pick(["Rest","Rest","Support"]));
    if(phase==="Free play") {
      const lead=pick([0,1,2,3,4]);
      return voices.map((_,i)=>bar===1||i===lead?"Solo":pick(["Rest","Support","Solo"]));
    }
    const lead=phase==="Theme" && bar>=4?4:2;
    return voices.map((_,i)=>i===lead?"Solo":"Support");
  }
  return ({experiment=.5,skin:moisture,techniques:overrides=[],trims={}}={})=>{
    const phase=phases[section];
    if(section===0 && !bar) begin();
    const free=["Solo","Drift","Free play"].includes(phase);
    if(!bar && phase!=="Echoes" && phase!=="Rest")
      tap=60/bpm*(free?pick([Math.SQRT1_2,Math.sqrt(2),.75]):pick([.5,.75,1.5]));
    if(!bar || phase==="Free play" || phase==="Theme" && bar===4) {
      roles=cast(phase);
      touch=regular.map((list,i)=>random()<.58?style[i]:pick(list));
    }
    const root=phase==="Free play"||phase==="Drift"?0:changes[bar%4];
    const scale=mode.scale.slice();
    if(mood==="Sad" && root===4) scale[6]=11;
    const pitch=degree=>key+12*Math.floor(degree/7)+scale[(degree%7+7)%7];
    const surge=phase==="Free play" && bar===1 || phase==="Solo" && bar===2 && random()<.45;
    // Keep effect choices on the same random clock even when a knob is pinned.
    const heat=experiment*(surge?1:.13+.48*character+.32*random());
    const fx={
      delay:tap,feedback:surge?.54+.23*experiment:.21+random()*.21+.21*heat,
      cutoff:Math.min(9400,mode.brightness*(.52+.46*character+.35*random()+heat*.68)),
      bass:1+random()*2.5,room:.13+.15*random()+.47*heat,
      drive:.02+heat*.66,width:surge?.95:.33+random()*.4,
      fm:2*heat**2,ratio:1+character*1.98,resonance:.25+heat*8.6,
      compression:1.6+1.6*random()+5*heat,skin:moisture??skin,
      echo:.16+random()*.16+heat*.31,repeat:1050+character*2600+heat*1300
    };
    for(const [k,[min,max]] of Object.entries(bounds))
      fx[k]=Math.min(max,min+(fx[k]-min)*(trims[k]??1));
    const playing=touch.map((name,i)=>overrides[i]||name);
    const events=phrase({phase,bar,free,roles,root,pitch,theme,random,pick,width:fx.width,
      playing,groove,register,drum:overrides[3]});
    // Reuse touch so an ornament never shifts the following notes.
    if(phase==="Free play" && roles[4]==="Solo" && !overrides[4]) {
      const reed=events.findLast(e=>e.voice===4 && e.length>=.4);
      if(reed?.touch>.5) reed.technique=extendedReed[Math.floor((reed.touch-.5)*2*extendedReed.length)];
    }
    const duration=(phase==="Rest"?60:240)/bpm;
    const result={mood,phase,bar,bpm,duration,roles,fx,events,tonic:key};
    if(++bar===lengths[section]) {bar=0;section=(section+1)%phases.length;}
    return result;
  };
}
