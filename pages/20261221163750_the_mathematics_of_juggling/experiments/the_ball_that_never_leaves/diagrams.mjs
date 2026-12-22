const colors = ["#ae371b","#005c66","#57459e","#916000","#9d3164","#305497","#426026","#72412d","#643774"];

export function graph(trace) {
  const states = [...new Set(trace)];
  const radius = Math.min(21,245/states.length);
  const coords = states.map((_,i) => {
    const angle = 2*Math.PI*i/states.length - Math.PI/2;
    return [150+119*Math.cos(angle),107+81*Math.sin(angle)];
  });
  const point = state => coords[states.indexOf(state)].join(",");
  const edges = new Set(trace.map((state,i) => [point(state),point(trace[(i+1)%trace.length])].sort().join(" ")));
  return [...edges].map(points => `<polyline points="${points}" stroke="#887668" stroke-width="2"/>`).join("") +
    states.map((state,i) => `<g transform="translate(${coords[i]})" data-state="${state}">
    <circle r="${radius}" stroke="#674126" fill="#fffdf5"/>
    <text y="4" font-size="${Math.min(13,radius*2.35/state.length)}">${state||"∅"}</text></g>`).join("");
}

export function history(trace,letters,percent) {
  const width = 218/trace.length;
  return letters.map((letter,i) => {
    let count = 0, bars = "";
    for (let j=0;j<trace.length;) {
      if (!trace[j].includes(letter)) { j++; continue; }
      const start = j;
      while (trace[j]?.includes(letter)) j++;
      count += j-start;
      bars += `<rect x="${26+start*width}" width="${(j-start)*width}" height="10"/>`;
    }
    return `<g transform="translate(0,${222+i*17})" fill="${colors[i]}">
      <text x="12" y="10">${letter}</text><rect x="26" width="218" height="10" fill="#e5ded2"/>
      ${bars}<text x="296" y="10" text-anchor="end" font-size="11">${percent.format(count/trace.length)}</text></g>`;
  }).join("") + `<path class="needle" d="M0 217v${letters.length*17+2}" stroke="#25170f" stroke-width="2"/>`;
}

// Separate coincident projections (especially multiplex throws) without changing the contact clock.
function centers(positions,spacing) {
  const points=positions.map(({x,y},i)=>({x:300*x,y:220*y,i})).sort((a,b)=>a.x-b.x);
  for (const [i,p] of points.entries()) {
    for (const q of points.slice(0,i)) {
      const dy=Math.abs(q.y-p.y);
      if (dy<spacing) p.x=Math.max(p.x,q.x+Math.sqrt(spacing**2-dy**2));
    }
  }
  const shift=Math.max(0,points.at(-1).x+spacing/2-300);
  return points.sort((a,b)=>a.i-b.i).map(({x,y})=>[x-shift,y]);
}

export function motion(state,letters,plain) {
  const radius = letters.length>5 ? 10 : 13;
  const points = centers(state.positions,2*radius+6);
  return state.hands.map(({x,y}) =>
    `<path d="M${300*x-24} ${220*y+9} q22 16 48 0" fill="none" stroke="#684933" stroke-width="5" stroke-linecap="round"/>`).join("") +
    state.positions.map(({held},i) =>
      `<g transform="translate(${points[i]})">
      <circle r="${radius}" fill="${plain?"#373630":colors[i]}"/>
      ${held?`<circle r="${radius+2}" stroke="currentColor" fill="none"/>`:""}
      <text fill="white" y="5">${plain?"":letters[i]}</text></g>`).join("");
}
