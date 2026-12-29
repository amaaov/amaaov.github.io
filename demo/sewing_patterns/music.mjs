import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
import { seedNumber } from "./layout.mjs";
import { conductor, route, pulse } from "./conductor.mjs";
import { performance, weather } from "./performance.mjs";
import { blend as lerp, unit } from "./reed-laws.mjs";
import { articulate, chartExpression, chartTheme, musicClock } from "./chart-music.mjs";
import { stage } from "./stage.mjs";
import { effects } from "./music-effects.mjs";
import { passage } from "./trance.mjs";
import { arrange, blendFor, genre, pattern } from "./blend.mjs";
import { reedPlayer } from "./reed-score.mjs";
import { conversation } from "./conversation.mjs";
import { phraseBars, strokeGain } from "./ensemble-laws.mjs";
import { phrase } from "./phrases.mjs";
import { harmony, scales, progressions } from "./harmony.mjs";
import { meter, parts, reedClock, rhythms } from "./rhythms.mjs";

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
  Joyful:{scale:"Major",bpm:80,brightness:5200,changes:[[0,5,3,4],[0,3,1,4],[0,2,5,4]]},
  Wistful:{scale:"Dorian",bpm:70,brightness:3400,changes:[[0,3,6,0],[0,6,3,0],[0,2,3,6]]},
  Sad:{scale:"Minor",bpm:62,brightness:2150,changes:[[0,5,3,4],[0,6,5,4],[0,3,5,4]]}
};
const lengths={Drift:[1,2,3],Solo:[2,3,4],Together:[2,4,6],Theme:[8],"Free play":[3,4]};
// One draw selects two distinct players. The support index skips the lead.
function pair(x) {
  const n=voices.length-1,slot=Math.floor(x*voices.length*n);
  const lead=Math.floor(slot/n),support=slot%n;
  return [lead,support>=lead?support+1:support];
}

export function score(seed,choice="Journey") {
  const contour=chartTheme(seed),bands=chartExpression(seed);
  seed=musicClock(seed);
  const memory=conductor(),climate=seedNumber("nature/"+seed);
  let seconds=0,lastChord,olderRoot,step=-1;
  function perform(result,options) {
    // Articulate rapid strokes after composition. Leave the downbeat and
    // the stored patterns intact, even across a change of meter.
    const last=[];
    for(const e of result.events) {
      const i=e.voice;
      if(i!==3 && i!==2 && !(i===1 && e.technique==="Pluck")) continue;
      if(e.beat>last[i]) e.level*=strokeGain((e.beat-last[i])*60/result.bpm,unit(options.evolution??.65));
      last[i]=e.beat;
    }
    const {noise=0,chip=0}=result.blend??{};
    if(noise || chip) for(const e of result.events) if(e.voice===0) {
      // Textured pads rearticulate even on held or captured chords.
      delete e.sustain;
      e.noise=noise;
      e.chip=chip;
    }
    const wind=weather(climate,seconds);
    const cycle=.5+.5*Math.sin(seconds*.79+result.bar*.27);
    result.fx.performance=performance(memory.state,wind,options,cycle);
    seconds+=result.duration;
    return colour(result,{...options,wind:(options.wind??0)*(.55+.45*wind)});
  }
  const random=seededRandom(seedNumber("music/"+seed));
  const pick=a=>a[Math.floor(random()*a.length)];
  let journey=pick([0,1,2]);
  const direction=pick([-1,1]);
  const clocks=voices.map(name=>seededRandom(seedNumber(name+"/"+seed)));
  const place=stage(seed),colour=reedPlayer(),form=[];
  // An inserted loop suspends the phrase and leaves its clocks untouched.
  const conduct=seededRandom(seedNumber("trance/"+seed));
  let interlude,automatic,requested=false;
  let bar=0,index,bag=[],solo,roles,mood,mode,bpm,key,theme,tap;
  let plan,players,defaults,reopen=true;
  let duet,groove,register,style,touch,skin,character;
  let piece=-1,blend,description,exchange,reedTime,call;
  function begin(pins) {
    piece++;
    blend=pins && blendFor(seed,piece,pins);
    description=blend && {blend,genre:genre(blend)};
    mood=choice==="Journey"?moods[journey]:choice;
    journey=(journey+direction+3)%3;
    mode=modes[mood];
    bpm=mode.bpm+pick([-4,-2,0,2,4]);
    key=pick([36,38,40,41,43]);
    index=0;
    reedTime=reedClock();
    automatic=conduct();
    plan=null;
    const scale=pick([mode.scale,mode.scale,pick(Object.keys(scales))]);
    const progression=pick(progressions),rhythm=pick(Object.keys(rhythms));
    defaults={key,scale,progression,rhythm,changes:pick(mode.changes),turns:pick(["PLR","LRP","RLPL"])};
    const remaining=Object.keys(lengths);
    while(remaining.length) {
      const [phase]=remaining.splice(Math.floor(random()*remaining.length),1);
      form.push({phase,count:pick(lengths[phase])});
    }
    if(blend) {
      bpm=blend.tempo;
      defaults.rhythm="Straight";
      arrange(form,blend);
    }
    // Draw without replacement for a full solo rotation.
    if(!bag.length) bag=voices.map((_,i)=>i);
    solo=bag.splice(Math.floor(random()*bag.length),1)[0];
    theme=contour??Array.from({length:4},()=>random());
    duet=pair(random());
    // Use one base-three digit per beat to leave the other clocks fixed.
    const code=Math.floor(random()*3**4);
    groove=theme.map((_,i)=>i+Math.floor(code/3**i)%3/4);
    register=pick([0,-12,-12]);
    skin=random()*.9;
    character=random();
    if(blend) character=blend.attack;
    style=regular.map(pick);
  }
  function cast(phase) {
    if(phase==="Echoes" || phase==="Rest") return voices.map(()=>"Rest");
    if(phase==="Drift") return voices.map((_,i)=>i===duet[0]?"Solo":i===duet[1]?"Support":"Rest");
    if(phase==="Solo") return voices.map((_,i)=>i===solo?"Solo":pick(["Rest","Rest","Support"]));
    if(phase==="Free play") {
      const lead=pick([0,1,2,3,4]);
      return voices.map((_,i)=>bar===1||i===lead?"Solo":pick(["Rest","Support","Solo"]));
    }
    const lead=phase==="Theme" && bar>=4?4:2;
    return voices.map((_,i)=>i===lead?"Solo":"Support");
  }
  return (options={})=>{
    const {techniques:overrides=[],entries=[],tranceChance=.5,
      silence=.4,rest=2,fadeIn=1,fadeOut=2}=options;
    const evolution=unit(options.evolution??.65);
    const start=!form.length && !interlude;
    if(start) begin(options.blend);
    const scale=options.scale||defaults.scale,progression=options.progression||defaults.progression;
    const generated=!options.rhythm && !blend && character<evolution;
    const rhythm=options.rhythm||(generated?"Straight":defaults.rhythm);
    const adaptive=!options.progression && evolution>0;
    const retuned=plan && scale!==plan.scale;
    if(!interlude && (!plan || retuned || progression!==plan.progression || rhythm!==plan.rhythm || adaptive!==plan.adaptive)) {
      plan={...defaults,scale,progression,rhythm,adaptive};
      lastChord=olderRoot=undefined;
      step=-1;
      players=parts();
    }
    if(options.cue==="enter" && !interlude) requested=true;
    if(requested && !["Echoes","Rest"].includes(form[0]?.phase)) {
      interlude=passage(conduct,plan,bpm,options);
      requested=false;
      automatic=1;
    }
    if(interlude) {
      const {notes,done,...part}=interlude(options);
      if(done) interlude=null;
      const fx=effects(conduct,mode.brightness,character,45/bpm,options.skin??skin,false,options,blend);
      const events=place(notes,{...part,bpm,fx,style:part.trance.style},options);
      const result={...description,...part,mood,bpm,tonic:key,scale:plan.scale,rhythm:plan.rhythm,fx,events,start,duration:part.beats*60/bpm};
      if(reopen) result.fadeIn=Math.min(fadeIn,part.beats);
      reopen=false;
      result.state={...memory.state};
      return perform(result,options);
    }
    const {phase,beats:pause}=form[0];
    const quiet=phase==="Echoes" || phase==="Rest";
    const free=["Solo","Drift","Free play"].includes(phase);
    if(!bar || retuned || !evolution) exchange=null;
    if(!bar && phase==="Free play" && evolution)
      exchange=conversation(seededRandom(seedNumber("exchange/"+piece+"/"+seed)),key,scales[scale],theme);
    const turn=exchange && exchange[bar%exchange.length];
    if(!bar && !quiet) {
      // Preserve the same form when the listener pins a different tempo.
      const flash=phase==="Drift" && seedNumber("flash/"+piece+"/"+seed)%8===0;
      if(turn) form[0].count=exchange.length*(blend?2:1);
      else if(evolution && !flash) {
        const minimum=!blend?3:blend.repeat>=.8?6:phase==="Drift"?2:4;
        form[0].count=phraseBars(form[0].count,minimum);
      }
      tap=60/bpm*(free?pick([Math.SQRT1_2,Math.sqrt(2),.75]):pick([.5,.75,1.5]));
    }
    if(turn) roles=turn.roles;
    if(!bar || phase==="Free play" && !turn || phase==="Theme" && bar===4) {
      if(!turn) roles=cast(phase);
      touch=regular.map((list,i)=>random()<.58?style[i]:pick(list));
    }
    // A captured bar must fit on every replay. Keep the piece meter
    // while a Loop or Cycle is pinned, and let the other parts converse.
    const changing=turn && !options.rhythm && !Object.values(entries).some(m=>m==="Loop" || m==="Cycle");
    const grid=changing?turn:generated?pulse(memory.state,index):meter(plan.rhythm,index);
    const beats=pause??grid.beats;
    const reed=!quiet && reedTime(beats,!options.rhythm && !entries[4] && phase!=="Theme" && blend?.polytempo);
    const hold=blend?Math.round(4-3*blend.pace):1;
    const tick=Math.floor(index/hold);
    const {energy,novelty,tension,repetition}=memory.state;
    const goal=lerp(character,(1-tension+novelty+repetition)/3,evolution);
    if(step!==tick) {
      step=tick;
      const chosen=adaptive?route(plan,lastChord,goal,olderRoot):harmony(plan,step);
      olderRoot=lastChord?.chord[0];
      lastChord=chosen;
    }
    const chord=lastChord;
    const surge=phase==="Free play" && bar===1 || phase==="Solo" && bar===2 && random()<.45;
    const fx=effects(random,mode.brightness,lerp(character,energy,evolution*.6),tap,options.skin??skin,surge,options,blend);
    const playing=touch.map((name,i)=>overrides[i]||name);
    const castRoles=roles.slice();
    // Let a resting drummer announce the change without disturbing a written part.
    const pickup=blend && evolution && !options.rhythm && !entries[3] && roles[3]==="Rest"
      && (phase==="Solo" || phase==="Drift") && bar+1===form[0].count && form.length>1;
    if(pickup) castRoles[3]="Support";
    const reprise=turn && bar>=exchange.length;
    const notes=quiet?[]:phrase({phase,bar,index,turn,reprise,pickup,reed,named:options.rhythm,roles:castRoles,theme,
      playing,groove,low:register,overrides,entries,parts:players,clocks,
      blend,pattern:blend && pattern(seed,piece,index,blend),progression:adaptive?"Adaptive":progression,
      evolution:options.rhythm?0:evolution,state:memory.state,
      meter:grid,harmony:chord,rhythm:plan.rhythm});
    const events=place(notes,{beats,bpm,fx,phase,roles:castRoles},options);
    // Reuse touch to preserve the random clock.
    if(phase==="Free play" && (!turn || turn.ornament) && roles[4]==="Solo" && !overrides[4] && !entries[4]) {
      const reed=events.findLast(e=>e.voice===4 && e.length>=.4);
      if(reed?.touch>.5) reed.technique=extendedReed[Math.floor((reed.touch-.5)*2*extendedReed.length)];
    }
    const result={...description,mood,phase,bar,bpm,beats,duration:beats*60/bpm,roles:castRoles,fx,events,tonic:key,
      start,scale,progression:adaptive?"Adaptive":progression,rhythm:changing?turn.rhythm:generated?"Generated":rhythm};
    if(turn?.answer && call?.voice===turn.answer.from && !entries[turn.answer.voice]) {
      const reply=events.find(e=>e.voice===turn.answer.voice);
      reply.note=call.note;
      result.answer={...turn.answer,note:reply.note};
    }
    call=turn && events.findLast(e=>(e.voice===2 || e.voice===4) && !entries[e.voice]);
    memory.develop(result,chord,turn || retuned?0:evolution,entries);
    if(bands && phase==="Theme") articulate(bands,result,entries,evolution);
    if(reopen) result.fadeIn=Math.min(fadeIn,beats);
    if(phase==="Echoes") result.fadeOut=Math.min(fadeOut,beats);
    reopen=phase==="Rest";
    if(!quiet) index++;
    if(++bar===form[0].count) {
      bar=0;
      form.shift();
      if(!quiet) memory.next(form,evolution);
      // Let the theme and the full ensemble establish the piece first.
      if(!quiet && automatic<tranceChance && !form.some(s=>s.phase==="Theme" || s.phase==="Together")) {
        interlude=passage(conduct,plan,bpm,options);
        automatic=1;
      }
      if(!form.length && phase!=="Rest" && random()<silence && rest>0)
        form.push({phase:"Echoes",count:1,beats:4},{phase:"Rest",count:1,beats:rest});
    }
    return perform(result,options);
  };
}
