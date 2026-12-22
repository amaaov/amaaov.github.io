import {picker} from "./classics.mjs";
import {inspect} from "./atlas.mjs";

export const get = id => document.getElementById(id);
export const say = (en,ru,fi) => ({en,ru,fi})[document.documentElement.lang];
export const num = n => n.toLocaleString(document.documentElement.lang,{maximumFractionDigits:2});
export const text = (id,value) => {get(id).textContent=value};
export const minus = "−";

export function experiment(draw,{reorder=false}={}) {
  const field=get("word"), error=get("problem");
  const choices=picker(say("More patterns","Другие рисунки","Lisää kuvioita"),true);
  choices.dataset.local="";
  field.closest("label").after(choices);
  choices.onchange=()=>{
    if (choices.value) field.value=choices.value;
    else field.focus();
    refresh();
  };
  const refresh=()=>{
    const source=field.value;
    choices.value=source;
    if (choices.selectedIndex<0) choices.value="";
    const valid=/^[0-9]{1,10}$/.test(source);
    const info=valid && inspect(source);
    const problem=!valid ? say("Use 1 to 10 digits.","Введите от 1 до 10 цифр.","Syötä 1–10 numeroa.") :
      !reorder && !info.valid ? say("Two entries point to slot ","Две записи указывают на позицию ","Kaksi numeroa osoittaa samaan ruutuun ") + info.collision + "." : "";
    field.setAttribute("aria-invalid",String(!!problem));
    error.textContent=problem;
    get("result").hidden=!!problem;
    if (!problem) draw(info);
  };
  field.oninput=refresh;
  for (const button of document.querySelectorAll("[data-example]")) {
    button.onclick=()=>{field.value=button.dataset.example;refresh()};
  }
  get("experiment").oninput=event=>{if(event.target!==field && !event.target.hasAttribute("data-local")) refresh()};
  refresh();
  get("experiment").hidden=false;
  get("fallback").hidden=true;
  return refresh;
}

export function arcs(info) {
  const step=560/info.word.length;
  const x=i=>20+step*(i+.5);
  const labels=[...info.word].map((d,i)=>`<text x="${x(i)}" y="33">${d}</text><text x="${x(i)}" y="210">${i}</text>`);
  const lines=info.landings.map((j,i)=>`<path d="M${x(i)} 52 C${x(i)} 141 ${x(j)} 95 ${x(j)} 170"/>
    <circle cx="${x(j)}" cy="170" r="6"/>`);
  return `<svg viewBox="0 0 600 226" aria-hidden="true" fill="currentColor" text-anchor="middle" font-size="29">
    ${labels.join("")}<g stroke="var(--accent)" stroke-width="3" fill="none">${lines.join("")}</g></svg>`;
}

export function entries(items) {
  return items.map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join("");
}

export const balls=say("Balls","Мячей","Palloja");
export const period=say("Return in beats","Возврат через столько долей","Paluu iskuina");
export const exchange=say("Exchanges","Обмены","Vaihtoja");
export const paired=say("Paired catches","Парные ловли","Kaksoiskiinniottoja");
export const fixed=say("Always held","Всегда в руке","Aina kädessä");
