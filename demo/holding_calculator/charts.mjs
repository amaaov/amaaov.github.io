import { formatNumber, formatPercent, formatQuantity } from "./display-values.mjs";
import { stateFor } from "./measurement-window.mjs";
import { drawSensitivity, drawTimeline, timelineTimeAt } from "./plots.mjs";

const content = document.querySelector("#chart-content");
const empty = document.querySelector("#chart-empty");
const timelineCanvas = document.querySelector("#holding-timeline");
const sensitivityCanvas = document.querySelector("#holding-sensitivity");
const inspector = document.querySelector("#timeline-interval");
const timelineReadout = document.querySelector("#timeline-readout");
const states = { ak: "ακ", a: "α", k: "κ" };

let currentAnalysis;
let currentDwell;
let selectedIndex = 0;

function inspect(index) {
  const timeline = currentAnalysis?.timeline;
  const segment = timeline?.segments[index];
  if (!segment) {
    timelineReadout.textContent = "The measurement window has no elapsed time.";
    inspector.removeAttribute("aria-valuetext");
    return;
  }
  selectedIndex = index;
  const start = formatNumber(segment.start);
  const end = formatNumber(segment.end);
  const time = start === end
    ? `At ${start} s for ${formatQuantity(segment.end - segment.start, " s")}`
    : `${start}–${end} s`;
  const spokenTime = start === end
    ? `At ${start} seconds for ${formatQuantity(segment.end - segment.start, " seconds").replace("<", "less than ")}`
    : `${start} to ${end} seconds`;
  inspector.value = index;
  inspector.setAttribute("aria-valuetext", `${spokenTime}, ${segment.unheld} unheld, ${states[segment.state]}`);
  timelineReadout.textContent = `${time} · ${segment.unheld} unheld · ${states[segment.state]}`;
  drawTimeline(timelineCanvas, timeline, index);
}

function distributionRows(shares) {
  const objects = shares.length - 1;
  return shares.flatMap((share, count) => {
    if (objects > 12 && share === 0) return [];
    const row = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `${formatNumber(count)} unheld`;
    const track = document.createElement("span");
    track.className = "bar-track";
    track.setAttribute("aria-hidden", "true");
    const bar = document.createElement("span");
    bar.className = "bar-fill";
    bar.dataset.state = stateFor(count, objects);
    bar.style.width = `${share * 100}%`;
    track.append(bar);
    const amount = document.createElement("span");
    amount.textContent = formatPercent(share);
    row.append(label, track, amount);
    return [row];
  });
}

function tableRow(label, ...values) {
  const row = document.createElement("tr");
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.textContent = label;
  row.append(heading);
  for (const value of values) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  }
  return row;
}

function drawCurrent() {
  if (!currentAnalysis) return;
  drawTimeline(timelineCanvas, currentAnalysis.timeline, selectedIndex);
  drawSensitivity(sensitivityCanvas, currentAnalysis.sensitivity, currentDwell);
}

export function renderCharts(analysis, values) {
  currentAnalysis = analysis;
  currentDwell = values.dwellPercent;
  empty.hidden = Boolean(analysis);
  content.hidden = !analysis;
  if (!analysis) return;

  const { exact, timeline, distribution, bouts, sensitivity } = analysis;
  document.querySelector("#chart-scope").textContent = exact
    ? `Start phase ${formatQuantity(values.phase, " beats")}. ${timeline.cropped ? "The timeline shows the first cycle. Shares and bouts cover the full window." : "The charts cover the measurement window."}`
    : "The timeline shows one repeating cycle.";
  document.querySelector("#bout-scope").textContent = exact ? "Across the measurement window." : "Per repeating cycle.";
  selectedIndex = Math.min(selectedIndex, Math.max(0, timeline.segments.length - 1));
  timelineCanvas.hidden = timeline.segments.length === 0;
  inspector.disabled = timeline.segments.length < 2;
  inspector.max = Math.max(0, timeline.segments.length - 1);
  inspect(selectedIndex);
  document.querySelector("#holding-distribution").replaceChildren(...distributionRows(distribution));
  document.querySelector("#holding-bouts").replaceChildren(...Object.entries(bouts).map(([key, bout]) =>
    tableRow(states[key], formatNumber(bout.count), formatQuantity(bout.longest, " s"))
  ));
  document.querySelector("#holding-sensitivity-values").replaceChildren(...sensitivity.map((point) =>
    tableRow(formatQuantity(point.dwellPercent, "%"), ...Object.keys(states).map((key) => formatPercent(point[key])))
  ));
  drawSensitivity(sensitivityCanvas, sensitivity, currentDwell);
}

inspector.addEventListener("input", () => inspect(inspector.valueAsNumber));
timelineCanvas.addEventListener("pointermove", (event) => {
  const timeline = currentAnalysis?.timeline;
  if (!timeline) return;
  const time = timelineTimeAt(timelineCanvas, event.clientX, timeline.duration);
  const target = timeline.segments.findIndex((segment) => time < segment.end);
  const index = target < 0 ? timeline.segments.length - 1 : target;
  if (index !== selectedIndex) inspect(index);
});
sensitivityCanvas.closest("details").addEventListener("toggle", drawCurrent);
if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(drawCurrent);
  observer.observe(timelineCanvas);
  observer.observe(sensitivityCanvas);
}
