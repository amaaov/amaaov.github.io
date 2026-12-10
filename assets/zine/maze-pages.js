import { makeGlyphs, svgElement } from "./letter-glyphs.js";
import { makeMazeBook, makeWideTraceMaze } from "./maze.js";

// These are the A5 dimensions inside the maze margins in paper.css.
const pixelsPerMillimeter = 96 / 25.4;
const width = 134.5 * pixelsPerMillimeter;
const height = 197.7 * pixelsPerMillimeter;
const inset = 1.5;
const seen = new Set();
const minimumTrace = 5 * pixelsPerMillimeter;
const dotWidth = .30 * pixelsPerMillimeter;

function cellRadius(cell, point) {
  const [x, y] = point(cell.center);
  return Math.min(...cell.vertices.map((vertex, index) => {
    const [left, top] = point(vertex);
    const [right, bottom] = point(cell.vertices[(index + 1) % cell.vertices.length]);
    const dx = right - left;
    const dy = bottom - top;
    const along = Math.max(0, Math.min(1, ((x - left) * dx + (y - top) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - left - along * dx, y - top - along * dy);
  }));
}

function mazeTraces(selection, definitions, sample) {
  const glyphAt = makeGlyphs(selection, 32, definitions, true);
  const requested = Math.min(10, Math.max(5, selection.traceSize)) * pixelsPerMillimeter;
  const measured = new Map();
  let cursor = 0;
  return (x, y, radius) => {
    if (2 * radius < minimumTrace) return null;
    const glyph = glyphAt(cursor);
    const trace = glyph.at(0, 0);
    if (!measured.has(glyph)) {
      sample.append(trace);
      let box = trace.getBBox();
      if (Math.max(box.width, box.height) <= .01 && glyph.inkWidth > 0) {
        // A period can thin to one dot. Give that mark an outline to follow.
        const path = Array.from({ length: 10 }, (_, index) => {
          const angle = index * Math.PI / 5;
          return `M${box.x + Math.cos(angle)} ${box.y + Math.sin(angle)}h.001`;
        }).join("");
        const definition = sample.getElementById(trace.href.baseVal.slice(1));
        definition.replaceChildren(definition.firstElementChild, svgElement("path", { d: path, "stroke-width": "1em" }));
        box = trace.getBBox();
      }
      measured.set(glyph, box);
      trace.remove();
    }
    const box = measured.get(glyph);
    const span = Math.max(box.width, box.height);
    if (!span) {
      cursor++;
      return null;
    }
    // Fit the guide's diagonal and the printed dot width within the available circle.
    const available = Math.min(requested, (2 * radius - dotWidth) * span / Math.hypot(box.width, box.height) + dotWidth);
    if (available < minimumTrace) return null;
    cursor++;
    const scale = (available - dotWidth) / span;
    trace.setAttribute("font-size", `${dotWidth / scale}px`);
    trace.setAttribute("transform", `translate(${x} ${y}) scale(${scale}) translate(${-box.x - box.width / 2} ${-box.y - box.height / 2})`);
    return trace;
  };
}

function fitWalls(svg, walls, measuring, proportional, { artwork, decoration }) {
  const detail = decoration ? svgElement("path", { d: decoration, fill: "black", stroke: "none" }) : null;
  svg.append(walls);
  if (detail) svg.append(detail);
  measuring.append(svg);
  let bounds;
  try {
    bounds = svg.getBBox();
  } finally {
    svg.remove();
  }
  if (artwork) bounds = { x: 0, y: 0, width: Math.ceil(artwork.width), height: Math.ceil(artwork.height) };
  let scaleX = (width - 2 * inset) / bounds.width;
  let scaleY = (height - 2 * inset) / bounds.height;
  if (proportional) scaleX = scaleY = Math.min(scaleX, scaleY);
  const offsetX = (width - bounds.width * scaleX) / 2 - bounds.x * scaleX;
  const offsetY = (height - bounds.height * scaleY) / 2 - bounds.y * scaleY;
  walls.setAttribute("transform", `translate(${offsetX} ${offsetY}) scale(${scaleX} ${scaleY})`);
  if (detail) detail.setAttribute("transform", walls.getAttribute("transform"));
  if (artwork) svg.prepend(svgElement("image", {
    ...artwork, opacity: .38, transform: walls.getAttribute("transform"),
  }));
  return ([x, y]) => [offsetX + x * scaleX, offsetY + y * scaleY];
}

function drawing(maze, traceAt, measuring, intersections) {
  const coordinate = value => Number(value.toFixed(3));
  const outlinePoint = vertex => maze.point(vertex).map(coordinate).join(" ");
  const segment = ({ from, to }) => `M${outlinePoint(from)}${maze.arc(from, to)}${outlinePoint(to)}`;
  const walls = svgElement("path", {
    d: maze.edges.filter(edge => !edge.open).map(segment).join(""),
    "vector-effect": "non-scaling-stroke", "stroke-width": `${maze.stroke}mm`,
  });
  const kind = maze.artwork ? "emoji labyrinth" : intersections ? "intersecting letter labyrinth" :
    traceAt ? "letter labyrinth" : "labyrinth";
  const directions = traceAt ? " Trace each character on your route." : "";
  const svg = svgElement("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img", "aria-label": `${maze.name} ${kind}. Start at the circle and finish at the diamond.${directions}`,
    fill: "none", stroke: "black", "stroke-linecap": maze.cap,
  });
  const toPage = fitWalls(svg, walls, measuring, intersections || Boolean(maze.artwork), maze);
  if (intersections) svg.append(svgElement("path", {
    d: maze.edges.filter(edge => edge.cells.length === 1).map(segment).join(""),
    transform: walls.getAttribute("transform"), "vector-effect": "non-scaling-stroke", "stroke-width": ".34mm",
  }));
  const point = vertex => toPage(maze.point(vertex));
  const traces = svgElement("g", { "stroke-linecap": "round" });
  const positions = maze.cells.flatMap((cell, index) => {
    const start = index === maze.start;
    const finish = index === maze.finish;
    if (!start && !finish && !traceAt) return [];
    // Leave room between the trace and curved walls, whose chords set the cell geometry.
    return [{ start, finish, center: point(cell.center), radius: cellRadius(cell, point) * .8 }];
  });
  if (traceAt && positions.filter(({ start, finish, radius }) =>
    !start && !finish && Math.SQRT2 * (radius - 1) >= minimumTrace).length < 12) return null;

  for (const { start, finish, center: [x, y], radius } of positions) {
    if (!start && !finish) {
      const trace = traceAt(x, y, radius - 1);
      if (trace) traces.append(trace);
      continue;
    }
    const marker = Math.min(4, radius * .55);
    if (start) {
      svg.append(svgElement("circle", {
        cx: x, cy: y, r: marker, "vector-effect": "non-scaling-stroke", "stroke-width": ".23mm",
      }));
    }
    if (finish) {
      svg.append(svgElement("path", {
        d: `M${x} ${y - marker}l${marker} ${marker}l-${marker} ${marker}l-${marker} -${marker}Z`,
        "vector-effect": "non-scaling-stroke", "stroke-width": ".23mm", "stroke-linejoin": "round",
      }));
    }
  }
  if (traceAt) svg.append(traces);
  return svg;
}

export function mazePages(count, measuring, { selection, intersections = false, glyphLayout } = {}) {
  const mazes = makeMazeBook(count, Math.random, { letters: Boolean(selection), glyphLayout, seen });
  const sample = svgElement("svg");
  const definitions = svgElement("defs");
  let traceAt;
  try {
    if (selection) {
      sample.append(definitions);
      measuring.append(sample);
      traceAt = mazeTraces(selection, definitions, sample);
    }
    const pages = mazes.map(maze => {
      const page = document.createElement("article");
      page.className = "zine-leaf zine-maze";
      const svg = drawing(maze, traceAt, measuring, intersections) ??
        drawing(makeWideTraceMaze(Math.random, seen), traceAt, measuring, intersections);
      if (!svg) throw new Error("Could not fit letter guides on the page.");
      page.append(svg);
      return page;
    });
    if (selection) pages[0].firstElementChild.prepend(definitions);
    return pages;
  } finally {
    sample.remove();
  }
}
