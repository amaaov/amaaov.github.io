import { mazeShapes } from "./maze-shapes.js";

export const mazePageCounts = [4, 8, 12];
const randomIndex = (length, random) => Math.floor(random() * length);
const identity = point => point;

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

function carve(cells, style, random) {
  const first = randomIndex(cells.length, random);
  const active = [first];
  const visited = new Set(active);
  while (active.length) {
    const index = random() < style ? active.length - 1 : randomIndex(active.length, random);
    const current = active[index];
    const choices = cells[current].edges.filter(edge =>
      edge.cells.length === 2 && edge.cells.some(neighbor => !visited.has(neighbor)));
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
  if (visited.size !== cells.length) throw new Error("Disconnected labyrinth shape");
  return first;
}

function farthest(cells, first) {
  const visited = new Set([first]);
  const queue = [first];
  for (const current of queue) {
    for (const edge of cells[current].edges) {
      if (!edge.open) continue;
      const neighbor = edge.cells.find(cell => cell !== current);
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      queue.push(neighbor);
    }
  }
  return queue.at(-1);
}

export function makeMazeBook(count, random = Math.random) {
  if (!mazePageCounts.includes(count)) throw new RangeError("Choose 4, 8 or 12 pages");
  const shapes = [...mazeShapes];
  return Array.from({ length: count }, () => {
    const [name, shape, cap] = shapes.splice(randomIndex(shapes.length, random), 1)[0];
    const size = 9 + randomIndex(4, random);
    const { cells, point, vertex = identity, arc = () => "L" } = shape(size, random);
    const edges = mesh(cells, vertex);
    const first = carve(cells, .55 + random() * .45, random);
    const start = farthest(cells, first);
    const finish = farthest(cells, start);
    return { name, cells, point, arc, edges, start, finish, cap, stroke: .15 + random() * .07 };
  });
}
