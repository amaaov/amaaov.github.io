import { voices, techniques } from "./music.mjs";

const $=id=>document.getElementById(id);
const amount=el=>el.valueAsNumber/100;

export function mixerControls(changeVolume) {
  const channels=voices.map((voice,i)=>{
    const row=document.createElement("div"),label=document.createElement("label");
    const role=document.createElement("span");
    const slider=Object.assign(document.createElement("input"),{type:"range",value:"85"});
    slider.setAttribute("aria-label",voice+" volume");
    slider.oninput=()=>changeVolume(i,amount(slider));
    label.append(voice,role,slider);
    const technique=document.createElement("select");
    technique.setAttribute("aria-label",voice+" technique");
    technique.add(new Option("Auto",""));
    for(const name of techniques[i]) technique.add(new Option(name,name));
    row.append(label,technique);
    $("voices").append(row);
    return {slider,role,technique};
  });

  const trims={};
  for(const [key,name] of Object.entries({
    fm:"FM depth",echo:"Delay return",room:"Reverb",drive:"Distortion",
    compression:"Compression",cutoff:"Low-pass cutoff",resonance:"Resonance"
  })) {
    const label=document.createElement("label"),value=document.createElement("span");
    const knob=Object.assign(document.createElement("input"),{type:"range",max:"200",value:"100"});
    knob.setAttribute("aria-label",name);
    knob.oninput=()=>{
      trims[key]=amount(knob);
      value.textContent=knob.value+"%";
    };
    knob.oninput();
    label.append(name,value,knob);
    $("trims").append(label);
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
    channels,
    settings:()=>({experiment:amount(experiment),skin:auto.checked?undefined:amount(skin),
      techniques:channels.map(c=>c.technique.value),trims}),
    display({roles,events,fx}) {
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
