import { palette } from "./styles.mjs";
import { catalogue } from "./genre-data.mjs";
import { signals } from "./genre-signals.mjs";

export const measurements=Object.fromEntries(Object.entries(catalogue).map(([name,values])=>
  [name,[...values,...(signals[name]??[null,null,null])]]));

export { palette };

const metrics=["popularity","distance","rarity","isolation","confidence"];
const labels=["Popularity","Style distance","Rarity","Tag isolation","Confidence"];
const show=(n,i)=>n==null?"—":i===1?(Math.sqrt(n)/1000).toFixed(3):Number(n.toFixed(2))+"/100";

export function ranked(order) {
  const names=Object.keys(palette);
  if(order==="family") return names;
  const i=metrics.indexOf(order);
  const metric=name=>{
    const value=measurements[name]?.[i];
    return value==null?Infinity:i===0?value:-value;
  };
  return names.sort((a,b)=>metric(a)-metric(b)||a.localeCompare(b,"en"));
}

export function styleBrowser() {
  const order=document.getElementById("styleOrder"),style=document.getElementById("styleChoice");
  const tour=document.getElementById("styleTour");
  const detail=document.getElementById("styleDetail");
  tour.oninput=order.oninput=()=>{
    const current=style.value;
    style.replaceChildren(new Option(tour.checked?"First in list":"Seeded blend",""));
    const i=metrics.indexOf(order.value);
    let group;
    for(const name of ranked(order.value)) {
      const value=measurements[name]?.[i];
      const label=i<0?palette[name].group:value==null?"Insufficient data":"Measured";
      if(group?.label!==label) {
        group=document.createElement("optgroup");
        group.label=label;
        style.append(group);
      }
      group.append(new Option(value==null?name:name+" · "+show(value,i),name));
    }
    style.value=current;
  };
  function display(name) {
    detail.replaceChildren();
    if(!name) return;
    const row=measurements[name];
    for(const [i,label] of labels.entries()) {
      const item=document.createElement("div"),value=document.createElement("strong");
      value.textContent=show(row[i],i);
      item.append(label," ",value);
      detail.append(item);
    }
  }
  order.oninput();
  return {
    display,
    settings:()=>({style:style.value,tour:tour.checked?order.value:undefined}),
    reset() {
      style.value="";
      tour.checked=false;
      order.oninput();
    }
  };
}
