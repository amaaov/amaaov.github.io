import {sweep} from "./sweep.mjs";

const get=id=>document.getElementById(id);
const show=(id,value)=>{ get(id).textContent=value };
const position=get("window");
let result;

function draw() {
  const start=Number(position.value)-1;
  const {sequence,small,large,previous,valid}=result.windows[start];
  show("index",start+1);
  show("sequence",sequence);
  show("large",valid ? large : "–");
  show("small",new Set(small).size===4 ? small : "–");
  get("clash").hidden=valid;
  get("repeat").hidden=previous===undefined;
  if (previous!==undefined) show("earlier",previous+1);
  const cells=get("grid").children;
  for (let i=0;i<cells.length;i++) {
    cells[i].classList.toggle("lit",(i-start+cells.length)%cells.length<5);
    cells[i].classList.toggle("first",i===start);
  }
}

function choose() {
  result=sweep(Number(get("shift").value));
  for (const id of ["fours","fives","invalid"]) show(id,result[id]);
  get("locate").disabled=result.problem===undefined;
  get("grid").replaceChildren(...[...result.word].map(number=>{
    const cell=document.createElement("span");
    cell.textContent=number;
    if (number==="8" || number==="9") cell.className="fixed";
    return cell;
  }));
  draw();
}

function move(i) {
  position.value=1+(i+126)%126;
  draw();
}

position.oninput=draw;
get("back").onclick=()=>move(Number(position.value)-2);
get("advance").onclick=()=>move(Number(position.value));
get("locate").onclick=()=>move(result.problem);
get("shift").onchange=choose;
choose();
get("experiment").hidden=false;
get("fallback").hidden=true;
