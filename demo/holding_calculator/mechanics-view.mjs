import { formatNumber, formatQuantity } from "./display-values.mjs";
import { drawThrowHeights } from "./plots.mjs";

export const MECHANICS_FIELDS = [
  { name: "throwHeight", label: "Highest throw", unit: " m", max: 5 },
  { name: "massGrams", label: "Mass per object", unit: " g", max: 500 },
  { name: "weightNewtons", label: "Weight per object", unit: " N", max: 5 },
  { name: "meanContactForce", label: "Mean contact force", unit: " N", max: 20 },
  { name: "peakForceMinimum", label: "Peak force lower bound", unit: " N", outputOnly: true },
  { name: "heightLimit", label: "Height limit", unit: " m", max: 5, hideWhenEmpty: true },
  { name: "forceLimit", label: "Combined peak force limit", unit: " N", max: 30, hideWhenEmpty: true },
  { name: "initialForceCapacity", label: "Peak force before run", unit: " N", max: 30, observation: true, hideWhenEmpty: true },
  { name: "finalForceCapacity", label: "Peak force after run", unit: " N", max: 30, observation: true, hideWhenEmpty: true },
  { name: "capacityChange", label: "Measured capacity change", unit: "%", outputOnly: true, hideWhenEmpty: true },
  { name: "observedBreak", label: "Time to observed break", seconds: true, max: 180, observation: true, hideWhenEmpty: true },
];

const status = document.querySelector("#mechanics-status");
const alternative = document.querySelector("#mechanics-alternative");
const capacity = document.querySelector("#capacity-status");
const canvas = document.querySelector("#throw-height-chart");
const selector = document.querySelector("#height-throw");
const readout = document.querySelector("#height-readout");
const empty = document.querySelector("#height-empty");
const detail = document.querySelector("#height-detail");
let current;
let selectedIndex = 0;

function heightLabel(meters) {
  return meters > 0 && meters < 0.01 ? formatQuantity(meters * 1000, " mm") : formatQuantity(meters, " m");
}

function inspectThrow() {
  const selected = current?.mechanics.throws[selectedIndex];
  if (!selected) {
    selector.removeAttribute("aria-valuetext");
    readout.textContent = "";
    return;
  }
  const description = `Throw ${formatNumber(selected.height)} at ${formatQuantity(selected.start, " s")} · apex ${heightLabel(selected.apex)} · flight ${formatQuantity(selected.flight, " s")}`;
  selector.setAttribute("aria-valuetext", description);
  readout.textContent = description;
  drawThrowHeights(canvas, current.mechanics, selectedIndex, current.heightLimit);
}

function heightRow(throwData) {
  const row = document.createElement("tr");
  const entries = [formatNumber(throwData.height), formatQuantity(throwData.start, " s"),
    formatQuantity(throwData.flight, " s"), heightLabel(throwData.apex)];
  entries.forEach((value, index) => {
    const cell = document.createElement(index ? "td" : "th");
    if (index === 0) cell.scope = "row";
    cell.textContent = value;
    row.append(cell);
  });
  return row;
}

function renderFeasibility(mechanics, mismatches) {
  status.dataset.problem = String(mechanics?.selectedFits === false);
  alternative.hidden = true;
  capacity.hidden = true;
  if (!mechanics) {
    status.textContent = "Enter a valid pattern and timing to check the limits.";
    return;
  }

  const messages = [mechanics.continuousMixed
    ? "The selected timing stays in ακ throughout the repeating cycle."
    : "The selected timing leaves ακ during the repeating cycle."];
  if (mechanics.heightExceeded) messages.push("The highest throw exceeds the height limit.");
  if (mechanics.forceExceeded) messages.push("The force limit is too low for the modeled load.");
  if (mechanics.forceUnknown) messages.push("Enter mass or weight to check the force limit.");
  if (mechanics.impulsive) messages.push("The model gives no finite peak force at this timing.");
  if (!mechanics.uniformCascade) messages.push("Mean contact force is available for uniform alternating cascades.");
  const conflicting = MECHANICS_FIELDS.filter(({ name }) => mismatches.includes(name)).map(({ label }) => label);
  if (conflicting.length) {
    messages.push(`Check the indicated inputs (${conflicting.join(", ")}).`);
    status.dataset.problem = "true";
  }
  status.textContent = messages.join(" ");

  if (mechanics.selectedFits === false && !mechanics.forceUnknown) {
    alternative.hidden = false;
    alternative.textContent = mechanics.feasibleDwell === undefined
      ? "At this catch pace, no dwell supports continuous ακ within the given limits."
      : `At this catch pace, the model stays in ακ at ${formatQuantity(mechanics.feasibleDwell, "%")} dwell and passes the height and force checks.`;
  }
  if (mechanics.finalCapacityBelowMinimum !== undefined) {
    capacity.hidden = false;
    capacity.textContent = mechanics.finalCapacityBelowMinimum
      ? "The post-run force reading falls below the modeled peak force lower bound."
      : "The post-run force reading meets the modeled peak force lower bound.";
  }
}

export function renderMechanics(mechanics, values, mismatches) {
  renderFeasibility(mechanics, mismatches);
  const count = mechanics?.throws.length ?? 0;
  current = mechanics ? { mechanics, heightLimit: values.heightLimit } : undefined;
  canvas.hidden = !count;
  empty.hidden = Boolean(count);
  empty.textContent = mechanics ? "This pattern has no throws." : "Enter a valid pattern to view flight trajectories.";
  detail.hidden = !count;
  selector.closest(".throw-inspector").hidden = !count;
  selectedIndex = Math.min(selectedIndex, Math.max(0, count - 1));
  selector.max = Math.max(0, count - 1);
  selector.value = selectedIndex;
  selector.disabled = count < 2;
  document.querySelector("#height-values").replaceChildren(...(mechanics?.throws.map(heightRow) ?? []));
  inspectThrow();
}

selector.addEventListener("input", () => {
  selectedIndex = selector.valueAsNumber;
  inspectThrow();
});
if ("ResizeObserver" in window) new ResizeObserver(inspectThrow).observe(canvas);
