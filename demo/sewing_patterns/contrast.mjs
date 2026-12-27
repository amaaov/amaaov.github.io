// Orthogonal neighbours only. Color-table indices may change when a layer is hidden.
export function contrast(grid,without) {
  const {cols,rows,cells,colors}=grid;
  if(without && (without.cols!==cols || without.rows!==rows)) throw Error("Compare matching grids.");
  let changed=0,isolated=0,edges=0;
  for(let i=0;i<cells.length;i++) {
    const x=i%cols,c=cells[i];
    if(without && colors[c]!==without.colors[without.cells[i]]) changed++;
    if(x && cells[i-1]!==c) edges++;
    if(i>=cols && cells[i-cols]!==c) edges++;
    if(cells.length>1 && !(x && cells[i-1]===c || x+1<cols && cells[i+1]===c ||
      i>=cols && cells[i-cols]===c || i+cols<cells.length && cells[i+cols]===c)) isolated++;
  }
  return {changed,isolated,edges,pairs:(cols-1)*rows+(rows-1)*cols,total:cells.length};
}

export function accepts({changed,isolated,total},d) {
  return changed>0 && 100*changed>=d.minChange*total && 100*isolated<=d.maxIsolated*total;
}

export function describe({changed,isolated,edges,pairs,total}) {
  const pct=(n,m=total)=>m?(100*n/m).toFixed(1)+"%":"0%";
  return changed.toLocaleString("en-US")+" of "+total.toLocaleString("en-US")+" cells change without this layer ("+
    pct(changed)+"). Whole chart · "+pct(isolated)+" isolated · "+pct(edges,pairs)+" contrasting neighbours.";
}
