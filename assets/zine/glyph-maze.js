import { polygon, square } from "./maze-shapes.js";

export function inkRegions(occupied, width, canCross = () => true) {
  const remaining = new Set(occupied);
  const regions = [];
  for (const first of remaining) {
    const region = [first];
    remaining.delete(first);
    for (const index of region) {
      const neighbors = [index - width, index + width];
      if (index % width) neighbors.push(index - 1);
      if (index % width < width - 1) neighbors.push(index + 1);
      for (const next of neighbors) {
        if (canCross(index, next) && remaining.delete(next)) region.push(next);
      }
    }
    regions.push(region);
  }
  return regions.sort((first, second) => second.length - first.length);
}

export function glyphMazeLayout(letters) {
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
    if (left + right <= 0 || ascent + descent <= 0) return null;
    const scale = Math.min((24 + 3 * random()) / (ascent + descent), 24 / (left + right));
    context.save();
    context.translate(x, y);
    context.rotate((random() - .5) * .32);
    context.scale(scale, scale);
    context.fillText(letter, (left - right) / 2, (ascent - descent) / 2);
    context.restore();
    return context.getImageData(0, 0, width, height).data;
  }

  return (_, random, index) => {
    const upperLetter = letters[2 * index % letters.length];
    const lowerLetter = letters[(2 * index + 1) % letters.length];
    const offset = (random() - .5) * 12;
    const first = ink(upperLetter, width / 2 - offset, 15, random);
    const second = ink(lowerLetter, width / 2 + offset, 25 + 9 * random(), random);
    if (!first || !second) return null;
    const mask = new Uint8Array(width * height);
    const occupied = [];
    for (let index = 0; index < mask.length; index++) {
      const alpha = index * 4 + 3;
      mask[index] = Number(first[alpha] >= 128) + 2 * Number(second[alpha] >= 128);
      if (mask[index]) occupied.push(index);
    }
    // Keep walls between the exclusive regions so the solution crosses their shared ink.
    const joins = (first, second) => !(mask[first] === 1 && mask[second] === 2 ||
      mask[first] === 2 && mask[second] === 1);
    const [main, ...detached] = inkRegions(occupied, width, joins);
    if (!main) return null;
    const startCells = new Set();
    const finishCells = new Set();
    const cells = main.map((offset, index) => {
      if (mask[offset] === 1) startCells.add(index);
      if (mask[offset] === 2) finishCells.add(index);
      return polygon(square(offset % width, Math.floor(offset / width)));
    });
    const shared = cells.length - startCells.size - finishCells.size;
    if (shared < 8 || startCells.size < 20 || finishCells.size < 20) return null;
    const canCross = (first, second) => joins(main[first], main[second]);
    const decoration = detached.flat().map(index => `M${index % width} ${Math.floor(index / width)}h1v1h-1Z`).join("");
    return {
      name: `${upperLetter} and ${lowerLetter}`, cells, startCells, finishCells, canCross, decoration,
      point: point => point, arc: () => "L",
    };
  };
}
