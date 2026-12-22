// Estimate each channel's illumination drift from sparse background samples.
// A median keeps a few moving objects from changing the whole exposure.
function lightShift(pixels, background) {
  const values = [[], [], []];
  for (let i = 0; i < pixels.length; i += 4 * 157) {
    for (let c = 0; c < 3; c++) values[c].push(pixels[i + c] - background[i + c]);
  }
  return values.map(list => list.sort((a, b) => a - b)[list.length >> 1]);
}

function sampleLayer(red, green, blue, max, settings) {
  if (max * settings.gain < 38) return 0;
  let best = settings.colorDistance;
  let found = 0;
  for (let index = 0; index < settings.colors.length; index++) {
    const [r, g, b] = settings.colors[index];
    const level = Math.max(r, g, b, 1);
    const chroma = Math.abs(red / max - r / level) + Math.abs(green / max - g / level) +
      Math.abs(blue / max - b / level);
    if (chroma > best || (level - Math.min(r, g, b) < 40 && Math.abs(max - level) > 65)) continue;
    // Keep distinct hues separate while allowing multiple swatches of one prop.
    found = r > b && g > b ? 1 + Number(r > g * 1.65) : b > r && b > g ? 3 : 4;
    best = chroma;
  }
  return found;
}

// Warm lighting can push neutral surfaces past the vivid red threshold.
// Leave explicit colour samples alone, as they already include the cast.
function warmCast(pixels, settings) {
  if (settings.colors.length || settings.mode !== "vivid" || settings.ring) return 0;
  const differences = [];
  for (let i = 0; i < pixels.length; i += 4 * 157) differences.push(pixels[i] - pixels[i+1]);
  const median = differences.sort((a,b) => a-b)[differences.length >> 1];
  return Math.min(42, Math.max(0, 2 * median - 42));
}

function layer(r, g, b, settings, cast) {
  const high = Math.max(r, g, b);
  const low = Math.min(r, g, b);
  if (settings.colors.length) return sampleLayer(r, g, b, high, settings);
  const gain = settings.gain;
  if (settings.ring) return g * gain >= 95 && (g - b) * gain >= 60 && g >= r - 25 ? 1 : 0;
  if (settings.mode === "motion") return 1;
  if (settings.mode === "pale") return high * gain > 175 && high - low < 67 && low * gain > 120 ? 1 : 0;
  return high * gain > 115 && (high - low) * gain > 54 + cast &&
    (g > r * 0.9 - cast * 0.4 || r - g > 43 + cast || b > r * 1.07) ? 1 : 0;
}

function localContrast(pixels, i, width) {
  const step = 4 * Math.max(2, Math.round(width / 30));
  const centre = pixels[i + 1];
  let difference = 0;
  for (const offset of [-step, step, -width*step, width*step]) {
    difference += Math.abs(centre - pixels[i + 1 + offset]);
  }
  return difference / 4;
}

export function colourLayers(pixels, width, height, settings, background) {
  const mask = new Uint8Array(width * height);
  const cast = warmCast(pixels, settings);
  const [left, top, right, bottom] = settings.region;
  const startX = Math.max(1, Math.floor(left * width));
  const endX = Math.min(width - 1, Math.ceil(right * width));
  const startY = Math.max(1, Math.floor(top * height));
  const endY = Math.min(height - 1, Math.ceil(bottom * height));
  const [dr, dg, db] = background ? lightShift(pixels, background) : [0, 0, 0];
  const changed = settings.ring ? new Uint8Array(mask.length) : undefined;
  const threshold = settings.motion / settings.gain;
  const pale = settings.mode === "pale" && !settings.colors.length;
  const margin = Math.max(2, Math.round(width / 30));
  for (let y = startY; y < endY; y++) {
    for (let x = startX; x < endX; x++) {
      const position = y * width + x;
      const i = position * 4;
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      if (background) {
        const change = Math.max(Math.abs(r - background[i] - dr), Math.abs(g - background[i + 1] - dg),
          Math.abs(b - background[i + 2] - db));
        if (changed) changed[position] = Number(change >= threshold);
        else if (change < threshold && !(pale && change >= threshold * 0.5 &&
          x >= margin && x < width-margin && y >= margin && y < height-margin &&
          localContrast(pixels, i, width) >= threshold * 0.5)) continue;
      }
      mask[position] = layer(r, g, b, settings, cast);
    }
  }
  return { mask, changed, startX, startY, endX, endY };
}
