import { method } from "./yarn.mjs";
import { sizeLabel, knitting, knitPath, knitSpec, instructions, loopTile, purl } from "./knitting.mjs";
import { symbol } from "./symbols.mjs";
import { stitches } from "./estimate.mjs";

const paths = {
  Cross: [[0,1,1,0],[0,0,1,1]],
  "Half cross": [[0,1,1,0]],
  "Upright cross": [[.5,0,.5,1],[0,.5,1,.5]],
  Straight: [[.15,0,.15,1]]
};

// Paint a few reusable relief tiles per color. The chart itself has no lighting.
function stitchTile(color, stitch, variant, size) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = size;
  const ctx = tile.getContext("2d");
  ctx.scale(size,size);
  ctx.fillStyle = "#bcae93";
  ctx.fillRect(0,0,1,1);
  ctx.fillStyle = "#e3d6b9";
  ctx.fillRect(.08,0,.78,1);
  ctx.fillRect(0,.1,1,.76);
  ctx.fillStyle = "#594a35";
  for (const x of [0,1]) for (const y of [0,1]) {
    ctx.beginPath(); ctx.arc(x,y,.19,0,2*Math.PI); ctx.fill();
  }
  ctx.lineCap = "round";
  for (const [x,y,u,v] of paths[stitch]) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(v-y,u-x));
    const len = Math.hypot(u-x,v-y);
    function line(offset, width, paint) {
      ctx.strokeStyle = paint;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(.14,offset);
      ctx.quadraticCurveTo(len/2,offset+.034*(variant-1),len-.14,offset);
      ctx.stroke();
    }
    line(.04,.58,"#160e0ca6");
    line(0,.51,color);
    const relief = ctx.createLinearGradient(0,-.25,0,.25);
    for (const [at,paint] of [[0,"#0005"],[.28,"#fff5"],[.6,"#fff0"],[1,"#0006"]])
      relief.addColorStop(at,paint);
    line(0,.52,relief);
    line(-.13,.034,"#fff6");
    line(.06,.038,"#0003");
    ctx.restore();
  }
  return tile;
}

export const ink = color => {
  const [r,g,b] = color.slice(1).match(/../g).map(v => parseInt(v,16));
  return .299*r+.587*g+.114*b < 145 ? "white" : "#16161c";
};

export function paint(canvas,d,grid,symbols=false,mini=false) {
  const {cols, rows, cells} = grid;
  const step = mini ? 3 : Math.min(20,Math.floor(3400/Math.max(cols,rows)));
  canvas.width = cols*step;
  canvas.height = rows*step;
  const ctx = canvas.getContext("2d");
  if(mini && knitting(d)) {
    const height=rows*step;
    canvas.height=Math.max(1,Math.round(height*d.gaugeX/d.gaugeY));

  }
  ctx.font = "bold " + Math.floor(.73*step) + "px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const knit=knitting(d);
  const tiles=mini||symbols||knit?[]:grid.colors.map(color=>
    [0,1,2].map(n=>stitchTile(color,d.stitch,n,step)));
  const loops=new Map();
  function loop(v,i) {
    const bump=purl(d.stitch,cols-1-i%cols,rows-Math.floor(i/cols));
    const below=bump?(cells[i+cols]??v):-1;
    const key=v+":"+below;
    if(!loops.has(key)) {
      const dominant=d.technique==="Stranded" && symbol(v)===d.dominant;
      const ratio=d.diameter*d.gaugeX/100;
      const width=Math.max(.24,Math.min(1.7,ratio/.36*(dominant?1.18:1)));
      loops.set(key,loopTile(grid.colors[v],grid.colors[below],step,width));
    }
    return loops.get(key);
  }
  const inks = grid.colors.map(ink);
  cells.forEach((v,i) => {
    const x = i%cols * step, y = Math.floor(i/cols)*step;
    if (symbols || mini) {
      ctx.fillStyle = grid.colors[v];
      if(mini) {
        const row=Math.floor(i/cols),edge=j=>Math.round(canvas.height*j/rows);
        ctx.fillRect(x,edge(row),step,edge(row+1)-edge(row));
        return;
      }
      ctx.fillRect(x,y,step,step);
      ctx.fillStyle = inks[v];
      ctx.fillText(grid.knit?.slips?.[i]?"–":symbol(v), x+step/2,y+step*.54,step*.95);
      ctx.fillStyle = "#0006";
      ctx.fillRect(x,y,i%cols%10 ? 1 : 2,step);
      ctx.fillRect(x,y,step,Math.floor(i/cols)%10 ? 1 : 2);
    } else if(knit) {
      // Draw a held stitch once over its two chart rows.
      if(grid.knit.slips?.[i]) {
        if(Math.floor(i/cols)%2===0) ctx.drawImage(loop(v,i+cols),x,y,step,2*step);
      } else ctx.drawImage(loop(v,i),x,y);
    } else ctx.drawImage(tiles[v][(i*7+Math.floor(i/cols))%3],x,y);
  });
  if(knit && !mini && !symbols && d.finish==="Bloom") {
    // A soft halo over the relief. Preserve the unfiltered stitch chart.
    ctx.save();
    ctx.globalAlpha=.72;
    ctx.filter="blur("+step*.16+"px)";
    ctx.drawImage(canvas,0,0);
    ctx.restore();
  }
  canvas.setAttribute("aria-label", d.layers.map(l => l.name).join(", ") +
    " · " + cols + " columns by " + rows + " rows · " + d.stitch);
}

export const metres = n => (Math.ceil(n*100)/100).toFixed(2);
export function duration(minutes) {
  const m = Math.ceil(minutes);
  return Math.floor(m/60) + " h " + m%60 + " min";
}

export function chartSVG(d,grid,plan) {
  const {cols,rows,cells} = grid;
  const knit=knitting(d);
  const unit=knit?"yarn metres":"strand metres";
  const label=knit?"stitches":"cells";
  const counted=grid.knit?.slips?"worked loops":label;
  const spec=knit?knitSpec(d):d.density+" cells/cm · "+d.strands+" strands";
  const width = Math.max(knit?1120:660, cols*16+96);
  const height = 220 + rows*16 + plan.threads.length*23;
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" font-family="sans-serif" font-size="12">`,
    '<rect width="100%" height="100%" fill="white"/>',
    `<text x="24" y="27" font-size="18">Stitch Studio · ${d.stitch} · ${cols} × ${rows} ${label}</text>`,
    `<text x="24" y="51">${knit?sizeLabel(d,grid):d.width+" × "+d.height+" cm"} · ${spec} · ${d.reserve}% extra · ${duration(plan.minutes)} at ${d.pace} ${knit?"":"front "}stitches/h</text>`,
    `<text x="24" y="72">${knit?knitPath(d,cols):stitches[d.stitch].path}</text>`,
    knit?`<text x="24" y="89">${instructions(d)}</text>`:"",
    knit?`<text x="24" y="106">${method(d)}</text>`:"",
    '<defs>'];
  if(grid.knit?.slips) svg.push('<g id="slip"><rect width="16" height="16" stroke="#777" fill="white"/><text x="8" y="12" text-anchor="middle">–</text></g>');
  plan.threads.forEach(({color,symbol},i) => svg.push(
    `<g id="c${i}"><rect width="16" height="16" fill="${color}" stroke="#777" stroke-width=".4"/><text x="8" y="12" text-anchor="middle" font-size="${symbol.length>1?9:12}" fill="${ink(color)}">${symbol}</text></g>`));
  svg.push('</defs><g transform="translate(48 128)">');
  cells.forEach((v,i) => svg.push(`<use href="#${grid.knit?.slips?.[i]?"slip":"c"+v}" x="${i%cols*16}" y="${Math.floor(i/cols)*16}"/>`));
  for (let i=knit?(cols-1)%10:0;i<cols;i+=10)
    svg.push(`<path d="M${16*i} 0v${rows*16}" stroke="black"/><text x="${16*i}" y="-8">${knit?cols-i:i+1}</text>`);
  for (let i=knit?(rows-1)%10:0;i<rows;i+=10)
    svg.push(`<path d="M0 ${16*i}h${cols*16}" stroke="black"/><text x="-32" y="${16*i+12}">${knit?rows-i:i+1}</text>`);
  svg.push(`</g><g transform="translate(24 ${rows*16+146})">`);
  plan.threads.forEach(({color,count,metres:m},i) => svg.push(
    `<use href="#c${i}" y="${23*i}"/><text x="28" y="${23*i+12}">${color} · ${count} ${counted} · ${metres(m)} ${unit}</text>`));
  svg.push(`<text y="${plan.threads.length*23+22}">Estimated total · ${metres(plan.metres)} ${unit}. Check with a swatch.</text></g></svg>`);
  return svg.join("\n");
}
