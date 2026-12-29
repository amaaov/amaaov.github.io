import { patches } from "./patches.mjs";
import { styleBrowser } from "./palette.mjs";
import { axes, extensions, blendFor, genre } from "./blend.mjs";
import { voices, techniques } from "./music.mjs";
import { scales, progressions } from "./harmony.mjs";
import { rhythms, entries } from "./rhythms.mjs";
import { textures } from "./trance.mjs";
import { layers } from "./nature.mjs";

const $=id=>document.getElementById(id);
const amount=el=>el.valueAsNumber/100;

const title={"Euclidean 5/8":"Euclidean 5 in 8",Fifths:"Circle of fifths",Fourths:"Circle of fourths",Coltrane:"Coltrane circle",
  All:"All players",Group:"Small group",PLR:"Neo-Riemannian PLR",Aksak:"Aksak 7/8",Karsilama:"Karşılama 9/8","Sama’i":"Sama’i 10/8"};

function choices(name,options) {
  const select=document.createElement("select");
  select.setAttribute("aria-label",name);
  select.add(new Option("Auto",""));
  for(const item of options) {
    select.add(new Option(typeof item==="number"?item+" s":title[item]||item,item));
  }
  return select;
}

export function slider(group,id,name,value,max=100,step=1,unit="%",min=0) {
  const label=document.createElement("label"),readout=document.createElement("span");
  const input=Object.assign(document.createElement("input"),{type:"range",id,min,max,step,value});
  input.setAttribute("aria-label",name);
  function reflect() {
    readout.textContent=typeof unit==="function"?unit(input.valueAsNumber):input.value+(unit===" beats" && input.value==="1"?" beat":unit);
    input.setAttribute("aria-valuetext",readout.textContent);
  }
  input.oninput=reflect;
  reflect();
  label.append(name,readout,input);
  $(group).append(label);
  return input;
}

function automatic(input,name,factor=100) {
  const row=document.createElement("div"),label=document.createElement("label");
  const auto=Object.assign(document.createElement("input"),{type:"checkbox",checked:true});
  auto.setAttribute("aria-label","Auto "+name);
  label.className="tick";
  label.append(auto," Auto");
  const knob=input.parentElement;
  knob.replaceWith(row);
  row.append(knob,label);
  input.addEventListener("input",()=>{ auto.checked=false; });
  return {
    auto,
    value:()=>auto.checked?undefined:input.valueAsNumber/factor,
    show(n) {
      if(!auto.checked || n===undefined) return;
      if(input.valueAsNumber===Math.round(n*factor)) return;
      input.value=Math.round(n*factor);
      input.oninput();
    }
  };
}

export function genreControls(seed,status) {
  const panel=$("blendPanel"),enabled=$("blendEnabled"),reset=$("blendReset"),name=$("genreName");
  const style=styleBrowser();
  const controls=Object.entries({...axes,...extensions}).map(([key,label])=>{
    const tempo=key==="tempo";
    const knob=tempo?slider("blendSliders","blendTempo",label,120,180,1," bpm",60):
      slider("blendSliders","blend"+key,label,50);
    return [key,automatic(knob,label,tempo?1:100)];
  });
  const settings=()=>enabled.checked?{...style.settings(),...Object.fromEntries(controls.map(([k,c])=>[k,c.value()]))}:undefined;
  function show(blend,title) {
    name.textContent=title;
    style.display(blend.style);
    for(const [k,c] of controls) c.show(blend[k]??0);
  }
  function preview() {
    if(panel.disabled) return;
    $("styleBrowser").hidden=name.hidden=$("blendSliders").hidden=reset.hidden=!enabled.checked;
    if(enabled.checked) {
      const blend=blendFor(seed.value,0,settings());
      show(blend,genre(blend));
    }
    status.textContent=enabled.checked?name.textContent:"Ambient dub · Generative music";
  }
  panel.oninput=preview;
  reset.onclick=()=>{
    style.reset();
    for(const [,c] of controls) c.auto.checked=true;
    preview();
  };
  return {
    settings,preview,
    lock(playing) {
      panel.disabled=playing;
      $("blendHint").hidden=!playing;
    },
    display(bar,seek) {
      if((bar.start || seek) && bar.blend) show(bar.blend,bar.genre);
    }
  };
}

function spatialControls() {
  const format=n=>n===0?"Center":(n<0?"L ":"R ")+Math.abs(n);
  const pans=voices.map((voice,i)=>{
    const pan=slider("pans","pan"+i,voice,0,100,1,format,-100);
    pan.setAttribute("aria-label",voice+" pan");
    return automatic(pan,voice+" pan");
  });
  const width=slider("spatial","stereoWidth","Stereo width",100);
  const motion=slider("spatial","panMotion","Pan motion",100);
  const period=slider("spatial","panPeriod","Pan period",6,16,1," bars",2);
  const space=automatic(slider("spatial","spaceSize","Space size",50),"space size");
  return {
    settings:()=>({pans:pans.map(p=>p.value()),width:amount(width),motion:amount(motion),
      period:period.valueAsNumber,space:space.value()}),
    display(fx) {
      pans.forEach((pan,i)=>pan.show(fx["pan"+i]));
      space.show(fx.space);
    }
  };
}

export function patchControls(change) {
  const select=$("echoPatch");
  for(const name of Object.keys(patches)) select.add(new Option(name,name));
  const level=slider("patchLevel","patchAmount","Return",50);
  const db=n=>(n>0?"+":"")+n+" dB";
  const low=slider("equalizer","eqLow","Bass",0,6,.5,db,-6);
  const mid=slider("equalizer","eqMid","Mid",0,6,.5,db,-6);
  const focus=slider("equalizer","eqFocus","Mid freq.",900,4000,50," Hz",200);
  const high=slider("equalizer","eqHigh","Treble",0,6,.5,db,-6);
  function settings() {
    return {patch:select.value,amount:amount(level),low:low.valueAsNumber,mid:mid.valueAsNumber,
      focus:focus.valueAsNumber,high:high.valueAsNumber};
  }
  function apply() {
    const hint=$("patchHint");
    if(hint.textContent!==patches[select.value]) hint.textContent=patches[select.value];
    level.disabled=select.value==="Off";
    change(settings());
  }
  $("patchOptions").oninput=apply;
  $("resetTone").onclick=()=>{
    select.value="Off";
    for(const input of [level,low,mid,focus,high]) {
      input.value=input===level?50:input===focus?900:0;
      input.oninput();
    }
    apply();
  };
  apply();
  return settings;
}

export function mixerControls() {
  const spatial=spatialControls();
  const group="performanceControls";
  const evolution=slider(group,"evolution","Evolution",65);
  const listening=slider(group,"listening","Listening",75);
  const material=Object.entries({position:"Strike position",damping:"Material damping",stiffness:"Stiffness"})
    .map(([key,name])=>[key,automatic(slider(group,"material"+key,name,50),name.toLowerCase())]);
  const selectors={};
  function menu(group,key,name,list) {
    const label=document.createElement("label"),select=choices(name,list);
    select.id=key;
    selectors[key]=select;
    label.append(name,select);
    $(group).append(label);
  }
  menu("harmony","radioScale","Scale",Object.keys(scales));
  menu("harmony","progression","Progression",progressions);
  menu("harmony","radioRhythm","Rhythm",Object.keys(rhythms));
  menu("tranceOptions","tranceStyle","Texture",textures);
  menu("tranceOptions","tranceGroup","Players",["All","Group"]);
  menu("tranceOptions","tranceSeconds","Loop length",[10,20,30,45,60,90,120]);
  const chance=slider("tranceOptions","tranceChance","Loop chance",50);
  const silence=slider("pauses","silence","Silence chance",40);
  const rest=slider("pauses","rest","Silence length",2,12,.5," beats");
  rest.min=.5;
  const fadeIn=slider("pauses","fadeIn","Fade in",1,4,.5," beats");
  const fadeOut=slider("pauses","fadeOut","Fade out",2,4,.5," beats");
  const nature=layers.map(name=>[name,slider("natureLayers","nature"+name,name,100)]);
  const wind=$("natureWind");
  const depth=slider("reedControls","reedDepth","Colour depth",100);
  const controls={};
  for(const [key,name] of Object.entries({edge:"Reed edge",spread:"Reed spread",air:"Turbulence",
    impact:"Impact",damping:"Damping",partial:"Harmonic focus"})) {
    const focus=key==="partial";
    const knob=slider("reedControls","reed"+key,name,...(focus?[5,12,.05,"×",2]:[0]));
    const c=controls[key]=automatic(knob,name.toLowerCase(),focus?1:100);
    c.auto.onchange=()=>{
      if(!c.auto.checked) return knob.oninput();
      knob.setAttribute("aria-valuetext","Auto");
      knob.previousElementSibling.textContent="Auto";
    };
    c.auto.onchange();
  }
  const channels=voices.map((voice,i)=>{
    const row=document.createElement("div"),label=document.createElement("label");
    const role=document.createElement("span"),level=document.createElement("small");
    const slider=Object.assign(document.createElement("input"),{type:"range",value:"85"});
    slider.setAttribute("aria-label",voice+" volume");
    label.append(voice,role,slider,level);
    const technique=choices(voice+" technique",techniques[i]);
    const entry=choices(voice+" entry",entries);
    entry.options[0].textContent="Auto entry";
    row.append(label,technique,entry);
    $("voices").append(row);
    return {slider,role,level,technique,entry};
  });

  const speed=slider("trims","faderSpeed","Fader speed",100,200,5,"%",50);
  const trims={};
  for(const [key,name] of Object.entries({
    fm:"FM depth",echo:"Delay return",room:"Reverb",drive:"Distortion",
    compression:"Compression",cutoff:"Low-pass cutoff",resonance:"Resonance"
  })) {
    const knob=slider("trims","trim"+key,name,100,200);
    trims[key]=amount(knob);
    knob.addEventListener("input",()=>{ trims[key]=amount(knob); });
  }

  const skin=$("skin"),experiment=$("experiment"),auto=$("autoSkin");
  const reflect=()=>{
    $("skinValue").textContent=auto.checked?"Auto":skin.value+"%";
    $("experimentValue").textContent=experiment.value+"%";
  };
  skin.oninput=()=>{ auto.checked=false;reflect(); };
  auto.onchange=experiment.oninput=reflect;
  reflect();
  return {
    channels,nature,
    settings:()=>({...spatial.settings(),faderSpeed:amount(speed),quick:$("quickMoves").checked,
      evolution:amount(evolution),listening:amount(listening),
      material:Object.fromEntries(material.map(([key,c])=>[key,c.value()])),
      reedDepth:amount(depth),reed:Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c.value()])),
      wind:amount(wind)*amount($("nature")),
      experiment:amount(experiment),skin:auto.checked?undefined:amount(skin),
      scale:selectors.radioScale.value,progression:selectors.progression.value,rhythm:selectors.radioRhythm.value,
      tranceChance:amount(chance),tranceStyle:selectors.tranceStyle.value,tranceGroup:selectors.tranceGroup.value,
      tranceSeconds:Number(selectors.tranceSeconds.value),silence:amount(silence),rest:rest.valueAsNumber,fadeIn:fadeIn.valueAsNumber,fadeOut:fadeOut.valueAsNumber,
      entries:channels.map(c=>c.entry.value),techniques:channels.map(c=>c.technique.value),trims}),
    display({roles,events,fx,state,answer}) {
      for(const [key,c] of material) c.show(fx.performance[key]);
      const readings=["energy","tension","density"].map(k=>
        k[0].toUpperCase()+k.slice(1)+" "+Math.round(state[k]*100)+"%");
      if(answer) readings.push(voices[answer.voice]+" answers "+voices[answer.from]);
      $("ensembleState").textContent=readings.join(" · ");
      channels.forEach(({role},i)=>{
        const names=new Set(events.filter(e=>e.voice===i).map(e=>e.technique));
        role.textContent=roles[i]+(names.size?" · "+(names.size===1?[...names][0]:"Mixed"):"");
        if(i===4 && fx.reed) {
          role.textContent+=" · "+Math.round(fx.reed.depth*100)+"% colour";
          for(const [key,c] of Object.entries(controls)) c.show(fx.reed[key]);
        }
      });
    },
    monitor(fx) {
      spatial.display(fx);
      channels.forEach(({level},i)=>{
        const value="Auto "+Math.round(fx["level"+i]*100)+"%";
        if(level.textContent!==value) level.textContent=value;
      });
      if(auto.checked && $("skinValue").textContent!=="Auto "+Math.round(fx.skin*100)+"%") {
        skin.value=Math.round(fx.skin*100);
        $("skinValue").textContent="Auto "+skin.value+"%";
      }
    }
  };
}
