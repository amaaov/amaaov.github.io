import { detectionSettings } from "./detection.mjs";
import { handGuide, sameVideoName } from "./hand-guide.mjs";
import { createOverlay } from "./overlay.mjs";

const element = (id) => document.getElementById(id);
const defaults = { mode: "vivid", sensitivity: 55, region: [0, 0, 1, 1], colors: [], minimumFlight: 0.27, apexLimit: 1 };

export function trackingControls({ video, changed: notify, report, time, frames, source }) {
  function changed() {
    overlay.draw();
    notify();
  }
  const regionInputs = [...element("region-fields").querySelectorAll("input")];
  const mode = element("mode");
  const sensitivity = element("sensitivity");
  const shape = element("shape");
  const minimum = element("minimum-flight");
  const apex = element("apex-limit");
  const levels = element("levels");
  const preview = element("preview-layer");
  let colors = [];
  let hands;

  function appearance() {
    return { mode: mode.value, shape: shape.value, levels: levels.valueAsNumber, colors: [...colors],
      region: overlay.region(), sensitivity: sensitivity.valueAsNumber };
  }

  function renderColors() {
    element("colours").replaceChildren(...colors.map((rgb, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      const swatch = document.createElement("span");
      const code = "#" + rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("");
      swatch.className = "swatch";
      swatch.style.background = code;
      button.type = "button";
      button.setAttribute("aria-label", `Remove colour ${code}`);
      button.append(swatch, code);
      button.addEventListener("click", () => { colors.splice(index, 1); renderColors(); changed(); });
      item.append(button);
      return item;
    }));
  }

  function addColor(color) {
    if (colors.length === 8) return report("Remove a colour before adding another.", true);
    if (!colors.some((entry) => entry.join() === color.join())) colors.push(color);
    renderColors();
    changed();
    report(`${colors.length} prop colour${colors.length === 1 ? "" : "s"} selected.`);
  }

  const overlay = createOverlay({
    preview, layer: element("layer"), appearance,
    canvas: element("overlay"), video, picture: element("picture"), regionInputs, colors: addColor, changed, report, time, frames,
  });
  element("crop").addEventListener("click", () => overlay.select("crop"));
  element("sample").addEventListener("click", () => overlay.select("sample"));
  element("reset-crop").addEventListener("click", () => overlay.setRegion(defaults.region));
  element("add-color").addEventListener("click", () => {
    addColor(element("custom-color").value.slice(1).match(/../g).map((channel) => parseInt(channel, 16)));
  });
  element("clear-colors").addEventListener("click", () => { colors = []; renderColors(); changed(); });
  element("effects").addEventListener("change", (event) => overlay.effects(event.target.value));
  preview.addEventListener("change", overlay.draw);
  levels.addEventListener("input", () => {
    element("levels-value").value = levels.value + "%";
    changed();
  });
  mode.addEventListener("change", changed);
  shape.addEventListener("change", () => { describeHands(); changed(); });
  sensitivity.addEventListener("input", () => {
    element("sensitivity-value").value = sensitivity.value;
    changed();
  });
  minimum.addEventListener("input", changed);
  apex.addEventListener("input", () => {
    overlay.apex(apex.validity.valid && apex.value ? apex.valueAsNumber / 100 : 1);
    changed();
  });

  function applyHands(data) {
    const guide = handGuide(data);
    hands = guide;
    overlay.hands(guide);
    describeHands();
    changed();
    return Boolean(guide);
  }

  function describeHands() {
    const note = element("hand-status");
    note.hidden = !hands;
    element("clear-hands").hidden = !hands;
    if (!hands) return;
    const hint = shape.value === "end" ? "Arcs above the hands do not confirm handle contact." :
      shape.value === "ring" ? "Check rim contact on each candidate." :
        "Flights must depart from and return near a hand.";
    note.textContent = `Hands from ${hands.start.toFixed(1)} to ${hands.end.toFixed(1)} s. ${hint}`;
  }

  element("clear-hands").addEventListener("click", () => applyHands());
  element("hand-file").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    const initialSource = source();
    event.target.value = "";
    if (!file || !initialSource) return;
    try {
      if (file.size > 1_000_000) throw new Error();
      const data = JSON.parse(await file.text());
      if (source() !== initialSource) return;
      if (!sameVideoName(data.source, initialSource) || !handGuide(data)) throw new Error();
      applyHands(data);
    } catch {
      if (source() === initialSource) report("Choose a hand positions file for this video.", true);
    }
  });

  function apply(settings = defaults) {
    const proposed = settings && typeof settings === "object" ? settings : defaults;
    mode.value = ["vivid", "pale", "motion"].includes(proposed.mode) ? proposed.mode : defaults.mode;
    shape.value = ["compact", "ring", "end"].includes(proposed.shape) ? proposed.shape : "any";
    describeHands();
    preview.checked = false;
    levels.value = Number.isFinite(proposed.levels) ? proposed.levels : 100;
    element("levels-value").value = levels.value + "%";
    sensitivity.value = Number.isFinite(proposed.sensitivity) ? proposed.sensitivity : defaults.sensitivity;
    element("sensitivity-value").value = sensitivity.value;
    minimum.value = proposed.minimumFlight >= 0.27 && proposed.minimumFlight <= 1.4 ? proposed.minimumFlight : defaults.minimumFlight;
    apex.value = proposed.apexLimit >= 0.01 && proposed.apexLimit <= 1 ? proposed.apexLimit * 100 : 100;
    overlay.apex(apex.valueAsNumber / 100);
    const area = proposed.region;
    overlay.setRegion(Array.isArray(area) && area.length === 4 &&
      area.every((point) => Number.isFinite(point) && point >= 0 && point <= 1) &&
      area[2] - area[0] >= 0.04 && area[3] - area[1] >= 0.04 ? area : defaults.region);
    colors = Array.isArray(proposed.colors) ? proposed.colors.slice(0, 8).filter((color) =>
      Array.isArray(color) && color.length === 3 && color.every((channel) => Number.isInteger(channel) && channel >= 0 && channel <= 255)) : [];
    renderColors();
    changed();
  }

  return {
    apply, applyHands, overlay,
    settings() {
      if (!minimum.value || !apex.value || !minimum.validity.valid || !apex.validity.valid ||
        regionInputs.some((input) => input.hasAttribute("aria-invalid") || !input.value || !input.validity.valid)) return undefined;
      return detectionSettings({
        ...appearance(),
        minimumFlight: minimum.valueAsNumber, apexLimit: apex.valueAsNumber / 100, hands,
      });
    },
  };
}
