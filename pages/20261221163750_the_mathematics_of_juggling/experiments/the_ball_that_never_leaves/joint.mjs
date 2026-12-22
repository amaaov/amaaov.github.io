export const twelveBeats=["[64][64]0044664400","[64]4004[64]604406"];

export function jointTime(trace,group) {
  if (!group.length) return null;
  return trace.filter(set=>group.every(ball=>set.includes(ball))).length/trace.length;
}

export function groupControl(lang,percent) {
  const panel=document.createElement("fieldset");
  panel.className="joint";
  const title=document.createElement("legend");
  title.textContent=({
    en:"Time with all selected balls held together",
    fi:"Kuinka suuren osan ajasta kaikki valitut pallot ovat otteessa?",
    ru:"Какую долю времени все выбранные мячи в руках?"
  })[lang];
  const choices=document.createElement("div");
  const result=document.createElement("output");
  panel.append(title,choices,result);
  let sources,labels;
  function show() {
    const group=Array.from(choices.querySelectorAll(":checked"),box=>box.value);
    result.replaceChildren();
    if(!group.length) {
      result.textContent=({en:"Choose a ball",fi:"Valitse pallo",ru:"Выберите мяч"})[lang];
      return;
    }
    result.append(group.join("")+" · ");
    for(const [i,scene] of sources.entries()) {
      if(i) result.append(" / ");
      const value=document.createElement("strong");
      value.textContent=percent.format(jointTime(scene.trace,group));
      result.append(value);
    }
  }
  choices.onchange=show;
  function update(scenes,reset=false) {
    sources=scenes;
    panel.hidden=scenes[0].letters.length!==scenes[1].letters.length;
    const balls=scenes[0].letters.join("");
    if(reset || balls!==labels) {
      labels=balls;
      choices.replaceChildren(...scenes[0].letters.map(ball=>{
        const label=document.createElement("label");
        const box=document.createElement("input");
        box.type="checkbox";
        box.checked=true;
        box.value=ball;
        label.append(box,ball);
        return label;
      }));
    }
    if(!panel.hidden) show();
  }
  return {panel,update};
}
