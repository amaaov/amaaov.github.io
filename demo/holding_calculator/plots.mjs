import { formatQuantity } from "./display-values.mjs";
import { GRAVITY } from "./mechanics.mjs";

const COLORS = { ak: "#245c3a", a: "#a44b20", k: "#476272" };
const DASHES = { ak: [], a: [7, 4], k: [2, 3] };
const GRID = "#d5d9cf";
const TEXT = "#505a51";
const LEFT_INSET = 44;
const RIGHT_INSET = 14;

function chartFrame(canvas, xMaximum, yMaximum) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height || !xMaximum || !yMaximum) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  context.scale(scale, scale);
  context.font = "12px system-ui, sans-serif";
  const left = LEFT_INSET;
  const right = width - RIGHT_INSET;
  const top = 15;
  const bottom = height - 37;
  const x = (value) => left + value / xMaximum * (right - left);
  const y = (value) => bottom - value / yMaximum * (bottom - top);
  return { context, x, y, left, right, top, bottom };
}

function grid(frame, { xTicks, yTicks, xLabel }) {
  const { context, x, y, left, right, top, bottom } = frame;
  context.strokeStyle = GRID;
  context.fillStyle = TEXT;
  context.textAlign = "right";
  context.textBaseline = "middle";
  for (const [value, label] of yTicks) {
    context.beginPath();
    context.moveTo(left, y(value));
    context.lineTo(right, y(value));
    context.stroke();
    context.fillText(label, left - 7, y(value));
  }
  context.textBaseline = "top";
  for (const [index, [value, label]] of xTicks.entries()) {
    context.textAlign = index === 0 ? "left" : index === xTicks.length - 1 ? "right" : "center";
    context.fillText(label, x(value), bottom + 6);
  }
  context.textAlign = "right";
  context.fillText(xLabel, right, bottom + 21);
  context.beginPath();
  context.moveTo(left, top);
  context.lineTo(left, bottom);
  context.stroke();
}

function countTicks(objects) {
  const step = Math.max(1, Math.ceil(objects / 4));
  const values = Array.from({ length: Math.ceil(objects / step) }, (_, index) => index * step);
  return [...values, objects].map((value) => [value, value]);
}

export function drawTimeline(canvas, timeline, index) {
  const { duration, segments, objects } = timeline;
  const frame = chartFrame(canvas, duration, objects);
  if (!frame) return;
  const ticks = duration < 0.04 ? [0, 1] : [0, 0.25, 0.5, 0.75, 1];
  grid(frame, {
    xTicks: ticks.map((portion) => [duration * portion, formatQuantity(duration * portion)]),
    yTicks: countTicks(objects),
    xLabel: "Time (s)",
  });
  const { context, x, y, top, bottom } = frame;
  const selected = segments[index];
  if (selected) {
    context.fillStyle = "rgba(36, 92, 58, 0.12)";
    context.fillRect(x(selected.start), top - 4, x(selected.end) - x(selected.start), bottom - top + 4);
  }

  context.lineWidth = 2;
  segments.forEach((segment, current) => {
    const level = y(segment.unheld);
    const start = x(segment.start);
    context.strokeStyle = COLORS[segment.state];
    context.beginPath();
    if (current) {
      context.moveTo(start, y(segments[current - 1].unheld));
      context.lineTo(start, level);
    } else {
      context.moveTo(start, level);
    }
    context.lineTo(x(segment.end), level);
    context.stroke();
  });
}

export function timelineTimeAt(canvas, clientX, duration) {
  const { left, width } = canvas.getBoundingClientRect();
  const share = (clientX - left - LEFT_INSET) / Math.max(width - LEFT_INSET - RIGHT_INSET, 1);
  return Math.min(duration, Math.max(0, share * duration));
}

export function drawSensitivity(canvas, points, dwellPercent) {
  const frame = chartFrame(canvas, 100, 100);
  if (!frame) return;
  const ticks = [0, 25, 50, 75, 100];
  grid(frame, {
    xTicks: ticks.map((value) => [value, `${value}%`]),
    yTicks: ticks.map((value) => [value, `${value}%`]),
    xLabel: "Dwell",
  });
  const { context, x, y, top, bottom } = frame;
  context.strokeStyle = TEXT;
  context.setLineDash([4, 3]);
  context.beginPath();
  context.moveTo(x(dwellPercent), top);
  context.lineTo(x(dwellPercent), bottom);
  context.stroke();
  context.lineWidth = 2;
  for (const key of ["k", "ak", "a"]) {
    context.strokeStyle = COLORS[key];
    context.setLineDash(DASHES[key]);
    context.beginPath();
    points.forEach((point, index) => {
      const pointX = x(point.dwellPercent);
      const pointY = y(point[key] * 100);
      if (index === 0) context.moveTo(pointX, pointY);
      else context.lineTo(pointX, pointY);
    });
    context.stroke();
  }
}

export function drawThrowHeights(canvas, { throws, periodSeconds }, selectedIndex, heightLimit) {
  const highest = Math.max(0.01, ...throws.map(({ apex }) => apex));
  const maximum = highest * 1.1;
  const frame = chartFrame(canvas, periodSeconds, maximum);
  if (!frame) return;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  grid(frame, {
    xTicks: ticks.map((portion) => [periodSeconds * portion, formatQuantity(periodSeconds * portion)]),
    yTicks: ticks.map((portion) => [maximum * portion, formatQuantity(maximum * portion)]),
    xLabel: "Time (s)",
  });
  const { context, x, y, left, right, top, bottom } = frame;
  context.save();
  context.beginPath();
  context.rect(left, top, right - left, bottom - top + 2);
  context.clip();
  if (heightLimit !== undefined && heightLimit <= maximum) {
    context.strokeStyle = COLORS.a;
    context.setLineDash([5, 4]);
    context.beginPath();
    context.moveTo(left, y(heightLimit));
    context.lineTo(right, y(heightLimit));
    context.stroke();
    context.setLineDash([]);
  }

  const ordered = throws.map((throwData, index) => ({ ...throwData, selected: index === selectedIndex }));
  ordered.sort((left, right) => Number(left.selected) - Number(right.selected));
  for (const { start, flight, apex, selected } of ordered) {
    const firstCycle = Math.floor((-start - flight) / periodSeconds) + 1;
    const lastCycle = Math.ceil((periodSeconds - start) / periodSeconds) - 1;
    context.strokeStyle = selected ? COLORS.ak : "#809584";
    context.fillStyle = COLORS.ak;
    context.lineWidth = selected ? 2.3 : 1.25;
    for (let cycle = firstCycle; cycle <= lastCycle; cycle++) {
      const release = start + cycle * periodSeconds;
      const from = Math.max(0, release);
      const to = Math.min(periodSeconds, release + flight);
      if (to <= from) continue;
      context.beginPath();
      for (let step = 0; step <= 20; step++) {
        const time = from + (to - from) * step / 20;
        const elapsed = time - release;
        const altitude = Math.max(0, GRAVITY / 2 * elapsed * (flight - elapsed));
        if (step === 0) context.moveTo(x(time), y(altitude));
        else context.lineTo(x(time), y(altitude));
      }
      context.stroke();
      const peakTime = release + flight / 2;
      if (selected && peakTime >= from && peakTime <= to) {
        context.beginPath();
        context.arc(x(peakTime), y(apex), 3, 0, Math.PI * 2);
        context.fill();
      }
    }
  }
  context.restore();
}
