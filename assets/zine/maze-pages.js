import { makeMazeBook } from "./maze.js";

function svgElement(tag, attributes) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

function drawing(maze) {
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const coordinate = value => Number(value.toFixed(3));
  function point(vertex) {
    const [x, y] = maze.point(vertex).map(coordinate);
    bounds[0] = Math.min(bounds[0], x);
    bounds[1] = Math.min(bounds[1], y);
    bounds[2] = Math.max(bounds[2], x);
    bounds[3] = Math.max(bounds[3], y);
    return [x, y];
  }
  const walls = maze.edges.filter(edge => !edge.open).map(({ from, to }) =>
    `M${point(from).join(" ")}${maze.arc(from, to)}${point(to).join(" ")}`,
  ).join("");
  const [left, top, right, bottom] = bounds;
  const svg = svgElement("svg", {
    viewBox: [left - 1, top - 1, right - left + 2, bottom - top + 2].join(" "),
    role: "img", "aria-label": `${maze.name} labyrinth. Start at the circle and finish at the diamond.`,
    fill: "none", stroke: "black", "stroke-linecap": maze.cap,
  });
  const [startX, startY] = point(maze.cells[maze.start].center);
  const [finishX, finishY] = point(maze.cells[maze.finish].center);
  const marker = .18;
  svg.append(
    svgElement("path", { d: walls, "vector-effect": "non-scaling-stroke", "stroke-width": `${maze.stroke}mm` }),
    svgElement("circle", {
      cx: startX, cy: startY, r: marker, "vector-effect": "non-scaling-stroke", "stroke-width": ".23mm",
    }),
    svgElement("path", {
      d: `M${finishX} ${finishY - marker}l${marker} ${marker}l-${marker} ${marker}l-${marker} -${marker}Z`,
      "vector-effect": "non-scaling-stroke", "stroke-width": ".23mm", "stroke-linejoin": "round",
    }),
  );
  return svg;
}

export function mazePages(count) {
  return makeMazeBook(count).map(maze => {
    const page = document.createElement("article");
    page.className = "zine-leaf zine-maze";
    const guide = document.createElement("p");
    guide.innerHTML = '<span class="zine-maze-start" aria-hidden="true"></span>Start <span class="zine-maze-finish" aria-hidden="true"></span>Finish';
    page.append(guide, drawing(maze));
    return page;
  });
}
