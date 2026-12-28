import { voices, techniques } from "./music.mjs";
import { scales, progressions } from "./harmony.mjs";
import { rhythms, entries } from "./rhythms.mjs";
import { layers } from "./nature.mjs";

const $=id=>document.getElementById(id);
const amount=el=>el.valueAsNumber/100;

const title={"Euclidean 5/8":"Euclidean 5 in 8",Fifths:"Circle of fifths",Fourths:"Circle of fourths",Coltrane:"Coltrane circle",
  PLR:"Neo-Riemannian PLR",Aksak:"Aksak 7/8",Karsilama:"Karşılama 9/8","Sama’i":"Sama’i 10/8"};

function choices(name,options) {
  const select=document.createElement("select");
  select.setAttribute("aria-label",name);
  select.add(new Option("Auto",""));
  for(const item of options) {
    select.add(new Option(title[item]||item,item));
  }
  return select;
}

function slider(group,id,name,value,max=100,step=1,unit="%",min=0) {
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

function spatialControls() {
  const format=n=>n===0?"Center":(n<0?"L ":"R ")+Math.abs(n);
  function automatic(input,name) {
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
      value:()=>auto.checked?undefined:amount(input),
      show(n) {
        if(!auto.checked || n===undefined) return;
        input.value=Math.round(n*100);
        input.oninput();
      }
    };
  }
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
      pans.forEach((pan,i)=>pan.show(fx.pans[i]));
      space.show(fx.space);
    }
  };
}

export function mixerControls() {
  const spatial=spatialControls();
  const selectors={};
  for(const [key,name,list] of [["radioScale","Scale",Object.keys(scales)],
    ["progression","Progression",progressions],["radioRhythm","Rhythm",Object.keys(rhythms)]]) {
    const label=document.createElement("label");
    const select=choices(name,list);
    select.id=key;
    selectors[key]=select;
    label.append(name,select);
    $("harmony").append(label);
  }
  const silence=slider("pauses","silence","Silence chance",40);
  const rest=slider("pauses","rest","Silence length",2,12,.5," beats");
  rest.min=.5;
  const fadeIn=slider("pauses","fadeIn","Fade in",1,4,.5," beats");
  const fadeOut=slider("pauses","fadeOut","Fade out",2,4,.5," beats");
  const nature=layers.map(name=>[name,slider("natureLayers","nature"+name,name,100)]);
  const channels=voices.map((voice,i)=>{
    const row=document.createElement("div"),label=document.createElement("label");
    const role=document.createElement("span");
    const slider=Object.assign(document.createElement("input"),{type:"range",value:"85"});
    slider.setAttribute("aria-label",voice+" volume");
    label.append(voice,role,slider);
    const technique=choices(voice+" technique",techniques[i]);
    const entry=choices(voice+" entry",entries);
    entry.options[0].textContent="Auto entry";
    row.append(label,technique,entry);
    $("voices").append(row);
    return {slider,role,technique,entry};
  });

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
    settings:()=>({...spatial.settings(),experiment:amount(experiment),skin:auto.checked?undefined:amount(skin),
      scale:selectors.radioScale.value,progression:selectors.progression.value,rhythm:selectors.radioRhythm.value,
      silence:amount(silence),rest:rest.valueAsNumber,fadeIn:fadeIn.valueAsNumber,fadeOut:fadeOut.valueAsNumber,
      entries:channels.map(c=>c.entry.value),techniques:channels.map(c=>c.technique.value),trims}),
    display({roles,events,fx}) {
      spatial.display(fx);
      channels.forEach(({role},i)=>{
        const names=new Set(events.filter(e=>e.voice===i).map(e=>e.technique));
        role.textContent=roles[i]+(names.size?" · "+(names.size===1?[...names][0]:"Mixed"):"");
      });
      if(auto.checked) {
        skin.value=Math.round(fx.skin*100);
        $("skinValue").textContent="Auto "+skin.value+"%";
      }
    }
  };
}
