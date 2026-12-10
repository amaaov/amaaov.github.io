import { makeGlyphs, svgElement } from "./letter-glyphs.js";

// Match the width and height inside the tracing page's print margins.
const width = 129.5 * 96 / 25.4;
const height = 191.7 * 96 / 25.4;
const inset = 1;

function makeRow(glyphAt, start, size, gap) {
  const row = { glyphs: [], width: 0, ascent: size * .5, descent: 0 };
  while (true) {
    const glyph = glyphAt(start + row.glyphs.length);
    const used = row.width + (row.glyphs.length ? gap : 0) + glyph.width;
    if (used > width - 2 * inset) break;
    row.glyphs.push(glyph);
    row.width = used;
    row.ascent = Math.max(row.ascent, glyph.ascent);
    row.descent = Math.max(row.descent, glyph.descent);
  }
  return row;
}

function drawPage(rows, horizontalGap, rowSpacing, firstTop) {
  const page = document.createElement("article");
  page.className = "zine-leaf zine-letters";
  const drawing = svgElement("svg", {
    viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Dotted letters for tracing",
    fill: "none", stroke: "black", "font-size": "1.8px", "stroke-linecap": "round",
  });
  const guides = svgElement("g", {
    stroke: "#888", "stroke-width": ".38", "stroke-dasharray": "2 3", "stroke-linecap": "butt",
  });
  const traces = svgElement("g");
  let top = firstTop;
  for (const row of rows) {
    const baseline = top + row.ascent;
    guides.append(svgElement("line", { x1: inset, x2: width - inset, y1: baseline, y2: baseline }));
    const freeWidth = width - 2 * inset - row.width;
    const gap = horizontalGap + freeWidth / Math.max(1, row.glyphs.length - 1);
    let position = inset + (row.glyphs.length === 1 ? freeWidth / 2 : 0);
    for (const glyph of row.glyphs) {
      traces.append(glyph.at(position + glyph.offset, baseline));
      position += glyph.width + gap;
    }
    top = baseline + row.descent + rowSpacing;
  }
  drawing.append(guides, traces);
  page.append(drawing);
  return page;
}

export function letterPages({ size, pages, ...selection }) {
  const pixels = size * 96 / 72;
  const definitions = svgElement("defs");
  const glyphAt = makeGlyphs(selection, pixels, definitions);
  const horizontalGap = pixels * .24;
  const verticalGap = pixels * .28;
  let cursor = 0;
  return Array.from({ length: pages }, (_, pageIndex) => {
    const rows = [];
    let used = 0;
    while (true) {
      const row = makeRow(glyphAt, cursor, pixels, horizontalGap);
      if (!row.glyphs.length) throw new RangeError("A character is too wide. Try a smaller letter size.");
      const next = used + (rows.length ? verticalGap : 0) + row.ascent + row.descent;
      if (next > height - 2 * inset) break;
      rows.push(row);
      used = next;
      cursor += row.glyphs.length;
    }
    if (!rows.length) throw new RangeError("A character is too tall. Try a smaller letter size.");
    const freeHeight = height - 2 * inset - used;
    const page = drawPage(rows, horizontalGap, verticalGap + freeHeight / Math.max(1, rows.length - 1),
      inset + (rows.length === 1 ? freeHeight / 2 : 0));
    if (pageIndex === 0) page.firstElementChild.prepend(definitions);
    return page;
  });
}

