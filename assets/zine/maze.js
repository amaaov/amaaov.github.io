import { cosmicWeb, mazeShapes } from "./maze-shapes.js";
import { mixedWalls, orbitalMosaic } from "./maze-geometry.js";

export const mazePageCounts = [4, 8, 12];
const randomIndex = (length, random) => Math.floor(random() * length);
const identity = point => point;
// These shapes leave too few cells wide enough for a printed trace.
const narrowTraceShapes = new Set(["Key", "Triangle", "Wave", "Spiral galaxy", "Stellar rosette"]);

function mesh(cells, vertex) {
  const walls = new Map();
  cells.forEach((cell, index) => {
    cell.edges = cell.vertices.map((from, side) => {
      const to = cell.vertices[(side + 1) % cell.vertices.length];
      const key = [vertex(from).join(","), vertex(to).join(",")].sort().join("/");
      if (!walls.has(key)) walls.set(key, { from, to, cells: [], open: false });
      const edge = walls.get(key);
      edge.cells.push(index);
      return edge;
    });
  });
  return [...walls.values()];
}

function carve(cells, style, random, canCross) {
  const first = randomIndex(cells.length, random);
  const active = [first];
  const visited = new Set(active);
  while (active.length) {
    const index = random() < style ? active.length - 1 : randomIndex(active.length, random);
    const current = active[index];
    const choices = cells[current].edges.filter(edge =>
      edge.cells.length === 2 && edge.cells.some(neighbor => !visited.has(neighbor)) &&
      (!canCross || canCross(...edge.cells)));
    if (!choices.length) {
      active.splice(index, 1);
      continue;
    }
    const edge = choices[randomIndex(choices.length, random)];
    const next = edge.cells.find(cell => cell !== current);
    edge.open = true;
    visited.add(next);
    active.push(next);
  }
  return visited.size === cells.length ? first : null;
}

function farthest(cells, first, eligible) {
  const distances = new Map([[first, 0]]);
  const queue = [first];
  for (const current of queue) {
    for (const edge of cells[current].edges) {
      if (!edge.open) continue;
      const neighbor = edge.cells.find(cell => cell !== current);
      if (distances.has(neighbor)) continue;
      distances.set(neighbor, distances.get(current) + 1);
      queue.push(neighbor);
    }
  }
  const cell = eligible ? queue.findLast(index => eligible.has(index)) : queue.at(-1);
  return { cell, distance: distances.get(cell) };
}

function drawFrom(shapes, random) {
  return shapes.splice(randomIndex(shapes.length, random), 1)[0];
}

function randomVoidMask(random) {
  const words = random === Math.random ? crypto.getRandomValues(new Uint32Array(2)) :
    [randomIndex(2 ** 32, random), randomIndex(2 ** 32, random)];
  return (BigInt(words[0]) << 32n) | BigInt(words[1]);
}

function cosmicShape(letters) {
  return ["Cosmic web", (_, random) => cosmicWeb(randomVoidMask(random), letters ? 13 : 17), "round"];
}

function warp(point, size, random) {
  const breadth = .82 + random() * .36;
  const sway = .2 + random() * .8;
  const phase = 2 * Math.PI * random();
  return vertex => {
    const [x, y] = point(vertex);
    return [x * breadth + sway * Math.sin(y / size * 2 + phase), y];
  };
}

function silhouette(edges, point, arc) {
  const coordinate = vertex => point(vertex).map(value => value.toFixed(3)).join(",");
  return edges.filter(edge => edge.cells.length === 1).map(({ from, to }) =>
    [coordinate(from), coordinate(to)].sort().join("/") + arc(from, to).split(" ").slice(0, 2).join(" "),
  ).sort().join("|");
}

function makeMaze([name, shape, cap], random, letters, seen) {
  for (let attempt = 0; attempt < 64; attempt++) {
    const size = (letters ? 6 : 9) + randomIndex(letters ? 2 : 4, random);
    const layout = shape(size, random);
    if (!layout) continue;
    const { cells, vertex = identity } = layout;
    const point = layout.arc || name === "Cosmic web" ? layout.point : warp(layout.point, size, random);
    const edges = mesh(cells, vertex);
    const arc = layout.arc ?? mixedWalls(edges, point, random);
    let key = layout.artwork ? null : silhouette(edges, point, arc);
    if (key && seen.has(key)) continue;
    const first = carve(cells, .55 + random() * .45, random, layout.canCross);
    if (first === null) continue;
    const { cell: start } = farthest(cells, first, layout.startCells);
    const { cell: finish, distance } = farthest(cells, start, layout.finishCells);
    if (distance < 20) continue;
    if (layout.artwork) {
      key = JSON.stringify([layout.name, edges.filter(edge => edge.open).map(edge => edge.cells)]);
      if (seen.has(key)) continue;
    }
    seen.add(key);
    return {
      name: layout.name ?? name, cells, point, arc, edges, start, finish, cap,
      stroke: .15 + random() * .07, artwork: layout.artwork, decoration: layout.decoration,
    };
  }
  throw new Error("Could not find a fresh connected labyrinth");
}

export function makeWideTraceMaze(random, seen) {
  return makeMaze(cosmicShape(true), random, true, seen);
}

export function makeMazeBook(count, random = Math.random, { letters = false, glyphLayout, seen = new Set() } = {}) {
  if (!(letters ? Number.isInteger(count) && count >= 4 && count <= 40 && count % 4 === 0 : mazePageCounts.includes(count))) {
    throw new RangeError("Choose a supported number of pages");
  }
  if (glyphLayout) {
    return Array.from({ length: count }, (_, index) =>
      makeMaze(["", (size, random) => glyphLayout(size, random, index), "square"], random, false, seen));
  }
  const lead = [cosmicShape(letters), ["Orbital mosaic", orbitalMosaic, "round"]];
  const shapes = letters ? mazeShapes.filter(([name]) => !narrowTraceShapes.has(name)) : mazeShapes;
  const available = [...shapes];
  return Array.from({ length: count }, (_, index) => {
    if (!available.length) available.push(...lead, ...shapes);
    return makeMaze(lead[index] ?? drawFrom(available, random), random, letters, seen);
  });
}
