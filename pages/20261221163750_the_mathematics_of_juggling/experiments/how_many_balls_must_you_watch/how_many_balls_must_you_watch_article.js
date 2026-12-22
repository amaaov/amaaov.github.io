import {catalogue,compatible,unrestrictedUnique} from "./reconstruction.mjs";

const get=id=>document.getElementById(id);
const size=get("size"), other=get("other");
let candidates, observed;

function strip(id,word,compare) {
  const box=get(id);
  box.style.setProperty("--columns",word.length===126 ? 18 : word.length===40 ? 10 : 13);
  box.replaceChildren(...[...word].map((c,i)=>{
    const cell=document.createElement("span");
    const known=observed.includes(c);
    cell.textContent=known || id!=="visible" ? c : "·";
    cell.classList.toggle("known",known);
    cell.classList.toggle("different",Boolean(compare && c!==compare[i]));
    return cell;
  }));
}

function draw() {
  const first=candidates[0], second=candidates[Number(other.value)-1];
  strip("visible",first);
  strip("original",first,second);
  get("alternative").hidden=!second;
  if (second) strip("comparison",second,first);
}

function filter() {
  observed=[...get("observed").querySelectorAll('[aria-pressed="true"]')].map(b=>b.textContent).join("");
  candidates=compatible(Number(size.value),observed);
  get("remaining").textContent=candidates.length;
  const status=candidates.length>1 ? "many"
    : size.value!=="9" || unrestrictedUnique(observed) ? "proven" : "unknown";
  for (const id of ["many","proven","unknown"]) get(id).hidden=status!==id;
  other.replaceChildren(...candidates.slice(1).map((_,i)=>new Option(i+2,i+2)));
  draw();
}

function reset() {
  const n=Number(size.value);
  const preset={5:"1",7:"157",9:"8"}[n];
  get("total").textContent=catalogue(n).length;
  get("scope9").hidden=n!==9;
  get("scopeAll").hidden=n===9;
  get("observed").replaceChildren(...Array.from({length:n},(_,i)=>{
    const button=document.createElement("button");
    button.textContent=i+1;
    button.id="watch"+(i+1);
    button.setAttribute("aria-pressed",preset.includes(button.textContent));
    button.onclick=()=>{
      button.setAttribute("aria-pressed",button.getAttribute("aria-pressed")!=="true");
      filter();
    };
    return button;
  }));
  filter();
}

get("erase").onclick=()=>{
  for (const b of get("observed").children) b.setAttribute("aria-pressed",false);
  filter();
};
size.onchange=reset;
other.onchange=draw;
reset();
get("experiment").hidden=false;
get("fallback").hidden=true;
