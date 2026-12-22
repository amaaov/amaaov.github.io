import { compareExpected } from "./measurements.mjs";
import { formatQuantity } from "../holding_calculator/display-values.mjs";

export const METRICS = {
  duration: ["Duration", " s"], objects: ["Objects in play"], catches: ["Catches"],
  windowCatchesPerMinute: ["Window catch rate", " CPM"], catchesPerMinute: ["Regular catch rate", " CPM"],
  dwell: ["Median dwell", " s"], dwellSamples: ["Linked dwell intervals"], dwellPercent: ["Dwell", "%"], heldPercent: ["Mean held share", "%"],
  ak: ["Time in ακ", " s"], a: ["Time in α", " s"], k: ["Time in κ", " s"], unknown: ["Time with conflicting flights", " s"], unobserved: ["Time with incomplete evidence", " s"],
  partialMixed: ["Of ακ, time with uncertain count", " s"],
  average: ["Average unheld"], minimum: ["Minimum unheld"], maximum: ["Maximum unheld"],
  shortestFlight: ["Shortest flight", " s"], averageFlight: ["Average flight", " s"], longestFlight: ["Longest flight", " s"],
  siteswap: ["Siteswap suggestion"],
};

const element = (id) => document.getElementById(id);

export function renderResults(summary, values, entries, jump) {
  const items = Object.entries(METRICS).flatMap(([field, [label, unit]]) => {
    const value = values[field];
    if (value === undefined) return [];
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = field === "catches" && entries.some(e => e.source !== "manual" && e.source !== "reviewed")
      ? "Candidate catches" : label;
    detail.textContent = typeof value === "number" ? formatQuantity(value, unit) : value;
    detail.dataset.measurement = field;
    row.append(term, detail);
    return [row];
  });
  element("metrics").replaceChildren(...items);
  element("export").disabled = !items.length;
  const messages = [];
  if (!items.length) messages.push("Analyse a window or add flights manually to see measurements.");
  else {
    if (!entries.length) messages.push("No flights in the event list. Review the video to determine the holding states.");
    else if (entries.some(({ source }) => source === "end-estimated")) {
      messages.push("Rotating ends can move while a handle is held. Their arcs need review and are excluded from holding evidence by default.");
    } else if (entries.some(({ source }) => source === "ring-estimated")) {
      messages.push("Flights estimated from visible ring rims. Review releases and catches where hand contact is unclear.");
    } else if (entries.some(({ source }) => source === "hand-guided")) {
      messages.push("Estimated from flight paths near tracked hands. Review brief or hidden throws.");
    } else if (entries.some(({ source }) => source === "estimated")) {
      messages.push("Estimated from visible flight paths. Review releases, catches and object IDs before comparing.");
    }
    else messages.push("Calculated from the edited flight list.");
    if (values.partialMixed) messages.push("One held and one flying prop establish ακ even if others are hidden. The count breakdown includes only fully classified intervals.");
    if (values.unobserved) messages.push("Unseen props have unknown contact. The times shown cover only states supported by the evidence.");
    if (summary.issue === "count") messages.push("Some intervals have more flights than objects in play. Use the conflict list to review those intervals.");
    else if (summary.issue === "overlap") messages.push("Two flights overlap for the same object. Check their times and IDs.");
    else if (entries.length && !values.objects) messages.push("Enter the number of objects in play to calculate holding states.");
  }
  element("result-status").textContent = messages.join(" ");
  const timeline = element("timeline");
  timeline.hidden = !summary.segments.length;
  const bounds = element("state-bounds");
  bounds.hidden = !summary.bounds;
  if (summary.bounds) {
    const ranges = ["a","ak","k"].map((key, index) => {
      const [low, high] = summary.bounds[key];
      const label = ["α", "ακ", "κ"][index];
      return `${label} ${formatQuantity(low, " s")} to ${formatQuantity(high, " s")}`;
    });
    bounds.textContent = `Possible durations given missing observations · ${ranges.join(" · ")}. Each range is separate.`;
  }
  const blocks = summary.segments.map(({ start, end, unheld, conflict, unobserved, partialMixed, held }) => {
    const span = document.createElement("span");
    span.style.flexGrow = String(end - start);
    span.dataset.state = conflict ? "conflict" : unobserved ? "unobserved" : unheld === 0 ? "k" : unheld === values.objects ? "a" : "ak";
    const counts = unobserved || partialMixed
      ? `${held} held, ${unheld} flying, ${values.objects-held-unheld} unresolved` : `${unheld} unheld`;
    span.title = `${formatQuantity(start, " s")} to ${formatQuantity(end, " s")} · ${counts}`;
    span.addEventListener("click", () => jump(start));
    return span;
  });
  element("state-strip").replaceChildren(...blocks);
  element("conflict-legend").hidden = !values.unknown;
  element("unobserved-legend").hidden = !values.unobserved;
  element("conflict-detail").hidden = !values.unknown;
  const conflicts = summary.segments.filter(({ conflict }) => conflict).map(({ start, end, unheld }) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${formatQuantity(start, " s")} to ${formatQuantity(end, " s")} · ${unheld} flights`;
    button.addEventListener("click", () => jump(start));
    item.append(button);
    return item;
  });
  element("conflicts").replaceChildren(...conflicts);
  const distribution = (summary.distribution ?? []).map((share, index) => {
    const item = document.createElement("li");
    item.textContent = `${index} unheld · ${formatQuantity(values.duration * share, " s")} · ${formatQuantity(100 * share, "%")}`;
    return item;
  });
  element("distribution").replaceChildren(...distribution);
}

export function referencePanel(onChange) {
  const field = element("reference-field");
  const expected = element("reference-value");
  const tolerance = element("reference-tolerance");
  const entries = new Map();
  for (const [key, [label, unit]] of Object.entries(METRICS)) {
    field.append(new Option(unit ? `${label} (${unit.trim()})` : label, key));
  }
  field.addEventListener("change", () => {
    expected.type = field.value === "siteswap" ? "text" : "number";
    tolerance.parentElement.hidden = field.value === "siteswap";
    expected.value = "";
  });
  element("reference-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const value = expected.type === "text" ? expected.value.trim() : expected.valueAsNumber;
    if (!value && value !== 0) return;
    entries.set(field.value, { field: field.value, value, tolerance: tolerance.valueAsNumber });
    onChange();
  });

  function render(values) {
    const items = compareExpected(values, [...entries.values()]).map(({ field: key, value, actual, difference, matches }) => {
      const item = document.createElement("li");
      const [label, unit] = METRICS[key];
      const display = (number) => typeof number === "number" ? formatQuantity(number, unit) : number;
      const result = actual === undefined ? "no measurement" : matches ? "within tolerance" : "outside tolerance";
      item.textContent = `${label} · expected ${display(value)} · ${actual === undefined ? "" : `video ${display(actual)} · `}${result}`;
      if (difference !== undefined) item.append(` (Δ ${display(difference)})`);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${label} comparison`);
      remove.addEventListener("click", () => { entries.delete(key); onChange(); });
      item.append(remove);
      return item;
    });
    element("references").replaceChildren(...items);
  }

  return {
    render,
    entries: () => [...entries.values()],
    load(reference) {
      entries.clear();
      for (const entry of reference) {
        if (!Object.hasOwn(METRICS, entry?.field)) continue;
        if (entry.field === "siteswap" ? typeof entry.value !== "string" : !Number.isFinite(entry.value)) continue;
        entries.set(entry.field, { field: entry.field, value: entry.value, tolerance: Number.isFinite(entry.tolerance) ? Math.max(0, entry.tolerance) : 0 });
      }
      onChange();
    },
  };
}
