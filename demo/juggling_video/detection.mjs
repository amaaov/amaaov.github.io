import { colourLayers } from "./layers.mjs";
import { findRings } from "./rings.mjs";

export function detectionSettings(options = {}) {
  const { colors = [], region = [0, 0, 1, 1], mode = "vivid", sensitivity = 55, minimumFlight = 0.27, apexLimit = 1, hands, shape = "any" } = options;
  const strength = Math.max(0, Math.min(100, sensitivity));
  const gain = Number.isFinite(options.levels) ? Math.min(2.5, Math.max(0.5, options.levels / 100)) : 1;
  return { colors, region, mode, minimumFlight, apexLimit, hands, shape, gain, ring: shape === "ring",
    motion: 43 - strength * 0.32, colorDistance: 0.13 + strength * 0.0021 };
}

export function makeBackground(frames) {
  const background = new Float32Array(frames[0].length);
  const channel = new Uint8Array(frames.length);
  for (let index = 0; index < background.length; index++) {
    for (let frame = 0; frame < frames.length; frame++) channel[frame] = frames[frame][index];
    channel.sort();
    background[index] = channel[Math.floor(channel.length / 2)];
  }
  return background;
}

export function adaptBackground(background, pixels, rate = 0.045) {
  for (let index = 0; index < background.length; index++) {
    background[index] += (pixels[index] - background[index]) * rate;
  }
}

export function detectProps(pixels, width, height, background, settings) {
  const layers = colourLayers(pixels, width, height, settings, background);
  if (settings.ring) return findRings(layers, width, height, pixels);
  const { mask, startX, startY, endX, endY } = layers;
  const pending = new Int32Array(mask.length);
  const picked = [];
  const size = width * height;
  const minimum = Math.max(5, Math.round(size * 0.000105));
  for (let y = startY; y < endY; y++) {
    for (let x = startX; x < endX; x++) {
      const position = y * width + x;
      if (!mask[position]) continue;
      const blob = component(position, mask, pixels, width, pending);
      if (Math.min(blob.width, blob.height) < 2 || blob.area < minimum || blob.area > size * 0.024 ||
        blob.width > width * 0.48 || blob.height > height * 0.34 ||
        blob.area / (blob.width * blob.height) < 0.11) continue;
      if (settings.shape === "compact" || (settings.shape === "end" && settings.mode === "pale")) {
        const elongation = Math.max(blob.width, blob.height) / Math.min(blob.width, blob.height);
        const fill = blob.area / (blob.width * blob.height);
        if (elongation > 2.8 || fill < 0.38 || blob.area > size * 0.012) continue;
      }
      picked.push({
        x: blob.x / width, y: blob.y / height, area: blob.area, rgb: blob.rgb,
        halfWidth: blob.width / (2 * width), halfHeight: blob.height / (2 * height),
      });
    }
  }
  return picked.sort((left, right) => right.area - left.area).slice(0, 28);
}

function component(first, mask, pixels, width, pending) {
  let head = 0;
  let tail = 1;
  let sumX = 0;
  let sumY = 0;
  let left = width;
  let right = 0;
  let top = Infinity;
  let bottom = 0;
  const colors = [0, 0, 0];
  const layer = mask[first];
  pending[0] = first;
  mask[first] = 0;
  const offsets = [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1];
  while (head < tail) {
    const position = pending[head++];
    const x = position % width;
    const y = (position - x) / width;
    sumX += x;
    sumY += y;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    for (let channel = 0; channel < 3; channel++) colors[channel] += pixels[position * 4 + channel];
    for (const offset of offsets) {
      const next = position + offset;
      if (mask[next] !== layer) continue;
      mask[next] = 0;
      pending[tail++] = next;
    }
  }
  return { x: sumX / tail, y: sumY / tail, area: tail, width: right - left + 1, height: bottom - top + 1,
    rgb: colors.map((channel) => channel / tail) };
}
