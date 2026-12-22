import {schedule,changes,snapshot} from "../../../shared/holding/atlas.mjs";
import {court,timeline} from "../../../shared/holding/court.mjs";
import {get,text,experiment,balls,period,arcs,entries,say,num} from "../../../shared/holding/reader.mjs";

let cycle;
const reset=timeline(tick=>{
  get("stage").innerHTML=court(cycle,tick,Number(get("angle").value));
});
get("angle").oninput=()=>{
  get("stage").innerHTML=court(cycle,Number(get("time").value),Number(get("angle").value));
};

function contactGraph(events) {
  const selector=get("contact");
  const states=events.map(row=>row.held||"∅");
  const edges=new Map();
  if (!states.length) edges.set(snapshot(cycle,0).held||"∅",new Set());
  states.forEach((state,i)=>{
    if (!edges.has(state)) edges.set(state,new Set());
    edges.get(state).add(states[(i+1)%states.length]);
  });
  selector.replaceChildren(...Array.from(edges.keys(),state=>new Option(state,state)));
  const show=()=>{
    const targets=edges.get(selector.value);
    get("successors").replaceChildren(...Array.from(targets,state=>{
      const button=document.createElement("button");
      button.textContent=state;
      button.onclick=()=>{selector.value=state;show();selector.focus()};
      return button;
    }));
    if (!targets.size) text("successors",say("No changes","Без изменений","Ei muutoksia"));
  };
  selector.onchange=show;
  show();
}

function landingState(word,beat) {
  const occupied=Array(9).fill(0);
  for(let i=beat-9;i<beat;i++) {
    const target=i+Number(word[(i%word.length+word.length)%word.length]);
    if(target>=beat) occupied[target-beat]=1;
  }
  return occupied.join("");
}

experiment(info=>{
  const dwell=Number(get("dwell").value);
  cycle=schedule(info.word,dwell,get("mode").value);
  text("duration",num(dwell/10));
  get("facts").innerHTML=entries([[balls,info.balls],[say("Shortest word","Кратчайшая запись","Lyhin jakso"),info.root],
    [period,info.period],[say("Orbit sizes","Мячей на орбитах","Palloja kiertoradoilla"),info.orbits.join(" + ")||"0"]]);
  for(const panel of document.querySelectorAll("[data-panel]")) panel.hidden=panel.dataset.panel!==get("view").value;
  get("map").innerHTML=arcs(info);
  text("slots",info.word+" → "+info.landings.join(" "));
  get("states").innerHTML=[...info.word].map((h,i)=>`<li>${i} · ${landingState(info.word,i)} <b>${h}</b> ${landingState(info.word,i+1)}</li>`).join("");
  const events=changes(cycle);
  contactGraph(events);
  text("total",say("Changes","Смены","Muutoksia")+" · "+events.length);
  get("history").innerHTML=events.map(e=>`<li>${num(e.tick/10)} · ${e.labels.join(" ")} <b>${e.held||"∅"}</b></li>`).join("")||
    "<li>"+(snapshot(cycle,0).held||"∅")+"</li>";
  text("proof","import Juggling\nopen Siteswap\nexample : Vanilla ["+[...info.word].join(", ")+"] := by decide");
  reset(cycle.duration);
});
