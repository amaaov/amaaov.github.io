import {permutations,inspect,schedule,snapshot} from "../../../shared/holding/atlas.mjs";
import {get,text,experiment,balls,period,exchange,arcs,entries,say} from "../../../shared/holding/reader.mjs";

function show(info) {
  get("map").innerHTML=arcs(info);
  const cycle=schedule(info.word,10);
  const held=[...info.word].map((_,i)=>snapshot(cycle,(10*i+1)%cycle.duration).held.length);
  get("facts").innerHTML=entries([[balls,info.balls],[exchange,info.exchanges],[period,info.period],
    [say("Held at each beat","В руках по долям","Käsissä iskuittain"),held.join(" · ")]]);
  text("slots",info.word+" → "+info.landings.join(" "));
}
get("pick").onchange=()=>show(inspect(get("pick").value));
experiment(info=>{
  const options=permutations(info.word);
  get("answer").hidden=!options.length;
  text("count",say("Valid orders","Допустимых порядков","Kelvollisia järjestyksiä")+" · "+options.length);
  if (!options.length) return;
  get("pick").replaceChildren(...options.map(o=>new Option(o.word,o.word)));
  if (options.some(o=>o.word===info.word)) get("pick").value=info.word;
  show(inspect(get("pick").value));
},{reorder:true});
