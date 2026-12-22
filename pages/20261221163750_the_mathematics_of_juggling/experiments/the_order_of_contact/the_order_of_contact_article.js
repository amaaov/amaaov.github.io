import { phase, names, picture } from "../../../shared/holding/contact.mjs";
import { pairedPickers } from "../../../shared/holding/classics.mjs";

const slider = document.querySelector("#dwell");
const number = new Intl.NumberFormat(document.documentElement.lang);
const palette = ["#ff9379","#72deca","#efcf79","#d1b3ff","#80caff","#ffacc9","#bcde86","#ffbc78","#c3c4ff"];
const panels = [...document.querySelectorAll("[data-word]")];
const {picks,reset}=pairedPickers(panels,refresh,()=>{ slider.value=slider.defaultValue; });
document.querySelector("#align").after(reset);

function score(svg,trace,count) {
  const width = 270 / trace.length;
  const baseline = 78+31*count;
  const high = Math.max(2,...trace.map(s=>s.length));
  const y = state => baseline-state.length*36/high;
  const interval = Math.ceil(trace.length/40)*4;
  svg.setAttribute("viewBox",`0 0 302 ${baseline+13}`);
  const rows = [...names.slice(0,count)].map((letter,i) =>
    `<text x="5" y="${40+31*i}" fill="${palette[i]}">${letter}</text>` +
    trace.map((state,j) => `<rect x="${26+j*width}" y="${24+31*i}" rx="${Math.min(1,width/5)}" width="${width-Math.min(.8,width/8)}"
      height="21" fill="${state.includes(letter)?palette[i]:"#343747"}"/>`).join(""));
  const grid = trace.map((state,j) => {
    const x = 26+j*width;
    const prev = trace[(j+trace.length-1)%trace.length];
    const both = [...state].some(l=>!prev.includes(l)) && [...prev].some(l=>!state.includes(l));
    return (j%interval===0 ? `<text x="${x}" y="14" fill="currentColor">${j/4}</text>` : "") +
      (state===prev ? "" : `<path d="M${x} 19v${1+31*count}" stroke="${both?"#fff":"#9295ad"}"
        stroke-width="${both?2:0.6}"/>`) +
      (both ? `<circle cx="${x}" cy="${baseline-51}" r="3" fill="white"/>` : "");
  });
  const line = trace.map(s=>`V${y(s)}h${width}`).join("");
  svg.innerHTML = rows.join("") + grid.join("") +
    `<text x="4" y="${baseline-31}">${high}</text><text x="4" y="${baseline+4}">0</text>
    <path d="M26 ${y(trace.at(-1))}${line}" stroke="#f8efdf" stroke-width="2" fill="none"/>`;
}
function refresh() {
  const dwell = +slider.value;
  document.querySelector("#value").textContent = number.format(dwell);
  panels.forEach((section,i) => {
    const source=picks[i].value;
    const { trace, changes, range } = phase(source, dwell);
    score(section.querySelector("svg"),trace,picture(source,dwell,0).positions.length);
    section.querySelector(".steps").textContent = changes;
    section.querySelector(".span").textContent = [...new Set(range)].join("–");
    section.querySelector(".period").textContent = trace.length/4;
  });
  const index = dwell < 1 ? 0 : dwell === 1 ? 1 : 2;
  document.querySelectorAll(".finding").forEach((el,i) => el.hidden = index !== i || !picks.some(p=>p.value==="3"));
}
slider.oninput = refresh;
document.querySelector("#align").onclick = () => { slider.value=1; refresh(); };
refresh();
document.querySelector("#experiment").hidden = false;
