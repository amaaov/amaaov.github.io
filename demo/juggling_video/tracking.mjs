const MAX_GAP = 0.18;

function distance(track, point, time) {
  const last = track.points.at(-1);
  const prior = track.points.at(-4) ?? track.points[0];
  const gap = time - last.time;
  const delta = last.time - prior.time;
  const predictX = delta > 0 ? (last.x - prior.x) * gap / delta : 0;
  const predictY = delta > 0 ? (last.y - prior.y) * gap / delta : 0;
  const motion = Math.hypot(point.x - last.x - predictX, point.y - last.y - predictY);
  if (motion > 0.038 + gap * 0.48) return Infinity;
  const level = Math.max(1, ...track.rgb);
  const brightness = Math.max(1, ...point.rgb);
  const color = track.rgb.reduce((sum, channel, i) =>
    sum + Math.abs(channel / level - point.rgb[i] / brightness), 0) / 3;
  const scale = Math.abs(Math.log(point.area / track.area));
  if (color > 0.32 || scale > 2) return Infinity;
  const provisional = Math.max(0, 4 - track.points.length) * 0.004;
  return motion + color * 0.13 + Math.min(1.4, scale) * 0.013 + provisional;
}

// Rectangular Hungarian assignment. Extra columns let every detection start
// a track instead of forcing an implausible continuation through an occlusion.
function match(tracks, detections, time) {
  const count = detections.length;
  const columns = tracks.length + count;
  const costs = detections.map(point => tracks.map(track => distance(track, point, time)));
  const rowPrice = new Float64Array(count + 1);
  const columnPrice = new Float64Array(columns + 1);
  const owner = new Int32Array(columns + 1);
  const previous = new Int32Array(columns + 1);
  for (let row = 1; row <= count; row++) {
    owner[0] = row;
    let column = 0;
    const visited = new Uint8Array(columns + 1);
    const slack = new Float64Array(columns + 1).fill(Infinity);
    do {
      visited[column] = 1;
      const current = owner[column];
      let delta = Infinity, next = 0;
      for (let j = 1; j <= columns; j++) {
        if (visited[j]) continue;
        const cost = costs[current - 1][j - 1] ?? 0.105;
        const reduced = cost - rowPrice[current] - columnPrice[j];
        if (reduced < slack[j]) {
          slack[j] = reduced;
          previous[j] = column;
        }
        if (slack[j] < delta) {
          delta = slack[j];
          next = j;
        }
      }
      for (let j = 0; j <= columns; j++) {
        if (visited[j]) {
          rowPrice[owner[j]] += delta;
          columnPrice[j] -= delta;
        } else slack[j] -= delta;
      }
      column = next;
    } while (owner[column]);
    while (column) {
      owner[column] = owner[previous[column]];
      column = previous[column];
    }
  }
  const assignment = new Int32Array(count);
  for (let j = 1; j <= columns; j++) if (owner[j]) assignment[owner[j]-1] = j-1;
  return assignment;
}

export class PropTracker {
  #next = 1;
  #active = [];
  #finished = [];

  update(time, detections) {
    const remaining = [];
    for (const track of this.#active) {
      if (time - track.points.at(-1).time <= MAX_GAP) remaining.push(track);
      else if (track.points.length >= 7) this.#finished.push(track);
    }
    this.#active = remaining;
    const assignments = match(this.#active, detections, time);
    for (const [index, column] of assignments.entries()) {
      if (column >= remaining.length) continue;
      const track = remaining[column];
      const point = detections[index];
      track.points.push({ ...point, time });
      track.area += (point.area - track.area) * 0.25;
      for (let c = 0; c < 3; c++) track.rgb[c] += (point.rgb[c] - track.rgb[c]) * 0.25;
    }
    const previousCount = remaining.length;
    for (const [index, point] of detections.entries()) {
      if (assignments[index] >= previousCount) this.#active.push({
        id: this.#next++, area: point.area, rgb: [...point.rgb], points: [{ ...point, time }],
      });
    }
    return this.#active.filter((track) => track.points.at(-1).time === time && track.points.length >= 2);
  }

  all() {
    return [...this.#finished, ...this.#active].filter((track) => track.points.length >= 7);
  }
}
