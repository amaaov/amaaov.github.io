import { knitting } from "./knitting.mjs";
import { symbol } from "./symbols.mjs";
import { stitches } from "./estimate.mjs";

export function practice(d, grid, applyPace) {
  const size = {Beginner:5, Intermediate:10, Experienced:15}[d.level];
  const w = Math.min(grid.cols,size), h = Math.min(grid.rows,grid.knit?.slips?size-size%2:size);
  const sample = document.getElementById("sample");
  const knit=knitting(d);
  const count=w*h*(knit?1:stitches[d.stitch].passes);
  const offset=knit?(grid.rows-h)*grid.cols+grid.cols-w:0;
  const rows = Array.from({length:h},(_,j) =>
    Array.from(grid.cells.slice(offset+j*grid.cols,offset+j*grid.cols+w),(v,x) => grid.knit?.slips?.[offset+j*grid.cols+x]?"–":symbol(v)));
  if(grid.knit?.slips) {
    for(let j=0;j<h;j++) rows[j][0]=symbol(Math.floor((h-1-j)/2)%2);
  }
  const label = w+" × "+h+(knit?" stitches from the bottom right":" cells from the top left");
  sample.setAttribute("aria-label",label);
  sample.style.gridTemplateColumns = "repeat("+w+",1fr)";
  sample.replaceChildren(...rows.flat().map(symbol => {
    const cell = document.createElement("span");
    cell.textContent = symbol;
    return cell;
  }));
  document.getElementById("task").textContent = knit?"Knit "+label+(grid.knit?.slips?". Slip dashes purlwise with yarn on the wrong side. Work both sample edges.":".")+" Time all "+count+" stitches, including color changes.":"Sew "+label+" on spare fabric. Time all "+count+
    " front stitches, including thread changes. Use the key below.";
  const elapsed = document.getElementById("elapsed");
  const feedback = document.getElementById("feedback");
  const key = JSON.stringify([rows,d.stitch,d.density,d.gaugeX,d.gaugeY,d.work,d.technique,d.strands,d.level]);
  if (sample.dataset.key !== key) {
    sample.dataset.key = key;
    elapsed.value = "";
    feedback.textContent = "";
  }
  document.getElementById("calibrate").onclick = () => {
    const pace = Math.round(count*60/elapsed.valueAsNumber);
    if (!Number.isFinite(pace) || pace < 1 || pace > 3600) {
      feedback.textContent = "Enter minutes for a pace of 1 to 3,600 stitches per hour.";
      return;
    }
    applyPace(pace);
    feedback.textContent = "Applied "+pace+" stitches/hour to the full chart.";
  };
}
