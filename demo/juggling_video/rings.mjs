// Close narrow gaps in a rim before looking for enclosed background.
function close(mask, width, height, radius) {
  const sums = new Int32Array(mask.length);
  for (const dilate of [true, false]) {
    for (let y = 0; y < height; y++) {
      let count = 0;
      for (let i = y * width; i < (y + 1) * width; i++) {
        count += Number(mask[i] > 0);
        sums[i] = count + (y ? sums[i - width] : 0);
      }
    }
    const size = (2 * radius + 1) ** 2;
    for (let y = radius + 1; y < height - radius; y++) {
      for (let x = radius + 1; x < width - radius; x++) {
        const i = y * width + x;
        const top = i - (radius + 1) * width, bottom = i + radius * width;
        const count = sums[bottom + radius] - sums[bottom - radius - 1] -
          sums[top + radius] + sums[top - radius - 1];
        mask[i] = Number(dilate ? count > 0 : count === size);
      }
    }
  }
}

export function findRings({ mask, changed, startX, startY, endX, endY }, width, height, pixels) {
  close(mask, width, height, Math.max(1, Math.round(Math.max(width, height) / 90)));
  const stack = new Int32Array(mask.length);
  const scale = Math.max(width, height) / 448;
  const rings = [];
  const offsets = [1, -1, width, -width];
  for (let row = startY; row < endY; row++) for (let col = startX; col < endX; col++) {
    const start = row * width + col;
    if (mask[start]) continue;
    stack[0] = start;
    mask[start] = 255;
    let left = col, right = col, top = row, bottom = row;
    let sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
    let edges = 0, moving = 0, area = 1;
    const rgb = [0, 0, 0];
    for (let j = 0; j < area; j++) {
      const i = stack[j];
      const x = i % width, y = Math.floor(i / width);
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
      sx += x; sy += y; xx += x*x; yy += y*y; xy += x*y;
      if (x === startX || x === endX-1 || y === startY || y === endY-1) continue;
      for (const step of offsets) {
        const next = i + step;
        if (!mask[next]) {
          mask[next] = 255;
          stack[area++] = next;
        } else if (mask[next] !== 255) {
          edges++;
          moving += changed[next];
          for (let c = 0; c < 3; c++) rgb[c] += pixels[next * 4 + c];
        }
      }
    }
    const w = right - left + 1, h = bottom - top + 1;
    if (left <= startX || right >= endX-1 || top <= startY || bottom >= endY-1 ||
        !edges || moving < edges * 0.18 || w < 9*scale || h < 15*scale ||
        w > width * 0.52 || h > height * 0.4 || area < Math.max(12, 60*scale**2, w*h*0.54)) continue;
    const x = sx / area, y = sy / area;
    xx = xx / area - x*x; yy = yy / area - y*y; xy = xy / area - x*y;
    const spread = Math.hypot(xx - yy, 2 * xy);
    const radius = delta => (Math.sqrt(2 * Math.max(0, xx + yy + delta)) + 2) / height;
    rings.push({ x: x/width, y: y/height, area, rgb: rgb.map(c => c/edges),
      halfWidth: w/(2*width), halfHeight: h/(2*height),
      rim: [radius(spread), radius(-spread), Math.atan2(2*xy, xx-yy)/2] });
  }
  return rings.sort((a,b) => b.area - a.area).slice(0, 28);
}
