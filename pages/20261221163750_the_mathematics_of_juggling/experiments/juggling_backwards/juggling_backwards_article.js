import {reverseTime,inspect} from "../../../shared/holding/atlas.mjs";
import {get,text,experiment,entries,say} from "../../../shared/holding/reader.mjs";
const refresh=experiment(info=>{
  const arrival=[];
  info.landings.forEach((j,i)=>arrival[j]=info.word[i]);
  text("arrival",arrival.join(" "));
  const literal=inspect([...info.word].reverse().join(""));
  text("literal",literal.word+" · "+(literal.valid?say("valid","допустимо","kelpaa"):say("collision at ","совпадение в позиции ","päällekkäisyys kohdassa ")+literal.collision));
  const other=inspect(reverseTime(info.word));
  for(const [id,r] of [["front",info],["back",other]]) {
    const releases=[...r.word].filter((h,j)=>h==="1" && r.word.at(j-1)>"2").length;
    text(id,r.word);
    get(id+"Facts").innerHTML=entries([["A",r.exchanges],["B",r.pairs],["P",releases]]);
  }
});
get("turn").onclick=()=>{get("word").value=reverseTime(get("word").value);refresh()};
