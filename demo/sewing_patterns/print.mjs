import { impose, defaultPaperThicknessMm } from "../../assets/zine/pagination.js";
import { decode, defaults, generate, prepare } from "./pattern.mjs";
import { method } from "./yarn.mjs";
import { sizeLabel, knitting, knitPath, knitSpec, instructions } from "./knitting.mjs";
import { estimate, stitches } from "./estimate.mjs";
import { paint, metres, duration } from "./render.mjs";
import { arrange } from "./layout.mjs";
import { boardTypes } from "./boards.mjs";
import { rhythmHints, roomCount } from "./weave.mjs";
import { tiles, tileDrawing } from "./tiles.mjs";

const $ = id => document.getElementById(id);
function node(tag,text,cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}

const keyPages=plan=>Math.ceil(plan.threads.filter(t=>t.count).length/12);

function pages(d,grid,plan,width,mono) {
  const knit=knitting(d);
  const leaves = [];
  function leaf(label,title,cover=false) {
    const page = node("article",null,"zine-leaf");
    const flow = node("div",null,"zine-flow");
    flow.append(node("p",label,"eyebrow"),node(cover?"h1":"h2",title));
    page.append(flow);
    leaves.push(page);
    return flow;
  }
  const cover = leaf("Stitch Studio · amaaov",d.layers[0].detail===0?d.layers[0].basis:d.layers[0].name,true);
  const image = node("canvas");
  paint(image,d,grid,false,true);
  const w = d.layers[0].weave;
  cover.append(image,node("p",`${knit?sizeLabel(d,grid):d.width+" × "+d.height+" cm"} · ${grid.cols} × ${grid.rows} ${knit?"stitches":"cells"} · ${d.stitch}`),
    node("p","Seed "+d.seed));
  if(d.layers.length>1) {
    cover.append(node("p",d.layout.type+" · "+d.layers.length+" layers"));
    const effects=new Set(d.layers.flatMap(l=>[l.weave.rhythm,l.weave.maze]).filter(k=>k!=="Off"));
    if(effects.size) cover.append(node("p",[...effects].join(" · ")));
  } else {
    const box=arrange(d,grid.cols,grid.rows)[0];
    if (w.maze!=="Off") cover.append(node("p",`${w.maze} labyrinth · ${roomCount(w.rooms,box.w,box.h)} rooms per side · ${w.strength}%`));
    if(w.rhythm!=="Off") {
      const rule=w.rhythm==="Sum grid"?" · row "+w.sum+" · column "+w.sum/w.width*w.height:
        boardTypes.includes(w.rhythm)?"":" · "+w.word;
      cover.append(node("p",w.rhythm+rule+" · "+w.span+"×"),node("p",rhythmHints[w.rhythm]));
    }
  }
  const parts = tiles(grid,width);
  if(knit) parts.reverse();
  parts.forEach((t,index) => {
    const flow = leaf(`Chart ${index+1} of ${parts.length}`,
      knit?`Stitches ${grid.cols-t.x-t.w+1}–${grid.cols-t.x} · Rows ${grid.rows-t.y-t.h+1}–${grid.rows-t.y}`:
      `Columns ${t.x+1}–${t.x+t.w} · Rows ${t.y+1}–${t.y+t.h}`);
    flow.insertAdjacentHTML("beforeend",tileDrawing(grid,t,width,plan.threads,mono,index,knit));
  });
  // Put the key on the back cover. Spare leaves become working pages.
  let note = 0;
  const count=keyPages(plan);
  while ((leaves.length+count)%4) {
    const [title,prompt] = [
      ["Swatch notes","Record the size of your sample, the minutes spent and thread used for each color."],
      ["Row tracker","Record the chart section, last completed row and the thread you need next."],
      ["Finishing notes","Record changes in tension, remaining thread and the dimensions after finishing."]
    ][note++];
    const flow = leaf("Stitch Studio",title);
    flow.append(node("p",prompt));
    for(let i=0;i<14;i++) flow.append(node("div",null,"lines"));
  }
  const threads=plan.threads.filter(t=>t.count);
  for(let page=0;page<count;page++) {
    const key = leaf((knit?"Stitch Studio · Yarn key":"Stitch Studio · Thread key")+(count>1?" "+(page+1)+" / "+count:""),knit?d.stitch+" · "+d.work:d.stitch+" stitch");
    const table = node("table");
    const head = table.createTHead().insertRow();
    for (const label of ["Key","Color",grid.knit?.slips?"Loops":knit?"Stitches":"Cells",knit?"Yarn m":"Strand m"]) head.append(node("th",label));
    const body = table.createTBody();
    for (const t of threads.slice(page*12,page*12+12)) {
      const row = body.insertRow();
      const swatch = node("i");
      swatch.style.background = t.color;
      row.insertCell().textContent = t.symbol;
      row.insertCell().append(swatch,t.color);
      row.insertCell().textContent = t.count;
      row.insertCell().textContent = metres(t.metres);
    }
    if(knit) key.append(table,node("p",knitPath(d,grid.cols)),node("p",instructions(d)+" "+method(d)),node("p",knitSpec(d)),
      node("p",`${metres(plan.metres)} m of yarn with ${d.reserve}% extra · ${duration(plan.minutes)} at ${d.pace} stitches/h.`));
    else key.append(table,node("p",stitches[d.stitch].path),
      node("p",`${d.density} cells/cm · ${d.strands} strands · ${d.reserve}% extra`),
      node("p",`Estimated ${metres(plan.metres)} strand m and ${duration(plan.minutes)} at ${d.pace} front stitches/h.`),
      node("p","Work the chart sections in order across each row. Count each letter once. Test your pace and thread use on a swatch."));
  }
  return leaves;
}

function status(text,error=false) {
  $("status").textContent = text;
  $("status").dataset.error = error;
  $("print").disabled = error;
}

function setup(d) {
  const grid = generate(d), plan = estimate(d,grid);
  const preview = $("preview"), thickness = $("paper-thickness");
  thickness.value = defaultPaperThicknessMm.toFixed(2);
  function refresh() {
    const width = +$("tileWidth").value;
    const sheets = Math.ceil((tiles(grid,width).length+1+keyPages(plan))/4);
    if (!thickness.validity.valid || (sheets-1)*thickness.valueAsNumber>12) {
      preview.replaceChildren();
      return status("Use 0–0.50 mm. If the shift exceeds 12 mm, use thinner paper or a more compact chart.",true);
    }
    const mono = $("ink").value==="mono";
    preview.classList.toggle("mono",mono);
    const leaves = pages(d,grid,plan,width,mono);
    preview.replaceChildren(impose(leaves,$("binding").value==="right",{paperThicknessMm:thickness.valueAsNumber}));
    status(`${sheets} A4 ${sheets===1?"sheet":"sheets"} · ${leaves.length} A5 pages`);
  }
  $("flip-edge").onchange = () => {
    preview.dataset.flipEdge = $("flip-edge").value;
    $("flip").textContent = "flip on the "+$("flip-edge").value+" edge";
  };
  $("flip-edge").onchange();
  for (const key of ["tileWidth","ink","binding"]) $(key).onchange = refresh;
  thickness.oninput = refresh;
  $("print").onclick = () => window.print();
  new ResizeObserver(([entry]) => {
    preview.style.setProperty("--scale",Math.min(1,entry.contentRect.width/(297*96/25.4)));
  }).observe(preview);
  refresh();
}
$("edit").href = "index.html"+location.hash;
try {
  setup(prepare(location.hash ? decode(location.hash) : defaults()));
} catch {
  status("Could not prepare this booklet. Check the pattern settings in Stitch Studio.",true);
}
