import {permutations} from "../../../shared/holding/atlas.mjs";
import {get,text,experiment,balls,period,exchange,paired,fixed,say,num} from "../../../shared/holding/reader.mjs";
let previous="", rows;
experiment(info=>{
  if(info.word!==previous) {
    previous=info.word;
    rows=permutations(previous);
  }
  const key=get("objective").value;
  const sign=get("direction").value==="min"?1:-1;
  const eligible=rows.filter(row=>!get("free").checked||row.fixedByOrbit===0);
  eligible.sort((a,b)=>sign*(a[key]-b[key])||a.word.localeCompare(b.word));
  const winners=eligible.filter(row=>row[key]===eligible[0][key]);
  text("count",say("Eligible","Подходят","Sopivia")+" "+eligible.length+" / "+rows.length+" · "+
    say("Best","Лучших","Parhaita")+" "+winners.length+" · "+balls+" "+num(info.balls));
  text("winner",winners.length?winners.map(r=>r.word).join(" · "):say("No solution","Нет решений","Ei ratkaisua"));
  const names=[["word","Siteswap"],["exchanges",exchange],["pairs",paired],["period",period],["fixedByOrbit",fixed]];
  get("board").innerHTML=eligible.length?`<thead><tr>${names.map(([,title])=>"<th>"+title+"</th>").join("")}</tr></thead>
  <tbody>${eligible.map(r=>"<tr>"+names.map(([field,title])=>`<td data-title="${title}">${field===key?"<b>"+r[field]+"</b>":r[field]}</td>`).join("")+"</tr>").join("")}</tbody>`:"";
},{reorder:true});
