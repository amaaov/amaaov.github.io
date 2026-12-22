import {groups} from "../../../shared/holding/classics.mjs";
import {records, eight, decode, readout} from "./recovery.mjs";

const sensor=document.getElementById("sensor");

function strip(side,initial) {
  const panel=document.getElementById(side);
  const get=selector=>panel.querySelector(selector);
  const slider=get(".span"), pattern=get(".pattern"), tape=get(".tape");
  const edits=Array(36).fill(0);
  const classics = groups[2].filter(word=>6%word.length===0 && /^[0-6]+$/.test(word))
    .map(word=>word.repeat(6/word.length));
  for (const word of ["003555","003564",...classics,"023463","063063","463023","153153","000666","001566"])
    pattern.add(new Option(word,word));

  function render(focus) {
    const length=Number(slider.value);
    const mode=sensor.value;
    const source=records.find(record=>record.word===pattern.value).trace.slice(0,length);
    const observed=source.map((pair,i)=>{
      if (edits[i]===1) return null;
      if (edits[i]===3) return "AA";
      if (edits[i]!==2) return pair;
      const change=mode==="both" || mode==="catch" ?
        {A:"B",B:"C",C:"A",".":"A"}[pair[0]] : pair[0]==="."?"A":".";
      return change+pair[1];
    });
    const display=readout(observed.map(pair=>pair??".."),mode);
    get(".length").textContent=length;
    tape.replaceChildren();
    display.forEach((value,i)=>{
      const button=document.createElement("button");
      const label=document.createElement("small");
      label.textContent=i;
      button.dataset.edit=edits[i];
      const shown=edits[i]===1?"?".repeat(value.length):value;
      const state=["",tape.dataset.gap,tape.dataset.error][Math.min(2,edits[i])];
      button.setAttribute("aria-label",[i,...shown,state].join(" "));
      button.append(label,shown.replaceAll(".","·").split("").join("\n"));
      button.onclick=()=>{
        edits[i]=edits[i]>=2?0:edits[i]+1;
        render(i);
      };
      tape.append(button);
      if (focus===i) button.focus({preventScroll:true});
    });
    const result=decode(observed,mode);
    get(".cost").textContent=result.errors;
    get(".count").textContent=result.words.length;
    get(".examples").textContent=result.words.slice(0,4).join("   ");
  }

  slider.oninput=()=>render();
  pattern.onchange=()=>{ edits.fill(0); render(); };
  function preset(type) {
    edits.fill(0);
    if (type==="reset") pattern.value=initial;
    slider.value={reset:9,sparse:10,damage:36,tie:36}[type];
    if (type==="sparse") for (let i=0;i<10;i++) if (!eight.includes(i)) edits[i]=1;
    if (type==="tie") {
      pattern.value=side==="before"?"000666":"001566";
      if (side==="before") for (const i of [2,8,14]) edits[i]=3;
    }
    if (type==="damage") edits.splice(0,3,2,2,1);
    render();
  }
  preset("reset");
  return {render,preset};
}
const panels=[strip("before","003555"),strip("after","003564")];
sensor.onchange=()=>panels.forEach(panel=>panel.render());
for (const type of ["reset","sparse","damage","tie"]) {
  document.getElementById(type).onclick=()=>{
    sensor.value="both";
    panels.forEach(panel=>panel.preset(type));
  };
}
document.getElementById("fallback").hidden=true;
document.getElementById("experiment").hidden=false;
