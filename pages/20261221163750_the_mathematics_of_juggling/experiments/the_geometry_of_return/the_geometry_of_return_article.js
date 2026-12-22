import { walks, absences, untilHeld } from "./walks.mjs";

const route = document.querySelector("#route");
const cursor = document.querySelector("#event");
const watch = document.querySelector("#watch");
const dial = document.querySelector("#dial");
const letters = "ABCDE";
function xy(r,angle) {
  return [r*Math.sin(angle),-r*Math.cos(angle)];
}
function draw() {
  const walk = walks[+route.value];
  const size = walk.length;
  const current = +cursor.value;
  const target = +watch.value;
  const angle = 2*Math.PI/size;
  const tracks = [...letters].map((label,i) => {
    const r = 51+18*i;
    const cells = walk.map((mask,j) => {
      const start = xy(r,(j+0.045)*angle);
      const end = xy(r,(j+0.955)*angle);
      const ink = i===target ? "#a83b19" : "#1d5948";
      return `<path d="M${start} A ${r} ${r} 0 0 1 ${end}" stroke="${mask & (1<<i)?ink:"#d4d7c1"}"
        stroke-width="${i===target?15:11}" fill="none"/>`;
    });
    const [x,y] = xy(r,(current+0.5)*angle);
    return cells.join("") + `<circle cx="${x}" cy="${y}" r="5" fill="#fffdf5" stroke="#19362c"/>`;
  });
  const held = [...letters].filter((_,i)=>walk[current] & (1<<i)).join("");
  dial.innerHTML = tracks.join("") +
    `<text y="6" text-anchor="middle" fill="#173c32" font-size="21">${held}</text>
    <path d="M0 -140l-5 7h10z" fill="#19362c"/>`;
  const waits = absences(walk,target);
  document.querySelector("#now").textContent = (current+1)+" / "+size;
  document.querySelector("#held").textContent = held;
  document.querySelector("#wait").textContent = untilHeld(walk,current,target);
  document.querySelector("#max").textContent = Math.max(...waits);
  document.querySelector("#gaps").textContent = waits.join(", ");
}
function reset() {
  cursor.value=0;
  cursor.max=walks[+route.value].length-1;
  draw();
}
document.querySelector("#next").onclick = () => {
  cursor.value=(+cursor.value+1)%walks[+route.value].length;
  draw();
};
document.querySelector("#longest").onclick = () => {
  const walk = walks[+route.value];
  const target = +watch.value;
  const maximum = Math.max(...absences(walk,target));
  cursor.value = walk.findIndex((_,i)=>untilHeld(walk,i,target)===maximum);
  draw();
};
route.onchange = reset;
watch.onchange = draw;
cursor.oninput = draw;
reset();

document.querySelector("#experiment").hidden = false;
