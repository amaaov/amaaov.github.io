import { classify, compare, engines } from "./panel.mjs";

const get=id=>document.getElementById(id);
const source=get("pattern"), cursor=get("quarter"), register=get("register");
const reference=get("reference"), measure=get("measure"), message=get("problem");
const lang=document.documentElement.lang;
const say=(en,ru,fi)=>({en,ru,fi})[lang];
const format=new Intl.NumberFormat(lang);
const headings=[...register.querySelectorAll("thead [data-slot]")];

function buildTable() {
  const table=register.querySelector("table");
  let body;
  return engines.map((name,i)=>{
    reference.add(new Option(name,name));
    if (i===0 || i===4) {
      body=table.createTBody();
      const title=document.createElement("th");
      title.scope="rowgroup";
      title.colSpan=6;
      title.textContent=i===0 ? say("External programs","Сторонние программы","Ulkoiset ohjelmat") :
        say("On this site","На этом сайте","Tämän sivuston ohjelmat");
      body.insertRow().append(title);
    }
    const row=body.insertRow();
    const label=document.createElement("th");
    label.scope="row";
    const status=document.createElement("small");
    label.append(name,status);
    row.append(label);
    const cells=headings.map(()=>row.insertCell());
    const contact=row.insertCell();
    contact.className="contact";
    return {cells,contact,status};
  });
}

function replay(recordings) {
  const words=Object.keys(recordings);
  const runs=Object.fromEntries(words.map(word=>[word,classify(recordings[word])]));
  const totals={};
  for (const {value} of measure.options) {
    totals[value]=words.filter(word=>compare(runs[word].slice(0,4),0,value).agree.every(Boolean)).length;
  }
  for (const word of words) source.add(new Option(word,word));
  source.value="13";
  const table=buildTable();
  let panel,rows;

  function render() {
    const tick=Number(cursor.value);
    const beat=Math.floor(tick/4);
    const first=4*Math.floor(beat/4);
    const baseline=panel.values[reference.selectedIndex];
    const contacts=measure.value==="held";
    headings.forEach((heading,j)=>{
      heading.textContent=first+j;
      heading.hidden=(first+j)*4>=panel.length;
    });
    table.forEach(({cells,contact},i)=>{
      const values=panel.values[i];
      contact.textContent=rows[i].held[tick%rows[i].held.length]||"∅";
      contact.classList.toggle("different",contacts && values[tick]!==baseline[tick]);
      cells.forEach((cell,j)=>{
        cell.hidden=headings[j].hidden;
        const t=(first+j)*4+tick%4;
        cell.textContent=values[t]||"∅";
        cell.classList.toggle("different",values[t]!==baseline[t]);
        cell.classList.toggle("current",beat===first+j);
      });
    });
    const instant=format.format((tick+.5)/4);
    get("instant").textContent=instant;
    cursor.setAttribute("aria-valuetext",instant);
  }

  function refresh() {
    rows=runs[source.value];
    panel=compare(rows,reference.selectedIndex,measure.value);
    cursor.max=panel.length-1;
    get("rotate").disabled=new Set(source.value).size===1;
    get("difference").disabled=panel.agree.every(Boolean);
    get("coverage").textContent=say("Four external programs agree","Совпали все четыре сторонние программы","Sama tulos kaikissa neljässä")+
      " · "+totals[measure.value]+" / "+words.length;
    get("duration").textContent=say("Beats compared","Долей в сравнении","Iskuja vertailussa")+" · "+panel.length/4;
    table.forEach(({status},i)=>{
      status.textContent=i===reference.selectedIndex ? say("Reference","Образец","Vertailukohta") :
        panel.agree[i] ? say("Same","Совпадает","Sama") : say("Different","Отличается","Eri");
      status.classList.toggle("changed",!panel.agree[i]);
    });
    document.querySelectorAll("[data-finding]").forEach(el=>el.hidden=el.dataset.finding!==source.value);
    render();
  }

  source.onchange=()=>{ cursor.value=0; refresh(); };
  reference.onchange=measure.onchange=refresh;
  cursor.oninput=render;
  get("advance").onclick=()=>{ cursor.value=(Number(cursor.value)+1)%panel.length; render(); };
  get("difference").onclick=()=>{
    cursor.value=panel.values[0].findIndex((value,t)=>panel.values.some(row=>row[t]!==value));
    render();
  };
  get("rotate").onclick=()=>{
    source.value=source.value.slice(1)+source.value[0];
    source.onchange();
  };
  for (const button of register.querySelectorAll("[data-word]")) {
    button.onclick=()=>{ source.value=button.dataset.word; source.onchange(); };
  }
  source.onchange();
  register.disabled=false;
}

get("experiment").hidden=false;
try {
  const response=await fetch(new URL("./recordings.json",import.meta.url));
  if (!response.ok) throw new Error("Missing observations");
  replay(await response.json());
  message.hidden=true;
} catch {
  message.textContent=message.dataset.failure;
}
