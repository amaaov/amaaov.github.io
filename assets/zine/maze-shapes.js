const identity = point => point;
const trianglePoint = ([column, row]) => [column + row / 2, row * Math.sqrt(3) / 2];
const hexPoint = ([column, row]) => [column / 2, row * Math.sqrt(3) / 2];

export function polygon(vertices) {
  const center = [0, 1].map(axis => vertices.reduce((sum, vertex) => sum + vertex[axis], 0) / vertices.length);
  return { vertices, center };
}

function planar(size, tiles, point, mask) {
  const cells = [];
  for (let row = -2 * size; row < 2 * size; row++) {
    for (let column = -2 * size; column < 2 * size; column++) {
      for (const vertices of tiles(column, row)) {
        const cell = polygon(vertices);
        const [x, y] = point(cell.center);
        if (mask(x * 10 / size, y * 10 / size)) cells.push(cell);
      }
    }
  }
  return { cells, point };
}

export const square = (x, y) => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
const pixels = (size, mask) => planar(size, (x, y) => [square(x, y)], identity, mask);
const triangles = (size, mask) => planar(size, (x, y) => [
  [[x, y], [x + 1, y], [x, y + 1]],
  [[x + 1, y], [x + 1, y + 1], [x, y + 1]],
], trianglePoint, mask);

const hexagon = [[-2, 0], [-1, -1], [1, -1], [2, 0], [1, 1], [-1, 1]];
const hexes = (size, mask) => planar(size, (x, y) => [
  hexagon.map(([dx, dy]) => [3 * x + dx, 2 * y + Math.abs(x % 2) + dy]),
], hexPoint, mask);

function polar(size, arch, random, { aspect = 1, winding = 0 } = {}) {
  const firstRadius = arch ? 3 : 1;
  const outerRadius = size - 1;
  const base = arch ? 4 : 7;
  const ticks = base * 16;
  const sweep = arch ? Math.PI : 2 * Math.PI;
  const rotation = arch ? Math.PI : random() * sweep;
  const radiusOffset = random() * .85;
  const sectors = radius => base * 2 ** Math.floor(Math.log2(radius));
  const cells = [];
  for (let radius = firstRadius; radius < outerRadius; radius++) {
    const step = ticks / sectors(radius);
    // Split a shared arc wherever the next ring has a finer subdivision.
    const outerStep = radius + 1 < outerRadius ? ticks / sectors(radius + 1) : step;
    for (let start = 0; start < ticks; start += step) {
      const end = start + step;
      const vertices = [[start, radius], [end, radius]];
      for (let tick = end; tick >= start; tick -= outerStep) vertices.push([tick, radius + 1]);
      cells.push({ vertices, center: [(start + end) / 2, radius + .5] });
    }
  }
  return {
    cells,
    point: ([tick, radius]) => {
      const angle = (arch ? tick : tick % ticks) / ticks * sweep + rotation + winding * Math.log(radius);
      const distance = radius + radiusOffset;
      return [distance * Math.cos(angle), aspect * distance * Math.sin(angle)];
    },
    vertex: ([tick, radius]) => [arch ? tick : tick % ticks, radius],
    arc: ([start, radius], [end, endRadius]) => radius === endRadius
      ? `A${radius + radiusOffset} ${aspect * (radius + radiusOffset)} 0 0 ${Number(end > start)} `
      : "L",
  };
}

// Sixty-four isolated void sites share a connected grid of filaments.
export function cosmicWeb(mask, width = 17) {
  const cells = [];
  for (let y = 0; y < width; y++) {
    for (let x = 0; x < width; x++) {
      if (x % 2 && y % 2 && !(mask & (1n << BigInt((y >> 1) * (width >> 1) + (x >> 1))))) continue;
      cells.push(polygon(square(x, y)));
    }
  }
  return { cells, point: identity };
}

function rosette(size, random) {
  const lobes = 3 + Math.floor(random() * 6);
  const phase = random() * Math.PI * 2;
  const depth = 1.15 + random() * 1.8;
  return triangles(size, (x, y) => Math.hypot(x, y) < 8 + depth * Math.cos(lobes * Math.atan2(y, x) + phase));
}

function eclipse(size, random) {
  const separation = 2.8 + random() * 3;
  const radius = 8.5 + random() * 1.6;
  return hexes(size, (x, y) => Math.hypot(x - separation / 2, y) < radius &&
    Math.hypot(x + separation / 2, y) < radius);
}

function superellipse(size, random) {
  const exponent = 1.3 + random() * 3;
  const breadth = 6.5 + random() * 3;
  return pixels(size, (x, y) => (Math.abs(x) / breadth) ** exponent + (Math.abs(y) / 9) ** exponent < 1);
}

function wave(size, random) {
  const swing = 2.4 + random() * 1.4;
  const phase = random() * Math.PI;
  const layout = pixels(size, (x, y) => Math.abs(x) < 4.8 && Math.abs(y) < 10);
  return { ...layout, point: ([x, y]) => [x + swing * Math.sin(y / size * Math.PI + phase), y] };
}

export const mazeShapes = [
  ["Circular", (size, random) => polar(size, false, random), "round"],
  ["Arch", (size, random) => polar(size, true, random, { aspect: .8 + random() * .38 }), "round"],
  ["Pixel alien", size => pixels(size, (x, y) => {
    const side = Math.abs(x);
    return (side < 6.1 && y >= -6 && y < 5) ||
      (side >= 3 && side < 6.1 && y >= -9 && y < 9) ||
      (side < 9 && y >= -2 && y < 3);
  }), "square"],
  ["Key", size => pixels(size, (x, y) => {
    const bow = Math.hypot(x + 5.4, y);
    return (bow < 4.6 && bow > 1.6) ||
      (x > -3.3 && x < 9.5 && Math.abs(y) < 1.6) ||
      (x > 3 && x < 9.5 && y >= 0 && y < (x < 5.5 || x > 7 ? 4.5 : 2.3));
  }), "square"],
  ["Lightning bolt", size => pixels(size, (x, y) => Math.abs(y) < 10 && (y < 0
    ? Math.abs(x + 3 + .72 * y) < 3.4
    : Math.abs(x - .5 + .55 * y) < 4.6 - .34 * y)), "square"],
  ["Staircase", size => pixels(size, (x, y) => Math.abs(x) < 9 && y < 8 &&
    y >= Math.floor((x + 8.5) / 3.5) * 2.6 - 9), "square"],
  ["Hourglass", size => pixels(size, (x, y) => Math.abs(y) < 9.5 && Math.abs(x) < 1.6 + Math.abs(y) * .78), "square"],
  ["Triangle", size => triangles(size, (x, y) => y >= 0 && y < 16 && Math.abs(x) < y / Math.sqrt(3)), "round"],
  ["Kite", size => triangles(size - 2, (x, y) => Math.abs(x - .15 * y) < Math.min((y + 11) * .97, (11 - y) * .56)), "round"],
  ["Honeycomb", size => hexes(size, (x, y) => Math.abs(x) < 9.7 &&
    Math.abs(y) < Math.min(7.5, (10.4 - Math.abs(x)) * 1.74)), "round"],
  ["Crescent", size => hexes(size, (x, y) => Math.hypot(x, y) < 9.4 && Math.hypot(x - 5.6, y + 1.6) > 7.6), "round"],
  ["Wave", wave, "round"],
  ["Elliptical orbits", (size, random) => polar(size, false, random, { aspect: .52 + random() * .3 }), "round"],
  ["Spiral galaxy", (size, random) => polar(size, false, random, {
    aspect: .76 + random() * .24, winding: (random() < .5 ? -1 : 1) * (.8 + random() * 1.4),
  }), "round"],
  ["Eclipse", eclipse, "round"],
  ["Stellar rosette", rosette, "round"],
  ["Superellipse", superellipse, "square"],
];
