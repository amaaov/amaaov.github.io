import {occupancyState,mixedAssignmentCount,MIXED_SIGN,AIRBORNE_SIGN,HOLD_SIGN} from "../../../20260819100800_grip_algebra/holding.js";
import { cycle, labels, picture, names } from "../../../shared/holding/contact.mjs";
import { pairedPickers } from "../../../shared/holding/classics.mjs";
import { groupControl, twelveBeats } from "./joint.mjs";
import { graph, history, motion } from "./diagrams.mjs";

const play = document.querySelector("#play");
const scrub = document.querySelector("#time");
const mode = document.querySelector("#view");
const courts = [...document.querySelectorAll(".court")];
const lang = document.documentElement.lang;
const number = new Intl.NumberFormat(lang);
const percent = new Intl.NumberFormat(lang,{style:"percent",maximumFractionDigits:1});
let time = 0;
let scenes, frame, last;

const {picks,reset} = pairedPickers(courts,refresh,()=>{
  dwells[0].value="1.5";
  dwells[1].value="1";
});
const dwells = picks.map((pick,i)=>{
  const label = document.createElement("label");
  label.textContent = ({en:"Dwell",ru:"Удержание",fi:"Pitoaika"})[lang]+" ";
  const select = document.createElement("select");
  select.className="dwell";
  for (const n of [.5,.75,1,1.25,1.5]) select.add(new Option(number.format(n),n));
  select.value=i ? "1" : "1.5";
  select.onchange=refresh;
  label.append(select);
  const summary=document.createElement("div");
  summary.className="summary";
  pick.after(label,summary);
  return select;
});
const joint=groupControl(lang,percent);
document.querySelector(".rail").after(joint.panel);
const twelve=({en:"12 beats · 4 balls",fi:"12 iskua · 4 palloa",ru:"12 долей · 4 мяча"})[lang];
for(const pick of picks) {
  const extra=document.createElement("optgroup");
  extra.label=twelve;
  for(const word of twelveBeats) extra.append(new Option(word,word));
  pick.append(extra);
  pick.add(new Option("4[44]40","4[44]40"));
}
const pairs = document.createElement("div");
pairs.className="pairs";
pairs.append(reset);
for (const pair of [["3","51"],["42","423"],["441","531"],["55500","50505"],["4","[44]0"],["4","(4,4)"],["4","4[44]40"],twelveBeats,["4","53"],["5","744"],["(4,4)","(4x,4x)"],["4","[33]33"]]) {
  const button = document.createElement("button");
  if(pair===twelveBeats) button.id="twelve";
  button.textContent=pair===twelveBeats ? twelve : pair.join(" / ");
  button.onclick=()=>{
    pair.forEach((source,i)=>{picks[i].value=source; dwells[i].value="1";});
    refresh();
  };
  pairs.append(button);
}
document.querySelector(".controls").before(pairs);

function scene(court,index) {
  const source=picks[index].value, dwell=+dwells[index].value;
  const trace = cycle(source,dwell);
  const period = trace.length/4;
  const letters = [...names.slice(0,picture(source,dwell,0).positions.length)];
  const balls = ({en:"Balls",ru:"Мячей",fi:"Palloja"})[lang];
  const beats = ({en:"Beats per cycle",ru:"Долей в цикле",fi:"Iskuja jaksossa"})[lang];
  const summary=court.querySelector(".summary");
  const signs=trace.map(set=>occupancyState(letters.map(name=>set.includes(name))));
  const visited=document.createElement("strong");
  visited.className="visited";
  const mixed=new Set(trace.filter((_,i)=>signs[i]===MIXED_SIGN));
  const possible=mixedAssignmentCount(letters.length);
  visited.textContent=possible ? mixed.size+" / "+possible : "0";
  const title=({en:"Mixed sets",ru:"Смешанные наборы",fi:"Eri sekatiloja"})[lang];
  const shares=[AIRBORNE_SIGN,MIXED_SIGN,HOLD_SIGN].map(sign=>
    sign+" "+percent.format(signs.filter(s=>s===sign).length/trace.length));
  summary.replaceChildren(balls+" "+letters.length+" · "+beats+" "+period,document.createElement("br"),
    title+" ",visited,document.createElement("br"),shares.join(" · "));
  court.querySelector(".graph").innerHTML = graph(trace);
  court.querySelector(".threads").innerHTML = history(trace,letters,percent);
  const svg=court.querySelector("svg");
  function render(t) {
    const beat = t % period;
    const state = picture(source,dwell,beat);
    const held = labels(state.heldFlags);
    const plain = mode.value==="plain";
    svg.setAttribute("viewBox",`0 0 300 ${plain?212:225+letters.length*17}`);
    court.querySelector(".needle").setAttribute("transform",`translate(${26+218*beat/period})`);
    court.querySelectorAll("[data-state]").forEach(node => node.classList.toggle("here",node.dataset.state===held));
    court.querySelector(".motion").innerHTML = motion(state,letters,plain);
    court.querySelector("span").textContent = (plain ? state.held : held||"0")+" · "+occupancyState(state.heldFlags);
  }
  return {period,render,letters,trace};
}
function refresh(resetGroup=true) {
  pause();
  time=0;
  scenes=courts.map(scene);
  joint.update(scenes,resetGroup===true);
  let length=scenes[0].period;
  while (length%scenes[1].period) length+=scenes[0].period;
  scrub.max=length;
  draw();
}
function draw() {
  document.querySelector("#pair").dataset.mode = mode.value;
  scenes.forEach(scene => scene.render(time));
  scrub.value = time;
  document.querySelector("#clock").textContent = number.format(Math.floor(time*4)/4)+" / "+scrub.max;
}
function pause() {
  cancelAnimationFrame(frame);
  frame = last = undefined;
  play.textContent = play.dataset.play;
}
function advance(now) {
  time = (time + Math.min(80,now-(last??now))/800)%Number(scrub.max);
  last = now;
  draw();
  frame = requestAnimationFrame(advance);
}
play.onclick = () => {
  if (frame !== undefined) return pause();
  play.textContent = play.dataset.pause;
  frame = requestAnimationFrame(advance);
};
scrub.oninput = () => { pause(); time = +scrub.value; draw(); };
mode.onchange = draw;
document.querySelector("#step").onclick = () => { pause(); time = (Math.floor(time*4)+1)%(4*scrub.max)/4; draw(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
refresh();
document.querySelector("#experiment").hidden = false;
