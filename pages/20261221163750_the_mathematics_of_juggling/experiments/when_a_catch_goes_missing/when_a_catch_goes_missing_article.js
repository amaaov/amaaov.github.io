import { observe } from "./observations.mjs";

const get=id=>document.getElementById(id);
const size=get("size"), labels=get("labels"), lengthInput=get("length"), slots=get("slots");
let view;
const hidden=new Set();

function render(focus) {
  const length=Number(lengthInput.value);
  get("lengthValue").textContent=length;
  get("remaining").textContent=view.matches(length,hidden);
  slots.replaceChildren();
  for (let i=0;i<length;i++) {
    const button=document.createElement("button");
    const number=document.createElement("small");
    number.textContent=i+1;
    const value=hidden.has(i)?"?":view.word[i];
    button.append(number,value==="."?"·":value);
    button.setAttribute("aria-label",[i+1,hidden.has(i)?slots.dataset.hidden:value==="."?slots.dataset.other:value].join(", "));
    button.setAttribute("aria-pressed",hidden.has(i));
    button.onclick=()=>{
      if (!hidden.delete(i)) hidden.add(i);
      render(i);
    };
    slots.append(button);
    if (i===focus) button.focus({preventScroll:true});
  }
}

function show(indices=[],length=view.word.length) {
  hidden.clear();
  for (const i of indices) hidden.add(i);
  lengthInput.value=length;
  render();
}

function select(initial=false) {
  view=observe(Number(size.value),labels.value,Number(get("missing").value));
  get("layer").hidden=size.value!=="4";
  get("scope9").hidden=size.value!=="9";
  get("scopeAll").hidden=size.value==="9";
  get("total").textContent=view.matches(0);
  get("worst").disabled=!view.erase.length;
  get("sparse").hidden=size.value!=="9" || labels.value!=="1";
  lengthInput.max=view.word.length;
  show([],initial?21:view.word.length);
}

function populate(initial=false) {
  labels.replaceChildren();
  for (let a=1;a<=size.value;a++) labels.add(new Option(a,a));
  for (let a=1;a<size.value;a++) for (let b=a+1;b<=size.value;b++) {
    labels.add(new Option(a+" + "+b,String(a)+b));
  }
  select(initial);
}
size.onchange=()=>populate();
get("missing").onchange=()=>select();
labels.onchange=()=>select();
lengthInput.oninput=()=>render();
get("reset").onclick=()=>show();
get("worst").onclick=()=>show(view.erase);
get("sparse").onclick=()=>show(Array.from(view.word,(_,i)=>i).filter(i=>![0,31,39].includes(i)));
populate(true);
get("experiment").hidden=false;
get("fallback").hidden=true;
