import {dual,inspect} from "../../../shared/holding/atlas.mjs";
import {get,text,experiment,balls} from "../../../shared/holding/reader.mjs";

function columns(info) {
  return [...info.word].map(h=>`<div><b>${h}</b>${Array.from({length:9},(_,j)=>`<i class="${j<h?"solid":""}"></i>`).join("")}</div>`).join("");
}
const refresh=experiment(info=>{
  const other=inspect(dual(info.word));
  for (const [id,row] of [["top",info],["bottom",other]]) {
    text(id+"Score",row.word+" · "+balls+" "+row.balls);
    get(id).innerHTML=columns(row);
  }
  text("originalCount",info.balls);
  text("otherCount",other.balls);
});
get("turn").onclick=()=>{get("word").value=dual(get("word").value);refresh()};
