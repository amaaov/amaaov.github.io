import { polygon, square } from "./maze-shapes.js";

export function orbitalMosaic(size, random) {
  const half = Math.floor(size / 3);
  const perimeter = [];
  for (let step = -half; step < half; step++) perimeter.push([step, -half]);
  for (let step = -half; step < half; step++) perimeter.push([half, step]);
  for (let step = half; step > -half; step--) perimeter.push([step, half]);
  for (let step = half; step > -half; step--) perimeter.push([-half, step]);

  const cells = [];
  for (let y = -half; y < half; y++) {
    for (let x = -half; x < half; x++) {
      const corners = square(x, y);
      if (random() < .28) {
        const [first, second, third, fourth] = corners;
        cells.push(polygon([first, second, third]), polygon([first, third, fourth]));
      } else {
        cells.push(polygon(corners));
      }
    }
  }

  const ringCount = half + 1 + Math.floor(random() * 2);
  const firstRadius = Math.SQRT2 * half + .75 + random() * .7;
  const ringDepth = .8 + random() * .7;
  const twist = (random() - .5) * .27;
  const radius = ring => firstRadius + (ring - 1) * ringDepth;
  const angle = index => Math.atan2(perimeter[index][1], perimeter[index][0]);
  const angleAt = (index, ring) => angle(index) + twist * ring / ringCount;
  const cartesian = (distance, direction) => [distance * Math.cos(direction), distance * Math.sin(direction)];
  const vertexAt = (index, ring) => ring ? [index, ring, 1] : perimeter[index];
  const point = ([first, second, round]) => round
    ? cartesian(radius(second), angleAt(first, second))
    : [first, second];

  // Every seam segment uses exactly the same vertices as the adjoining square.
  for (let ring = 1; ring <= ringCount; ring++) {
    for (let index = 0; index < perimeter.length; index++) {
      const next = (index + 1) % perimeter.length;
      const innerFrom = vertexAt(index, ring - 1);
      const innerTo = vertexAt(next, ring - 1);
      const innerRadius = ring > 1 ? radius(ring - 1) : Math.hypot(
        (innerFrom[0] + innerTo[0]) / 2, (innerFrom[1] + innerTo[1]) / 2,
      );
      const gap = (angle(next) - angle(index) + 2 * Math.PI) % (2 * Math.PI);
      const center = cartesian((innerRadius + radius(ring)) / 2, angleAt(index, ring - .5) + gap / 2);
      cells.push({
        vertices: [innerFrom, innerTo, vertexAt(next, ring), vertexAt(index, ring)],
        center,
      });
    }
  }

  return {
    cells, point,
    arc: ([from, ring, fromRound], [to, otherRing, toRound]) => fromRound && toRound && ring === otherRing
      ? `A${radius(ring)} ${radius(ring)} 0 0 ${Number((from + 1) % perimeter.length === to)} `
      : "L",
  };
}

export function mixedWalls(edges, point, random) {
  const phase = random() * 2 * Math.PI;
  const rays = new Map();
  for (const { from, to } of edges) {
    const [left, top] = point(from);
    const [right, bottom] = point(to);
    for (const [vertex, angle] of [[from, Math.atan2(bottom - top, right - left)],
      [to, Math.atan2(top - bottom, left - right)]]) {
      const key = vertex.join();
      if (!rays.has(key)) rays.set(key, []);
      rays.get(key).push(angle);
    }
  }
  function clearance(vertex, angle) {
    return rays.get(vertex.join()).reduce((nearest, neighbor) => {
      const separation = Math.abs(neighbor - angle);
      return separation < 1e-8 ? nearest : Math.min(nearest, separation, 2 * Math.PI - separation);
    }, Math.PI);
  }

  return (from, to) => {
    const [left, top] = point(from);
    const [right, bottom] = point(to);
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;
    const bend = Math.sin(centerX * 1.24 + phase) * Math.cos(centerY * .78 - phase);
    if (Math.abs(bend) < .24) return "L";
    const direction = left === right ? Math.sign(bottom - top) : Math.sign(right - left);
    // Keep each curve inside its own corner angles at both endpoints.
    const forward = Math.atan2(bottom - top, right - left);
    const backward = Math.atan2(top - bottom, left - right);
    const angle = Math.min(Math.abs(bend) * .58, clearance(from, forward) * .42, clearance(to, backward) * .42);
    const curve = .5 * Math.tan(angle) * Math.sign(bend) * direction;
    return `Q${(centerX - (bottom - top) * curve).toFixed(3)} ${(centerY + (right - left) * curve).toFixed(3)} `;
  };
}
