import { ink } from "./render.mjs";

export function tiles({cols,rows},width) {
  const height = width+10;
  const result = [];
  for (let y=0;y<rows;y+=height) for (let x=0;x<cols;x+=width)
    result.push({x,y,w:Math.min(cols-x,width),h:Math.min(rows-y,height)});
  return result;
}

// Each sheet can reference its own symbols even when the PDF renderer
// processes one side at a time. Use global grid coordinates for the labels.
export function tileDrawing(grid,t,width,threads,mono,index,knit=false) {
  const size = Math.min(108/width,145/(width+10));
  const prefix = "tile"+index+"-";
  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${(t.w+3)*size}mm" height="${(t.h+2)*size}mm" viewBox="-28 -18 ${t.w*10+30} ${t.h*10+20}" font-family="Arial,sans-serif" text-anchor="middle" font-size="7">`,"<defs>"];
  for (const [i,{color,symbol}] of threads.entries()) {
    parts.push(`<g id="${prefix+i}"><rect width="10" height="10" fill="${mono?"white":color}" stroke="#888" stroke-width=".28"/><text x="5" y="7.5" font-size="${symbol.length>1?5:7}" fill="${mono?"black":ink(color)}">${symbol}</text></g>`);
  }
  if(grid.knit?.slips) parts.push(`<g id="${prefix}slip"><rect width="10" height="10" stroke="#888" stroke-width=".28" fill="white"/><text x="5" y="7.5">–</text></g>`);
  parts.push("</defs>");
  for (let j=0;j<t.h;j++) for (let i=0;i<t.w;i++) {
    const pos=(t.y+j)*grid.cols+t.x+i;
    const key=grid.knit?.slips?.[pos]?"slip":grid.cells[pos];
    parts.push(`<use href="#${prefix+key}" x="${10*i}" y="${10*j}"/>`);
  }
  for(let i=knit?t.w-1:0;i>=0&&i<t.w;i+=knit?-10:10)
    parts.push(`<path d="M${10*i} 0v${10*t.h}" stroke="black" stroke-width=".65"/><text x="${10*i+5}" y="-5">${knit?grid.cols-t.x-i:t.x+i+1}</text>`);
  for(let j=knit?t.h-1:0;j>=0&&j<t.h;j+=knit?-10:10)
    parts.push(`<path d="M0 ${10*j}h${10*t.w}" stroke="black" stroke-width=".65"/><text x="-13" y="${10*j+7}">${knit?grid.rows-t.y-j:t.y+j+1}</text>`);
  return parts.join("")+"</svg>";
}
