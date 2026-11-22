import { createAnimationScheduler } from "./animation_lifecycle.js";
import { drawTossCourt } from "./draw.js";
import { initializeFormalLawWorkbench } from "./formal_law_ui.js";
import { renderLatexElements } from "./formula.js";
import { AIRBORNE_SIGN } from "./holding.js";
import { initializeRubyFormulas } from "./ruby_formulas.js";
import { applyIdentifiedRangeValues, readStoredSettings, rememberInteractiveSettings, SETTINGS_STORAGE_KEY } from "./settings_store.js";
import { fitDisplayCanvas } from "./simulator_layout.js";
import { beatSecondsFromBeatsPerMinute } from "./schedule.js";
import { trajectoryPositions } from "./toss.js";

const HANDS = [
  { x: 0.32, y: 0.84 },
  { x: 0.68, y: 0.84 },
];

const STILL_OBJECT = [{ x: 0.68, y: 0.82, held: true, hand: 1 }];

const ATLAS = [
  { canvasId: "atlas-00", kind: "empty" },
  { canvasId: "atlas-01", source: "02", dwellRatio: 0.7 },
  { canvasId: "atlas-10", source: "55500", dwellRatio: 0.75, lockState: AIRBORNE_SIGN },
  { canvasId: "atlas-11", source: "3", dwellRatio: 0.7 },
  { canvasId: "layer-object", kind: "still", layer: "object" },
  { canvasId: "layer-body", source: "02", dwellRatio: 0.7, layer: "body" },
  { canvasId: "layer-world", source: "55500", dwellRatio: 0.75, lockState: AIRBORNE_SIGN, layer: "world" },
];

function fitCanvas(canvas, pixelRatio) {
  const bounds = canvas.getBoundingClientRect();
  return fitDisplayCanvas(canvas, pixelRatio, bounds.width, bounds.height);
}

function findTimeInState(source, dwellRatio, lockState) {
  for (let timeBeat = 8; timeBeat <= 28; timeBeat += 0.05) {
    const pictured = trajectoryPositions({
      source,
      dwellRatio,
      holdTwos: true,
      timeBeat,
      hands: HANDS,
    });
    if (pictured.state === lockState) {
      return timeBeat;
    }
  }
  return 12;
}

const lockedTimes = new Map();

function atlasTimeBeat(card, elapsed, beatSeconds) {
  if (card.lockState) {
    const key = `${card.source}:${card.dwellRatio}:${card.lockState}`;
    if (!lockedTimes.has(key)) {
      lockedTimes.set(key, findTimeInState(card.source, card.dwellRatio, card.lockState));
    }
    const origin = lockedTimes.get(key);
    return origin + 0.12 * Math.sin(elapsed * 1.4);
  }
  return ((elapsed / beatSeconds) % 48 + 48) % 48;
}

function paintAtlasCard(card, elapsed, beatSeconds) {
  const canvas = document.getElementById(card.canvasId);
  if (!canvas) {
    return;
  }
  if (card.kind === "empty") {
    drawTossCourt(canvas, [], HANDS);
    return;
  }
  if (card.kind === "still") {
    drawTossCourt(canvas, STILL_OBJECT, HANDS, [], card.layer);
    return;
  }
  const pictured = trajectoryPositions({
    source: card.source,
    dwellRatio: card.dwellRatio,
    holdTwos: true,
    timeBeat: atlasTimeBeat(card, elapsed, beatSeconds),
    hands: HANDS,
  });
  drawTossCourt(canvas, pictured.positions, pictured.hands ?? HANDS, [], card.layer);
}

renderLatexElements(document);
initializeRubyFormulas(document);
initializeFormalLawWorkbench(document);

const workbench = document.getElementById("formal-law-lab");
const stored = readStoredSettings();
applyIdentifiedRangeValues(workbench, stored.ranges);
for (const input of workbench.querySelectorAll("input[type='range'][id]")) {
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
workbench.addEventListener("input", () => rememberInteractiveSettings({ workbench }));

const canvases = ATLAS.map((card) => document.getElementById(card.canvasId));
const visible = new Set();
const dirty = new Set(ATLAS.map((card) => card.canvasId));
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let elapsed = 0;
let beatSeconds = beatSecondsFromSettings(stored);

function beatSecondsFromSettings(settings) {
  const tempo = Number(settings.named?.tempo ?? 150);
  return beatSecondsFromBeatsPerMinute(Number.isFinite(tempo) ? Math.min(360, Math.max(60, tempo)) : 150);
}

const scheduler = createAnimationScheduler({
  onFrame({ deltaSeconds }) {
    elapsed += deltaSeconds;
    for (const card of ATLAS) {
      if (visible.has(card.canvasId) || dirty.has(card.canvasId)) {
        paintAtlasCard(card, elapsed, beatSeconds);
        dirty.delete(card.canvasId);
      }
    }
  },
});

function fitCanvases() {
  for (const canvas of canvases) {
    if (fitCanvas(canvas, window.devicePixelRatio || 1)) dirty.add(canvas.id);
  }
  scheduler.requestRender();
}

function updateVisibility(canvasId, isVisible) {
  const card = ATLAS.find((candidate) => candidate.canvasId === canvasId);
  if (isVisible) {
    visible.add(canvasId);
    dirty.add(canvasId);
  } else {
    visible.delete(canvasId);
  }
  if (!card.kind) scheduler.setActive(canvasId, isVisible);
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) updateVisibility(entry.target.id, entry.isIntersecting);
    scheduler.requestRender();
  }, { threshold: 0.05 });
  canvases.forEach((canvas) => observer.observe(canvas));
} else {
  canvases.forEach((canvas) => updateVisibility(canvas.id, true));
}

if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(fitCanvases);
  canvases.forEach((canvas) => observer.observe(canvas));
}
window.addEventListener("resize", fitCanvases);
window.addEventListener("storage", (event) => {
  if (event.key !== SETTINGS_STORAGE_KEY) return;
  beatSeconds = beatSecondsFromSettings(readStoredSettings());
  scheduler.requestRender();
});
document.addEventListener("visibilitychange", () => scheduler.setDocumentVisible(!document.hidden));
motionPreference.addEventListener("change", (event) => scheduler.setMotionAllowed(!event.matches));
scheduler.setMotionAllowed(!motionPreference.matches);
fitCanvases();
