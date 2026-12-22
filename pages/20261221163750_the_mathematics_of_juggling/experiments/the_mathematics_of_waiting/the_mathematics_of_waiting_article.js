import {routes,nextCatches} from "./routes.mjs";
import {untilHeld} from "../the_geometry_of_return/walks.mjs";

const get=id=>document.getElementById(id);
const show=(id,value)=>{ get(id).textContent=value };
const balls=get("balls"), limit=get("limit"), track=get("track"), position=get("position");
let path, longest, labels;

function draw() {
  const step=Number(position.value);
  const ball=Number(track.value);
  const mask=path[step];
  const held=labels.filter(i=>mask & (1<<i)).map(i=>i+1).join("");
  show("heldSet",held);
  show("future",nextCatches(path,step,(labels.length+1)/2).join(""));
  show("wait",untilHeld(path,step,ball));
  show("step",step);
  show("chosen",ball+1);
  const offsets=Array.from({length:10},(_,i)=>i);
  get("roll").innerHTML="<span></span>"+offsets.map(i=>`<span>${i}</span>`).join("")+
    labels.map(i=>{
      const selected=i===ball?"selected":"";
      return `<span class="${selected}">${i+1}</span>`+offsets.map(offset=>{
        const occupied=path[(step+offset)%path.length] & (1<<i);
        return `<span class="${selected} ${occupied?"occupied":""}"></span>`;
      }).join("");
    }).join("");
  const first=Array.from({length:10},(_,k)=>path[(step+k)%path.length] & (1<<ball));
  const heldAt=first.flatMap((bit,i)=>bit?[i]:[]);
  show("heldAt",heldAt.join(", "));
}

function chooseRoute() {
  const n=Number(balls.value);
  const bound=Number(limit.value);
  const next=routes[n][bound<n+2 ? 1 : 0];
  show("deadline",bound);
  if (next===path) return;
  path=next;
  longest={wait:-1};
  for (const ball of labels) {
    for(let step=0;step<path.length;step++) {
      const wait=untilHeld(path,step,ball);
      if(wait>longest.wait) longest={ball,step,wait};
    }
  }
  show("period",path.length);
  show("maximum",longest.wait);
  show("states",new Set(path).size);
  position.max=path.length-1;
  position.value=0;
  draw();
}

function reset() {
  const n=Number(balls.value);
  labels=Array.from({length:n},(_,i)=>i);
  track.replaceChildren(...labels.map(i=>new Option(i+1,i)));
  limit.min=n;
  limit.max=n+2;
  limit.value=n;
  chooseRoute();
}

function move(delta) {
  position.value=(Number(position.value)+delta+path.length)%path.length;
  draw();
}
balls.onchange=reset;
limit.oninput=chooseRoute;
position.oninput=draw;
track.onchange=draw;
get("next").onclick=()=>move(1);
get("previous").onclick=()=>move(-1);
get("start").onclick=()=>{position.value=0;draw()};
get("longest").onclick=()=>{
  track.value=longest.ball;
  position.value=longest.step;
  draw();
};
reset();
get("experiment").hidden=false;
get("fallback").hidden=true;
