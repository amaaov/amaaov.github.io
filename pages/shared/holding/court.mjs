import {snapshot} from "./atlas.mjs";
import {get,text,num,say} from "./reader.mjs";

export function court(cycle,tick,yaw=0) {
  const {positions,held}=snapshot(cycle,tick);
  const angle=yaw*Math.PI/180;
  const project=(x,y,z)=>{
    const depth=x*Math.sin(angle)+z*Math.cos(angle);
    const scale=420/(520-depth);
    return [210+(x*Math.cos(angle)-z*Math.sin(angle))*scale,226-y*scale+depth*.16,scale];
  };
  function point(p,f) {
    const hand=p.j%2===0 ? -1:1;
    const target=p.height%2===0 ? hand:-hand;
    const side=hand===target ? 1:0;
    const arc=4*f*(1-f);
    const x=hand*103*(1-f)+target*103*f+side*hand*40*arc;
    const height=arc*Math.min(220,13*(p.flight/10)**2);
    return project(x,height,side*35*arc);
  }
  const palms=[-1,1].map(side=>{
    const [x,y]=project(side*103,0,0);
    return `<path d="M${x-39} ${y+9} q39 30 78 0" fill="none" stroke="currentColor" stroke-width="5"/>`;
  });
  const paths=positions.filter(p=>!p.held).map(p=>{
    const samples=Array.from({length:31},(_,i)=>point(p,i/30).slice(0,2).join(","));
    return `<polyline points="${samples.join(" ")}" fill="none" stroke="currentColor" opacity=".5" stroke-dasharray="3 4"/>`;
  });
  const balls=positions.map(p=>{
    const side=(p.j+p.height)%2===0?-1:1;
    const [x,y,k]=p.held?project(side*103,0,0):point(p,p.progress);
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <circle r="19" fill="var(--accent)"/>${p.held?'<circle r="24" fill="none" stroke="currentColor" stroke-width="2"/>':""}
      <text y="7" text-anchor="middle" fill="var(--paper)" font-size="21" font-weight="bold">${p.label}</text></g>`;
  });
  return `<svg viewBox="0 0 420 268" aria-hidden="true">${[...palms,...paths,...balls].join("")}</svg>
    <div>${say("Held","В руках","Käsissä")} · ${held||"∅"}</div>`;
}

export function timeline(draw) {
  let timer;
  const slider=get("time"), button=get("play");
  const stop=()=>{clearInterval(timer);timer=null;button.textContent=button.dataset.play};
  function show() {
    text("clock",num(Number(slider.value)/10));
    draw(Number(slider.value));
  }
  function advance() {
    slider.value=(Number(slider.value)+1)%(Number(slider.max)+1);
    show();
  }
  get("step").onclick=()=>{stop();advance()};
  button.onclick=()=>{
    if(timer) return stop();
    button.textContent=button.dataset.pause;
    timer=setInterval(advance,120);
  };
  get("word").addEventListener("input",stop);
  slider.oninput=()=>{stop();show()};
  document.addEventListener("visibilitychange",stop);
  return duration=>{stop();slider.max=duration-1;slider.value=0;show()};
}
