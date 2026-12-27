import { plainBasis } from "./yarn.mjs";
import { knitting } from "./knitting.mjs";
import { symbol } from "./symbols.mjs";
export const stitches = {
  Cross: { passes: 2, length: 2*Math.SQRT2 + 2, path: "Work / across a run of one color. Return with \\ to close each X." },
  "Half cross": { passes: 1, length: Math.SQRT2 + 1, path: "Work / from lower left to upper right. Drop one square behind the fabric for the next stitch." },
  "Upright cross": { passes: 2, length: 2 + Math.SQRT2, path: "Use fabric with midpoint holes. Stitch a vertical line, then a horizontal line through the cell’s center." },
  "Straight": { passes: 1, length: 1 + Math.SQRT2, path: "Stitch down the left edge of each square. Travel diagonally behind to the next top corner." }
};

export function estimate(d, {cells,colors=d.colors,knit:plan}) {
  const knit=knitting(d);
  const passes=knit?1:stitches[d.stitch].passes;
  const unit=(knit?d.yarn/10000:stitches[d.stitch].length/(100*d.density))*d.strands*(1+d.reserve/100);
  const counts = colors.map(() => 0);
  for (let i=0;i<cells.length;i++) if(!plan?.slips?.[i]) counts[cells[i]]++;
  const span=knit && plainBasis(d)?d.strands*(1+d.reserve/100)/(10*d.gaugeX):0;
  const threads = counts.map((count,i) => ({
    color: colors[i], symbol: symbol(i), count, metres: unit*count+span*(plan?.carried[i]??0)
  }));
  return { threads, metres: span?threads.reduce((s,t)=>s+t.metres,0):cells.length*unit, minutes: cells.length*passes*60/d.pace };
}
