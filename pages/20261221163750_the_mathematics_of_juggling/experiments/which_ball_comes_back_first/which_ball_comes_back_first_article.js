import {schedule,changes,snapshot} from "../../../shared/holding/atlas.mjs";
import {experiment,get,text,num,say} from "../../../shared/holding/reader.mjs";
import {signature} from "../../../20260819100800_grip_algebra/analysis/lean/validation/signature.mjs";

const refresh=experiment(({word})=>{
  const split=get("split").checked;
  get("together").hidden=split;
  get("hands").hidden=!split;
  const dwell=split ? [Number(get("even").value),Number(get("odd").value)] : Number(get("dwell").value);
  for (const id of ["dwell","even","odd"]) text(id+"Time",num(Number(get(id).value)/10));
  const orders=[];
  for (const mode of ["fixed","early"]) {
    const cycle=schedule(word,dwell,mode);
    const events=changes(cycle);
    const states=events.length ? events.map(e=>e.held) : [snapshot(cycle,0).held];
    orders.push(signature(states.map(held=>cycle.routes.map(route=>held.includes(route[0].label)))));
    const origin=cycle.slots.find(event=>event?.label==="A"&&!event.hold);
    const start=origin ? events.findIndex(row=>row.tick===(origin.release+cycle.duration)%cycle.duration) : 0;
    const ordered=events.slice(start).concat(events.slice(0,start));
    const immediate=ordered.filter((row,i)=>row.labels.some(label=>label[0]==="−" &&
      ordered[(i+1)%ordered.length].labels.includes("+"+label[1])));
    text(mode+"Total",say("Changes","Смены","Muutoksia")+" "+events.length+" · "+
      say("Immediate","Сразу","Heti")+" "+immediate.length);
    get(mode).innerHTML=ordered.map(row=>`<li><span>${num(row.tick/10)}</span>
      <b>${row.labels.join(" ")}</b><span>${row.held||"∅"}</span></li>`).join("");
    get(mode).scrollTop=0;
  }
  text("order",orders[0]===orders[1] ?
    say("Same contact order","Порядок контактов совпадает","Sama kosketusjärjestys") :
    say("Different contact orders","Порядок контактов различается","Eri kosketusjärjestys"));
});

get("swap").onclick=()=>{
  const a=get("even"), b=get("odd");
  [a.value,b.value]=[b.value,a.value];
  refresh();
};
