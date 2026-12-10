import { makeGlyphs, svgElement } from "./letter-glyphs.js";
import { makeMazeBook } from "./maze.js";

// These are the A5 dimensions inside the maze margins in paper.css.
const width = 134.5 * 96 / 25.4;
const height = 197.7 * 96 / 25.4;
const inset = 1.5;
const seen = new Set();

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

function placeTrace(glyph, x, y, radius, marked) {
  const maxExtent = Math.max(glyph.inkWidth, glyph.ascent + glyph.descent);
  const scale = Math.min(1, radius * (marked ? .9 : 1.24) / maxExtent);
  const left = x + (glyph.left - glyph.inkWidth / 2) * scale;
  const baseline = y + (glyph.ascent - glyph.descent) * scale / 2 + (marked ? radius * .32 : 0);
  const trace = glyph.at(0, 0);
  trace.setAttribute("transform", `translate(${left} ${baseline}) scale(${scale})`);
  return trace;
}

function fitWalls(svg, walls, measuring) {
  svg.append(walls);
  measuring.append(svg);
  let bounds;
  try {
    bounds = walls.getBBox();
  } finally {
    svg.remove();
  }
  const scaleX = (width - 2 * inset) / bounds.width;
  const scaleY = (height - 2 * inset) / bounds.height;
  const offsetX = inset - bounds.x * scaleX;
  const offsetY = inset - bounds.y * scaleY;
  walls.setAttribute("transform", `translate(${offsetX} ${offsetY}) scale(${scaleX} ${scaleY})`);
  return ([x, y]) => [offsetX + x * scaleX, offsetY + y * scaleY];
}

function drawing(maze, nextGlyph, measuring) {
  const coordinate = value => Number(value.toFixed(3));
  const outlinePoint = vertex => maze.point(vertex).map(coordinate).join(" ");
  const walls = maze.edges.filter(edge => !edge.open).map(({ from, to }) =>
    `M${outlinePoint(from)}${maze.arc(from, to)}${outlinePoint(to)}`,
  ).join("");
  const kind = nextGlyph ? "letter labyrinth" : "labyrinth";
  const directions = nextGlyph ? " Trace each character on your route." : "";
  const svg = svgElement("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img", "aria-label": `${maze.name} ${kind}. Start at the circle and finish at the diamond.${directions}`,
    fill: "none", stroke: "black", "stroke-linecap": maze.cap,
  });
  const toPage = fitWalls(svg, svgElement("path", {
    d: walls, "vector-effect": "non-scaling-stroke", "stroke-width": `${maze.stroke}mm`,
  }), measuring);
  const point = vertex => toPage(maze.point(vertex));
  const traces = svgElement("g", { "font-size": "1.45px", "stroke-linecap": "round" });

  for (const [index, cell] of maze.cells.entries()) {
    const start = index === maze.start;
    const finish = index === maze.finish;
    if (!start && !finish && !nextGlyph) continue;
    const [x, y] = point(cell.center);
    // Leave room between the trace and curved walls, whose chords set the cell geometry.
    const radius = cellRadius(cell, point) * .8;
    if (nextGlyph) traces.append(placeTrace(nextGlyph(), x, y, radius, start || finish));
    const markerY = y - (nextGlyph ? radius * .5 : 0);
    const marker = Math.min(4, radius * (nextGlyph ? .31 : .55));
    if (start) {
      svg.append(svgElement("circle", {
        cx: x, cy: markerY, r: marker, "vector-effect": "non-scaling-stroke", "stroke-width": ".23mm",
      }));
    }
    if (finish) {
      svg.append(svgElement("path", {
        d: `M${x} ${markerY - marker}l${marker} ${marker}l-${marker} ${marker}l-${marker} -${marker}Z`,
        "vector-effect": "non-scaling-stroke", "stroke-width": ".23mm", "stroke-linejoin": "round",
      }));
    }
  }
  if (nextGlyph) svg.append(traces);
  return svg;
}

export function mazePages(count, measuring, selection) {
  const definitions = svgElement("defs");
  const glyphAt = selection && makeGlyphs(selection, Math.min(selection.size * 96 / 72, 26), definitions);
  const mazes = makeMazeBook(count, Math.random, { letters: Boolean(selection), seen });
  let cursor = 0;
  const nextGlyph = glyphAt && (() => glyphAt(cursor++));
  return mazes.map((maze, index) => {
    const page = document.createElement("article");
    page.className = "zine-leaf zine-maze";
    const svg = drawing(maze, nextGlyph, measuring);
    if (selection && index === 0) svg.prepend(definitions);
    page.append(svg);
    return page;
  });
}
