import { offerSiteswaps, siteswaps } from "../siteswaps.mjs";
import { calculateHolding, PRESETS } from "./calculator.mjs";
import { renderCharts } from "./charts.mjs";
import { formatQuantity, FRACTION_DIGITS } from "./display-values.mjs";
import { linkedHoldingInputs } from "./linked-inputs.mjs";
import { parseDuration } from "./duration.mjs";
import { MECHANICS_FIELDS, renderMechanics } from "./mechanics-view.mjs";

const fields = [
  { name: "siteswap", label: "Siteswap", value: "3" },
  { name: "objects", label: "Objects", outputOnly: true },
  { name: "catches", label: "Catches", max: 1000, whole: true, value: 200 },
  { name: "duration", label: "Total duration", max: 180, seconds: true },
  { name: "catchesPerMinute", label: "Catches per minute (CPM)", max: 360, unit: " CPM", help: "pace-help" },
  { name: "windowCatchesPerMinute", label: "Window catch rate", unit: " CPM", outputOnly: true, onlyExact: true },
  { name: "dwell", label: "Dwell time", max: 2, seconds: true },
  { name: "dwellPercent", label: "Dwell (%)", max: 100, limit: 100, unit: "%", help: "dwell-help" },
  { name: "heldPercent", label: "Mean held share per object", unit: "%", outputOnly: true },
  { name: "phase", label: "Start phase (beats)", max: 3, unit: " beats", help: "phase-help" },
  { name: "ak", label: "Time in ακ", max: 180, seconds: true },
  { name: "a", label: "Time in α", max: 180, seconds: true },
  { name: "k", label: "Time in κ", max: 180, seconds: true },
  { name: "average", label: "Average unheld objects", max: 12 },
  { name: "minimum", label: "Minimum unheld objects", max: 12, whole: true },
  { name: "maximum", label: "Maximum unheld objects", max: 12, whole: true },
  { name: "holdTwos", label: "Non-crossing 2", outputOnly: true },
  { name: "shortestFlight", label: "Shortest flight", seconds: true, outputOnly: true },
  { name: "averageFlight", label: "Average flight", seconds: true, outputOnly: true },
  { name: "longestFlight", label: "Longest flight", seconds: true, outputOnly: true },
];

const form = document.querySelector("#holding-inputs");
const output = document.querySelector("#holding-output");
const mechanicsOutput = document.querySelector("#mechanics-output");
const mechanicsInputs = document.querySelector("#mechanics-inputs");
const observationInputs = document.querySelector("#observation-inputs");
const status = document.querySelector("#calculation-status");
// Keep the original inference set and the hybrid patterns at the slider's end.
const presets = ["", ...PRESETS];
const additions = siteswaps.map(([, word]) => word).filter(word => !PRESETS.includes(word));
presets.splice(presets.findIndex(word => /[[(]/.test(word)), 0, ...additions);
const holdTwos = form.elements.namedItem("holdTwos");

function addField(field, inputs = form, results = output) {
  const { name, label, seconds, whole, unit, max, value = "", min = 0, limit = 1e9, outputOnly, help } = field;
  const resultRow = document.createElement("div");
  const term = document.createElement("dt");
  term.textContent = label;
  const result = document.createElement("dd");
  result.dataset.testid = name;
  resultRow.append(term, result);
  results.append(resultRow);
  if (outputOnly) return { ...field, result };

  const isPattern = name === "siteswap";
  const row = document.createElement("div");
  const caption = document.createElement("label");
  caption.id = `label-${name}`;
  caption.htmlFor = name;
  const inputUnit = inputs === form ? (name === "dwell" ? "s" : "") : (unit?.trim() || (seconds ? "s" : ""));
  caption.textContent = inputUnit ? `${label} (${inputUnit})` : label;

  const input = document.createElement("input");
  input.id = name;
  input.name = name;
  if (inputs !== form) input.setAttribute("form", form.id);
  input.type = isPattern || seconds ? "text" : "number";
  input.value = value;
  input.autocomplete = "off";
  if (help) input.setAttribute("aria-describedby", help);
  if (isPattern) {
    input.spellcheck = false;
    input.maxLength = 160;
  } else if (seconds) {
    input.spellcheck = false;
    input.setAttribute("aria-describedby", "duration-help");
  } else {
    input.min = min;
    input.max = limit;
    input.step = whole ? "1" : "any";
  }
  if (name === "phase") input.placeholder = "Cycle average";

  const slider = document.createElement("input");
  slider.type = "range";
  slider.setAttribute("aria-labelledby", caption.id);
  slider.min = min;
  slider.max = isPattern ? presets.length - 1 : max;
  slider.step = isPattern || whole ? "1" : "any";
  slider.addEventListener("input", () => {
    const amount = Number(slider.valueAsNumber.toFixed(FRACTION_DIGITS));
    input.value = isPattern ? presets[amount] :
      seconds && name !== "dwell" && !Number.isInteger(amount) ? `${amount} s` : amount;
    update();
  });
  input.addEventListener("input", update);
  row.append(caption, input, slider);
  if (help) row.append(document.getElementById(help));
  inputs.append(row);

  return { ...field, input, slider, result };
}

const displayFields = [
  ...fields.map((field) => addField(field)),
  ...MECHANICS_FIELDS.map((field) => addField(field, field.observation ? observationInputs : mechanicsInputs, mechanicsOutput)),
];
const controls = displayFields.filter(({ input }) => input);
offerSiteswaps(document.getElementById("basic-siteswaps"), form.elements.namedItem("siteswap"));

function render(values, entries, analysis, mismatches = []) {
  for (const { name, input, slider, result, max, seconds, unit = "", onlyExact, hideWhenEmpty } of displayFields) {
    const value = values[name];
    const text = typeof value === "number" ? formatQuantity(value, seconds ? " s" : unit) : value;
    if (onlyExact) result.parentElement.hidden = !analysis?.exact;
    if (hideWhenEmpty) result.parentElement.hidden = value === undefined;
    if (name === "phase" && values.siteswap && value === undefined) result.textContent = "Cycle average";
    else if (name === "holdTwos" && value !== undefined) result.textContent = value ? "Hold" : "Throw";
    else result.textContent = text ?? "—";
    if (!input) continue;
    if (name === "siteswap") {
      const selection = Math.max(0, presets.indexOf(input.value.trim()));
      slider.value = selection;
      slider.setAttribute("aria-valuetext", presets[selection] || "Custom or inferred siteswap");
    } else {
      const position = entries[name] ?? value ?? Number(slider.min);
      const sliderLimit = name === "phase" && analysis ? analysis.periodBeats : max;
      slider.max = Math.max(sliderLimit, position);
      slider.value = position;
      slider.setAttribute("aria-valuetext", formatQuantity(slider.valueAsNumber, seconds ? " seconds" : unit));
    }
  }
  renderTiming(values, entries, analysis, mismatches);
  renderCharts(analysis, values);
  renderMechanics(analysis?.mechanics, values, mismatches);
}

function renderTiming(values, entries, analysis, mismatches) {
  document.querySelector("#timing-notes").hidden = !analysis;
  if (!analysis) return;
  const { alternatives, exact } = analysis;
  const paceEntered = entries.catchesPerMinute !== undefined && !mismatches.includes("catchesPerMinute");
  const dwellEntered = ["dwell", "dwellPercent"].some((key) => entries[key] !== undefined && !mismatches.includes(key));
  const dwellSource = dwellEntered ? "from input" : "calculated";
  document.querySelector("#timing-summary").textContent =
    `${formatQuantity(values.catchesPerMinute, " CPM")} (${paceEntered ? "entered" : "calculated"}) · ${formatQuantity(values.dwellPercent, "%")} dwell (${dwellSource}). ${exact ? "Window starts at the selected phase." : "Averaged over the repeating cycle."}`;
  document.querySelector("#timing-alternatives").hidden = alternatives.length === 0;
  const options = alternatives.map((choice) => {
    const item = document.createElement("li");
    item.textContent = `${choice.siteswap} · ${formatQuantity(choice.catchesPerMinute, " CPM")} · ${formatQuantity(choice.dwellPercent, "%")} dwell · ${formatQuantity(choice.duration, " s")}`;
    return item;
  });
  document.querySelector("#alternative-timings").replaceChildren(...options);
}

function update() {
  const entries = {};
  let invalid = null;
  for (const { name, input, label, seconds } of controls) {
    input.removeAttribute("aria-invalid");
    const text = input.value.trim();
    const value = seconds ? parseDuration(text, { dottedClock: name !== "dwell" }) :
      name === "siteswap" ? text : input.valueAsNumber;
    if (!input.validity.valid || (seconds && text && !Number.isFinite(value))) {
      invalid ??= label;
      input.setAttribute("aria-invalid", "true");
      continue;
    }
    if (text) entries[name] = value;
  }

  status.dataset.error = "";
  if (invalid) {
    status.textContent = `Enter a valid value for ${invalid.toLowerCase()}.`;
    render({}, entries);
    return;
  }
  try {
    const { values, mismatches, analysis } = calculateHolding({ ...entries, holdTwos: holdTwos.checked });
    const labels = [];
    for (const { name, label, input } of controls) {
      if (!mismatches.includes(name)) continue;
      input.setAttribute("aria-invalid", "true");
      labels.push(label);
    }
    status.dataset.error = mismatches.length ? "true" : "";
    status.textContent = mismatches.length
      ? `These inputs do not fit the calculated pattern and timing: ${labels.join(", ")}.`
      : entries.siteswap?.trim() ? "" : `Suggested siteswap: ${values.siteswap}.`;
    render(values, entries, analysis, mismatches);
  } catch (error) {
    status.dataset.error = "true";
    if (error instanceof RangeError) {
      status.textContent = error.message;
    } else {
      form.elements.namedItem("siteswap").setAttribute("aria-invalid", "true");
      status.textContent = `Invalid siteswap. ${error.message}`;
    }
    render({}, entries);
  }
}

form.addEventListener("submit", (event) => event.preventDefault());
holdTwos.addEventListener("change", update);
const linked = linkedHoldingInputs(location.search, [...controls.map(({ name }) => name), "holdTwos"]);
if (linked) {
  for (const { name, input, seconds } of controls) {
    const value = linked[name];
    input.value = value === undefined ? "" : (seconds && name !== "dwell" ? `${value} s` : value);
  }
  holdTwos.checked = linked.holdTwos !== "false";
}
update();
