import {compare} from "./switching.mjs";

const get = id=>document.getElementById(id);
const words = get("experiment").dataset;
const canvas = get("map"), ctx = canvas.getContext("2d");
const h = get("hands"), o = get("objects"), dwell = get("duration");
let data;

function describe(prop) {
  const hand = prop.hand ? words.right : words.left;
  const event = prop.held ? words.release : words.catch;
  const action = hand+" · "+event+" +"+prop.left;
  return prop.held ? action : action+" · "+words.flight+" "+prop.flight;
}

function render() {
  const x = Number(h.value), y = Number(o.value);
  const key = get("filter").value;
  const cell = data.cells[x*60+y];
  for (const slider of [h,o,dwell]) get(slider.id+"Value").value = slider.value;
  const result = get("match");
  result.dataset.match = cell[key];
  result.textContent = cell[key] ? words.yes : words.no;
  ctx.fillStyle="#132f40";
  ctx.fillRect(0,0,600,600);
  ctx.fillStyle="#62dfc2";
  let count=0;
  for (const point of data.cells) {
    if (!point[key]) continue;
    count++;
    ctx.fillRect(10*point.h,10*point.o,10,10);
  }
  get("count").textContent=count+" / 3600";
  ctx.fillStyle="#ffffff80";
  ctx.fillRect(10*x+4,0,2,600);
  ctx.fillRect(0,10*y+4,600,2);
  ctx.beginPath();
  ctx.arc(10*x+5,10*y+5,14,0,Math.PI*2);
  ctx.strokeStyle="#ffcc58";
  ctx.lineWidth=6;
  ctx.stroke();
  const names = "ABC";
  const mapping = key==="renamed" ? cell.assignment : null;
  for (const [index,row] of [...get("pending").rows].entries()) {
    const other = mapping ? names.indexOf(mapping[index]) : index;
    row.cells[0].textContent = mapping ? names[index]+" / "+mapping[index] : names[index];
    row.cells[1].textContent=describe(data.hands[x][index]);
    row.cells[2].textContent=describe(data.objects[y][other]);
  }
}
function select(x,y) {
  h.value=x;
  o.value=y;
  render();
}
function compute() {
  data=compare(Number(dwell.value));
  get("free").textContent="H "+data.empty[0]+" / 60 · O "+data.empty[1]+" / 60";
  render();
}
for (const slider of [h,o,get("filter")]) slider.addEventListener("input",render);
dwell.addEventListener("input",compute);
get("empty").onclick=()=>select(55,55);
get("aligned").onclick=()=>select(49,25);
get("rotated").onclick=()=>select(20,26);
canvas.onclick=event=>{
  const box=canvas.getBoundingClientRect();
  select(Math.floor(60*(event.clientX-box.left)/box.width),Math.floor(60*(event.clientY-box.top)/box.height));
};
compute();
get("experiment").hidden=false;
