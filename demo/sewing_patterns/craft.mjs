import { knitting, textures, knitPath, knitSpec, rowInstructions } from "./knitting.mjs";
import { method, plainBasis } from "./yarn.mjs";
import { stitches } from "./estimate.mjs";

const $=id=>document.getElementById(id);
export const projectFields=["seed","width","height","density","gaugeX","gaugeY","work","yarn","strands","reserve","pace","stitch","level","technique","floatLimit","dominant","finish","diameter","basisYarn"];

export function showCraft(d) {
  const knit=knitting(d);
  $("craft").value=knit?"Knitting":"Embroidery";
  $("stitch").replaceChildren(...(knit?textures:Object.keys(stitches)).map(v=>new Option(v,v)));
  for(const k of projectFields) $(k).value=d[k];
  $("density").disabled=$("clothCount").hidden=knit;
  for(const k of ["gaugeX","gaugeY","yarn","work"]) $(k).disabled=!knit;
  for(const k of ["knitControls","gauge","workLabel","yarnLabel","rowsGuide","twoYarnLabel"]) $(k).hidden=!knit;
  const labels={
    cellLabel:["Stitches","Cells"],countLabel:["Stitches","Cells"],
    fabricTitle:["Gauge & stitch","Fabric & stitch"],planTitle:["Yarn & pace","Thread & pace"],
    materialLabel:["Yarn","Thread"],keyTitle:["Yarn list","Thread list"],metresLabel:["Yarn metres","Strand metres"],
    paceLabel:["Stitches per hour","Front stitches per hour"],
    paceHint:["","Time a small sample. Count each diagonal of an X separately. Include pauses for changing colors in your pace."],
    estimateNote:["Swatch with the same yarn, needles, texture and working direction. Wash and block before measuring. Allow for joins, slack, edges and finishing.",
      "These are estimates. Allow for tension, starts, ends and long jumps. Match screen colors to thread in daylight."]
  };
  for(const [id,pair] of Object.entries(labels)) $(id).textContent=pair[knit?0:1];
}

export function techniqueControls(d) {
  const knit=knitting(d);
  const technique=$("technique").value;
  const stranded=knit && technique==="Stranded", mosaic=knit && technique==="Mosaic";
  $("basisLabel").hidden=$("stranded").hidden=$("floatLimit").disabled=!stranded;
  $("diameter").disabled=!knit;
  $("work").disabled=!stranded;
  $("stitch").disabled=mosaic;
  if(!knit) return;
  if(!stranded) $("work").value="Flat";
  if(mosaic) $("stitch").value="Garter";
  $("techniqueHint").textContent={
    Stranded:"Carry idle yarn on the wrong side. Choose how often to catch it. Hold the dominant color below the other strand.",
    Intarsia:"Worked flat here. Use separate bobbins for adjacent blocks and interlock the yarns at each boundary.",
    Mosaic:"Flat garter in pairs of rows. The first two colors of layer 1 replace the full palette. Check text and fine lines after conversion."
  }[technique];
}

export function knitGuide(d,grid,reset) {
  const tips={
    Beginner:"K means knit, P means purl. The number gives the stitch count and the letter selects the yarn.",
    Intermediate:"Check the swatch width and height before casting on. Read each group as action, count and yarn letter.",
    Experienced:"Check color changes, long carries and the row gauge on a sample of the actual repeat."
  };
  $("guide").textContent=knitPath(d,grid.cols)+" "+tips[d.level];
  $("assumptions").textContent=knitSpec(d)+" · "+grid.rows+(d.work==="Flat"?" rows":" rounds")+
    " · "+d.reserve+"% extra · "+d.pace+" stitches/h.";
  const {colors,longest,panels,changed,carried}=grid.knit;
  const plain=plainBasis(d),mosaic=d.technique==="Mosaic";
  const odd=d.work==="Round" && grid.cols%2 && ["Seed stitch","1×1 rib"].includes(d.stitch);
  const mm=n=>(100/n).toFixed(2);
  $("pitch").textContent=mm(d.gaugeX)+" mm per stitch · "+mm(d.gaugeY)+" mm per row. Enter the combined width of strands held together. Bloom softens edges. Both effects are illustrative. Measure both gauges after blocking.";
  $("countLabel").textContent=mosaic?"Loops":"Stitches";
  $("sampleLabel").textContent=plain?"Yarn per 100 worked loops (cm)":"Yarn per 100 pattern stitches (cm)";
  $("paceHint").textContent=(plain?"Measure one strand without carries. The plan adds one stitch width per skipped position.":
    "Include floats in the sample. All colors use the same average.")+" Time a typical row including joins, catches and slips.";
  $("method").textContent=method(d);
  const carry=carried.reduce((a,b)=>a+b,0);
  $("colorwork").textContent=({
    Stranded:"Up to "+colors+" colors per row. Longest gap before catches · "+longest+" stitches ("+
      (longest*10/d.gaugeX).toFixed(1)+" cm along the work). Count catch positions from 1 in working order."+
      (colors>2?" Try intarsia for large blocks or reduce the palette.":""),
    Intarsia:"Up to "+panels+" bobbins on one row, including separate blocks of the same color. Check where blocks split or merge.",
    Mosaic:carry+" slipped positions. "+changed+" of "+grid.cells.length+" positions changed color to fit paired rows. Start with two solid rows of A."
  })[d.technique]+(odd?" Odd stitch count breaks the texture repeat at the join.":"");
  const input=$("rowIndex");
  input.max=grid.rows;
  const go=n=>{
    const row=Math.min(grid.rows,Math.max(1,Math.round(n)||1));
    input.value=row;
    $("prevRow").disabled=row===1;
    $("nextRow").disabled=row===grid.rows;
    $("rowGuide").textContent=rowInstructions(d,grid,row);
    $("rowGuide").scrollTop=0;
  };
  $("nextRow").textContent=d.work==="Flat"?"Next row":"Next round";
  $("prevRow").onclick=()=>go(+input.value-1);
  $("nextRow").onclick=()=>go(+input.value+1);
  input.oninput=()=>{ if(input.value && input.validity.valid) go(input.valueAsNumber); };
  input.onchange=()=>go(input.valueAsNumber);
  go(reset?1:input.valueAsNumber);
}
