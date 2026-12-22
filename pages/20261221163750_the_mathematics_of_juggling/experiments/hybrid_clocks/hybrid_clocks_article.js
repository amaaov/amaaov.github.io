import {multipliers,edits,original,witnesses,alternatives,signShares,sumClock,erasedTriples} from "./hybrid.mjs";

const get=id=>document.getElementById(id);
const period=get("period"), slope=get("slope"), pick=get("pick");
const words=get("experiment").dataset;
let base=[], rows=[];

function showEdit() {
  const changed=rows[pick.value-1];
  get("which").value=changed ? pick.value : "–";
  const board=get("board");
  board.replaceChildren();
  board.style.gridTemplateColumns="repeat("+base.length+",1fr)";
  for (const [i,h] of base.entries()) {
    const pair=document.createElement("div");
    const b=changed?.[i];
    for(const value of [h,b]) {
      const tile=document.createElement("span");
      tile.textContent=value??"–";
      if(value===0) tile.className="rest";
      pair.append(tile);
    }
    if(changed && h!==b) pair.className="changed";
    board.append(pair);
  }
  const solo=changed?.[0] ? 2 : 0;
  get("solo").textContent=changed ? solo : "–";
  get("double").textContent=changed ? base.length-1-solo/2 : "–";
}

function choose() {
  const n=+period.value, a=+slope.value;
  const best=slope.value==="best";
  base=best ? witnesses[n] : a ? original(n,a) : [];
  rows=best ? alternatives(base) : a ? edits(n,a) : [];
  get("moves").textContent=rows.length;
  get("ambiguous").textContent=erasedTriples(base,rows);
  get("note").textContent=rows.length ? words.compare : a ? words.none : words.even;
  pick.max=Math.max(1,rows.length);
  pick.value=1;
  pick.disabled=!rows.length;
  showEdit();
}

function reset() {
  const n=+period.value;
  slope.replaceChildren(...multipliers(n).map(a=>new Option(a,a)));
  if(witnesses[n]) slope.add(new Option(words.best,"best"));
  if(n===7) slope.value="2";
  slope.disabled=!slope.length;
  choose();
}
for(let n=3;n<=15;n++) period.add(new Option(n,n));
period.value="7";
period.onchange=reset;
slope.onchange=choose;
pick.oninput=showEdit;
reset();

const rates={
  sum:[1,Math.SQRT2,1+Math.SQRT2],
  independent:[1,Math.SQRT2,Math.sqrt(3)],
  locked:[1,Math.SQRT2,Math.sqrt(8)],
  rational:[1,7/5,12/5]
};
const limits={
  independent:Array(3).fill(["8/27","2/3","1/27"]),
  locked:[["1/3","11/18","1/18"],["2/9","7/9","0"],["1/3","11/18","1/18"]],
  rational:[["5/18","209/315","37/630"],["106/315","209/315","0"],["53/210","209/315","53/630"]]
};
function measure() {
  const mode=get("speed").value, select=get("phase");
  const isSum=mode==="sum", choice=select.selectedIndex;
  get("duty").disabled=!isSum;
  const m=isSum ? +get("duty").value : 20;
  const clock=sumClock(m,choice);
  get("held").value=clock.duty;
  for(const [index,label] of clock.labels.entries()) select.options[index].text=label;
  const phase=clock.offset, duty=m/60;
  const frequencies=rates[mode];
  const canvas=get("trace"), ctx=canvas.getContext("2d");
  ctx.fillStyle="#132f40";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const narrow=canvas.clientWidth<540;
  const margin=narrow ? 88 : 48;
  ctx.font=narrow ? "bold 37px system-ui" : "bold 23px system-ui";
  for(let i=0;i<4;i++) {
    ctx.fillStyle=["#68deca","#fed07e","#b5adff","#fff"][i];
    ctx.fillText(["A","B","C","κ"][i],6,(narrow?39:35)+i*48);
    for(let x=0;x<canvas.width-margin;x++) {
      const held=frequencies.map((rate,j)=>(rate*5*(x+.5)/(canvas.width-margin)+(j===2?phase:0))%1<duty);
      if(i===3 ? held.every(Boolean) : held[i]) ctx.fillRect(x+margin,13+i*48,1,25);
    }
  }
  const shares=signShares(frequencies,phase,+get("horizon").value,duty);
  const exact=isSum ? [clock.free,clock.mixed,clock.fraction] : limits[mode][choice];
  for(const [i,prefix] of ["free-","mixed-",""].entries()) {
    get(prefix+"measure").textContent=shares[i].toLocaleString(document.documentElement.lang,
      {style:"percent",minimumFractionDigits:4,maximumFractionDigits:4});
    get(prefix+"limit").textContent=exact[i];
  }
}
get("duty").oninput=measure;
get("speed").onchange=()=>{get("duty").value=20;measure()};
for(const id of ["phase","horizon"]) get(id).onchange=measure;
get("experiment").hidden=false;
measure();
