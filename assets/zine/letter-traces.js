// Guo-Hall thinning keeps isolated marks such as the dot on an i.
// https://doi.org/10.1145/62065.62074
function thin(mask, width) {
  const removed = [];
  let changed;
  do {
    changed = false;
    for (const phase of [0, 1]) {
      for (let pixel = width; pixel < mask.length - width; pixel++) {
        if (!mask[pixel]) continue;
        const north = mask[pixel - width];
        const northEast = mask[pixel - width + 1];
        const east = mask[pixel + 1];
        const southEast = mask[pixel + width + 1];
        const south = mask[pixel + width];
        const southWest = mask[pixel + width - 1];
        const west = mask[pixel - 1];
        const northWest = mask[pixel - width - 1];
        const components = (!north & (northEast | east)) + (!east & (southEast | south)) +
          (!south & (southWest | west)) + (!west & (northWest | north));
        if (components !== 1) continue;
        const pairs = Math.min(
          (northWest | north) + (northEast | east) + (southEast | south) + (southWest | west),
          (north | northEast) + (east | southEast) + (south | southWest) + (west | northWest),
        );
        const protectedPixel = phase === 0 ? west && (south || southWest || !northWest) :
          east && (north || northEast || !southEast);
        if (pairs >= 2 && pairs <= 3 && !protectedPixel) removed.push(pixel);
      }
      for (const pixel of removed) mask[pixel] = 0;
      changed ||= removed.length > 0;
      removed.length = 0;
    }
  } while (changed);
}

function strokeRadii(mask, width) {
  const radii = Float32Array.from(mask, pixel => pixel ? Infinity : 0);
  for (const direction of [1, -1]) {
    const first = direction === 1 ? width : radii.length - width - 1;
    const row = direction * width;
    for (let pixel = first; pixel >= width && pixel < radii.length - width; pixel += direction) {
      if (!mask[pixel]) continue;
      radii[pixel] = Math.min(radii[pixel], radii[pixel - direction] + 1, radii[pixel - row] + 1,
        radii[pixel - row + 1] + Math.SQRT2, radii[pixel - row - 1] + Math.SQRT2);
    }
  }
  return radii;
}

function dotPaths(mask, width, originX, originY, scale, spacing, radii, rasterSize) {
  const remaining = new Float64Array(mask.length);
  const straight = [-width, -1, 1, width];
  const diagonal = [-width - 1, -width + 1, width - 1, width + 1];
  const adjacent = [...straight, ...diagonal];
  function cover(pixel, distance) {
    if (!mask[pixel] || remaining[pixel] >= distance) return;
    remaining[pixel] = distance;
    for (const offset of straight) cover(pixel + offset, distance - 1);
    for (const offset of diagonal) cover(pixel + offset, distance - Math.SQRT2);
  }

  const paths = ["", "", ""];
  const coordinate = value => Number((value * scale).toFixed(2));
  function mark(pixel) {
    const x = coordinate(pixel % width + .5 - originX);
    const y = coordinate(Math.floor(pixel / width) + .5 - originY);
    const radius = radii[pixel] / rasterSize;
    const band = radius < .034 ? 0 : radius < .067 ? 1 : 2;
    paths[band] += `M${x} ${y}h.001`;
    // Measure spacing along each stroke so nearby parallel strokes retain their dots.
    cover(pixel, spacing / scale);
  }
  for (let pixel = width; pixel < mask.length - width; pixel++) {
    if (!mask[pixel]) continue;
    const neighbors = adjacent.reduce((count, offset) => count + mask[pixel + offset], 0);
    if (neighbors <= 1) mark(pixel);
  }
  for (let pixel = 0; pixel < mask.length; pixel++) {
    if (mask[pixel] && !remaining[pixel]) mark(pixel);
  }
  return paths;
}

export function letterTracer(size) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const rasterSize = Math.max(112, size);
  const scale = size / rasterSize;
  const spacing = Math.min(4.4, Math.max(2.5, size / 13));

  return (character, family) => {
    const font = `${rasterSize}px ${family}`;
    context.font = font;
    context.direction = "ltr";
    context.textAlign = "left";
    const {
      actualBoundingBoxLeft: left, actualBoundingBoxRight: right,
      actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent,
    } = context.measureText(character);
    const inkWidth = left + right;
    const width = Math.ceil(inkWidth) + 4;
    const height = Math.ceil(ascent + descent) + 4;
    const originX = 2 + left;
    const originY = 2 + ascent;

    return {
      left: left * scale, width: inkWidth * scale, ascent: ascent * scale, descent: descent * scale,
      draw() {
        canvas.width = width;
        canvas.height = height;
        context.font = font;
        context.direction = "ltr";
        context.textAlign = "left";
        context.fillText(character, originX, originY);
        const rgba = context.getImageData(0, 0, width, height).data;
        const mask = Uint8Array.from({ length: width * height }, (_, pixel) => Number(rgba[pixel * 4 + 3] >= 72));
        const radii = strokeRadii(mask, width);
        thin(mask, width);
        return dotPaths(mask, width, originX, originY, scale, spacing, radii, rasterSize);
      },
    };
  };
}
