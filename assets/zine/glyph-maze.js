import { polygon, square } from "./maze-shapes.js";

const pairs = ["EH", "KT", "RX", "AG", "FK", "YZ", "HM", "EN", "HB", "XO", "SN", "TK"];

export function glyphMazeLayout() {
  const canvas = document.createElement("canvas");
  canvas.width = 38;
  canvas.height = 50;
  const { width, height } = canvas;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.font = "900 48px system-ui, sans-serif";

  function ink(letter, x, y, random) {
    context.clearRect(0, 0, width, height);
    const {
      actualBoundingBoxLeft: left, actualBoundingBoxRight: right,
      actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent,
    } = context.measureText(letter);
    const scale = (24 + 3 * random()) / (ascent + descent);
    context.save();
    context.translate(x, y);
    context.rotate((random() - .5) * .32);
    context.scale(Math.min(scale, 24 / (left + right)), scale);
    context.fillText(letter, (left - right) / 2, (ascent - descent) / 2);
    context.restore();
    return context.getImageData(0, 0, width, height).data;
  }

  return (_, random) => {
    const pair = pairs[Math.floor(random() * pairs.length)];
    const offset = (3 + random() * 2) * (random() < .5 ? 1 : -1);
    const first = ink(pair[0], width / 2 - offset, 15, random);
    const second = ink(pair[1], width / 2 + offset, 31 + 4 * random(), random);
    const cells = [];
    const startCells = new Set();
    const finishCells = new Set();
    let shared = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const alpha = (y * width + x) * 4 + 3;
        const upper = first[alpha] >= 128;
        const lower = second[alpha] >= 128;
        if (!upper && !lower) continue;
        if (upper && lower) shared++;
        else (upper ? startCells : finishCells).add(cells.length);
        cells.push(polygon(square(x, y)));
      }
    }
    if (shared < 8 || startCells.size < 25 || finishCells.size < 25) return null;
    // Keep walls between the exclusive regions so the solution crosses their shared ink.
    const canCross = (first, second) => !((startCells.has(first) && finishCells.has(second)) ||
      (finishCells.has(first) && startCells.has(second)));
    return {
      name: `${pair[0]} and ${pair[1]}`, cells, startCells, finishCells, canCross,
      point: point => point, arc: () => "L",
    };
  };
}
