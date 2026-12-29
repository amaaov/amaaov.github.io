import { fittingRoom } from "./fitting.mjs";
import { LayerLimitError, prepare, decode, defaults, encode, generate, limits } from "./pattern.mjs";
import { knitting, sizeLabel } from "./knitting.mjs";
import { knitGuide, techniqueControls } from "./craft.mjs";
import { contrast, describe } from "./contrast.mjs";
import { estimate, stitches } from "./estimate.mjs";
import { paint, chartSVG, metres, duration } from "./render.mjs";
import { practice } from "./practice.mjs";
import { musicPlayer } from "./music-player.mjs";
import { $, controls } from "./controls.mjs";

const hit={},fitting=fittingRoom();
let design, rendered, grid, plan, timer;
let zoom = 1, symbols = false, keepOriginalLink=false;
function message(text) {
  $("message").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => $("message").textContent = "", 4000);
}
const openRadio=location.hash==="#music";
try {
  design = location.hash && !openRadio ? decode(location.hash) : defaults();
} catch(error) {
  design = defaults();
  keepOriginalLink=error instanceof LayerLimitError;
  message(keepOriginalLink?"This design exceeds seven layers. Showing the starter pattern. Keep the original link before editing.":"This link has invalid settings. Showing the starter pattern.");
}

function layout() {
  if($("flat").hidden) return;
  const {clientWidth:w,clientHeight:h} = $("viewport");
  const ratio=knitting(rendered)&&!symbols?grid.cols*rendered.gaugeY/(grid.rows*rendered.gaugeX):grid.cols/grid.rows;
  const width=Math.round(Math.min(w-66,(h-66)*ratio)*zoom);
  $("cloth").style.width=width+"px";
  $("fabric").style.height=knitting(rendered)?Math.round(width/ratio)+"px":"";
  $("fit").textContent = Math.round(100*zoom)+"%";
  $("smaller").disabled = zoom<=1;
  $("larger").disabled = zoom>=8;
}

function view(chart,model=false) {
  const resume=$("flat").hidden && chart===symbols;
  $("flat").hidden=model;
  $("fitting").hidden=!model;
  $("view3d").setAttribute("aria-pressed",model);
  if(model) {
    $("symbols").setAttribute("aria-pressed",false);
    $("preview").setAttribute("aria-pressed",false);
    return draw();
  }
  symbols = chart;
  $("symbols").setAttribute("aria-pressed",symbols);
  $("preview").setAttribute("aria-pressed",!symbols);
  $("fabric").hidden = symbols;
  $("chart").hidden = !symbols;
  if(!resume) zoom = symbols ? Math.max(2,Math.min(8,Math.ceil(grid.cols*15/$("viewport").clientWidth))) : 1;
  draw();
}
function draw() {
  if($("flat").hidden) return fitting.update(rendered,grid);
  paint($(symbols?"chart":"fabric"),rendered,grid,symbols);
  layout();
}

// Preview only the stitch grid while dragging. Commit estimates, history,
// music and the share link together on release.
function preview(index,settings) {
  if(!settings) return draw();
  const layers=rendered.layers.slice();
  layers[index]={...layers[index],...settings};
  const draft={...rendered,layers};
  paint($(symbols?"chart":"fabric"),draft,generate(draft),symbols);
}

function guide(reset) {
  const d = design;
  practice(d,grid,pace => { $("pace").value = pace; $("pace").oninput(); });
  const intro = {
    Beginner: "Leave a border around the finished area. Start with a small practice square. Switch to Chart and match each letter to the thread list.",
    Intermediate: "Mark every tenth row and column. Finish short runs of one letter together. Secure the thread before crossing a wide gap.",
    Experienced: "Time a swatch with typical color changes. Divide its front stitch count by elapsed hours and enter that pace under Thread & pace. Measure the thread used to tune the reserve."
  };
  if(knitting(d)) knitGuide(d,grid,reset);
  else {
    $("guide").textContent = intro[d.level]+" "+stitches[d.stitch].path;
    $("assumptions").textContent = `${grid.cols} columns × ${grid.rows} rows, ${d.density} cells/cm. Lengths include fronts, estimated backs, ${d.strands} ${d.strands===1?"strand":"strands"} and ${d.reserve}% extra. Time assumes ${d.pace} front stitches/hour.`;
  }
  document.querySelector("tbody").replaceChildren(...plan.threads.filter(t => t.count).map(t => {
    const row = document.createElement("tr");
    row.insertCell().textContent = t.symbol;
    const swatch = document.createElement("i");
    swatch.style.background = t.color;
    row.insertCell().append(swatch,t.color);
    row.insertCell().textContent = t.count.toLocaleString("en-US");
    row.insertCell().textContent = metres(t.metres);
    return row;
  }));
}

function render(event,index=0) {
  techniqueControls(design);
  const reset=$("technique").value!==rendered?.technique || design.seed!==rendered?.seed || $("seed").value!==rendered?.seed || $("work").value!==rendered?.work;
  const fields=["width","height","density","gaugeX","gaugeY","yarn","diameter","floatLimit","strands","reserve","pace"].map($).filter(f=>!f.disabled);
  const bad=fields.find(f=>!f.validity.valid);
  let error= !$("seed").value.trim() ? "Enter a seed." : bad ?
    bad.parentElement.textContent.trim()+(bad.id==="diameter"?" needs a value in tenths from ":" needs a whole number from ")+limits[bad.id].join(" to ")+".":"";
  if(!error) {
    for(const f of fields) design[f.id]=f.valueAsNumber;
    if(design.seed!==$("seed").value) delete design.drawn;
    for(const k of ["seed","level","stitch","work","technique","dominant","finish","basisYarn"]) design[k]=$(k).value;
    try {
      grid=generate(design,-1,hit);
      rendered=structuredClone(design);
    } catch (reason) { error=reason.message; }
  }
  $("impact").textContent=error?"":describe(contrast(grid,generate(design,index)));
  $("error").textContent=error;
  $("weaveError").textContent=$("weaving").open?error:"";
  $("share").disabled=$("download").disabled=$("booklet").disabled=!!error;
  if(error) return;
  followMusic(rendered,grid);
  plan = estimate(design,grid);
  draw();
  $("size").textContent = knitting(design)?sizeLabel(design,grid):design.width+" × "+design.height+" cm";
  $("total").textContent = grid.cells.length.toLocaleString("en-US");
  $("length").textContent = metres(plan.metres)+" m";
  $("time").textContent = duration(plan.minutes);
  guide(reset);
  if (event?.target?.type === "color" || event?.target?.type === "range") {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveLink,150);
  } else if(!keepOriginalLink) saveLink();
}

let saveTimer;
function saveLink() {
  clearTimeout(saveTimer);
  const hash = encode(rendered);
  if (hash !== location.hash) {
    // Slider drags can exceed the browser's history update rate.
    try { history.replaceState(null,"",hash); }
    catch { message("Could not save this link. Download the chart to keep it."); }
  }
}

$("preview").onclick = () => view(false);
$("symbols").onclick = () => view(true);
$("view3d").onclick = () => view(symbols,true);
$("toCanvas").addEventListener("click",()=>{ if($("flat").hidden) view(symbols); });
function resize(step) {
  if($("flat").hidden) return fitting.resize(step?1.25**step:0);
  zoom=step?Math.max(1,Math.min(8,zoom+step)):1;
  layout();
}
$("larger").onclick = () => resize(1);
$("smaller").onclick = () => resize(-1);
$("fit").onclick = () => resize(0);
$("download").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([chartSVG(rendered,grid,plan)],{type:"image/svg+xml"}));
  a.download = "stitch-chart.svg";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),30000);
};
$("share").onclick = async () => {
  try {
    await navigator.clipboard.writeText(new URL(encode(rendered),location.href).href);
    message("Link copied with seed and settings.");
  } catch {
    message("Copy the full address from your browser to share.");
  }
};
$("booklet").onclick = () => location.assign("print.html"+encode(rendered));
prepare(design);
const followMusic=musicPlayer();
controls(design,render,hit,preview);
if(openRadio) $("music").scrollIntoView();
keepOriginalLink=false;
window.addEventListener("hashchange",() => location.reload());
new ResizeObserver(layout).observe($("viewport"));
