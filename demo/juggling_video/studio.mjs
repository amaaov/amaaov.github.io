import { readAnalysisReport } from "./analysis-report.mjs";
import { trackingControls } from "./tracking-controls.mjs";
import { modelControls } from "./model-controls.mjs";
import { flightEditor } from "./flight-editor.mjs";
import { flightEvidenceFrames, sameVideoName } from "./hand-guide.mjs";
import { studyParameters, summarizeFlights } from "./measurements.mjs";
import { referencePanel, renderResults } from "./results.mjs";
import { videoSession } from "./session.mjs";
import { MAX_WINDOW, observeVideo, SAMPLE_RATE } from "./video-source.mjs";

const find = (id) => document.getElementById(id);
const video = find("video");
const status = find("status");
const scrub = find("scrub");
const startInput = find("start");
const endInput = find("end");
const objectInput = find("objects");
let duration = 0, live = false, running = false, loaded = false;
let finished = false, changedSettings = false;
let analysedWindow;
let handGuided = false;
const completeList = find("complete-list");
let flights = [], frames, recordedEvidence, liveTrails;
let summary = { values: {}, segments: [] };
let timing = {};
let values = {};
let currentName = "";
let referenceSource;

function report(message, error = false) {
  status.textContent = message;
  status.dataset.error = String(error);
}

function getWindow() {
  const start = startInput.valueAsNumber;
  const end = endInput.valueAsNumber;
  return start >= 0 && end <= duration + 0.001 && end > start && end - start <= MAX_WINDOW + 0.001
    ? { start, end } : undefined;
}

function refresh() {
  const objects = objectInput.valueAsNumber;
  const window = getWindow();
  const extendsBeyond = analysedWindow && window &&
    (window.start < analysedWindow.start - 0.001 || window.end > analysedWindow.end + 0.001);
  const hasResult = window && !extendsBeyond && (finished || flights.length);
  const visible = hasResult ? flights.filter(({ release, catchTime }) => release < window.end && catchTime > window.start) : [];
  const observedOnly = !completeList.checked;
  summary = hasResult ? summarizeFlights(flights, window.start, window.end, objects, { observedOnly })
    : { values: {}, segments: [] };
  timing = hasResult ? studyParameters(visible.filter(({ release, catchTime }) => release >= window.start && catchTime <= window.end),
    Number.isFinite(objects) ? objects : undefined, observedOnly) : {};
  values = { ...timing, ...summary.values };
  renderResults(summary, values, visible, jump);
  if (hasResult && !observedOnly) find("result-status").append(" Assuming a complete flight list.");
  if (extendsBeyond) find("result-status").textContent = "The window extends beyond the analysed video. Analyse the larger window to measure it.";
  if (changedSettings && hasResult) find("result-status").append(" Tracking settings changed. Analyse the window again to use them.");
  references.render(values);
  model.render();
}

const references = referencePanel(refresh);
const model = modelControls({
  observed: () => values,
  expected: () => Object.fromEntries(references.entries().map(({ field, value }) => [field, value])),
  suggestion: () => timing.siteswap,
});
const tracking = trackingControls({
  video, report, time: () => session.time(), frames: () => liveTrails ?? frames,
  source: () => loaded && !live && !running && currentName,
  changed() { changedSettings = finished; refresh(); },
});
const { overlay } = tracking;
const editor = flightEditor({
  time: () => session.time(), jump, changed(entries) {
    completeList.checked = false;
    flights = entries;
    if (recordedEvidence) {
      frames = flightEvidenceFrames(recordedEvidence, entries.filter((flight) => flight.trackingId !== undefined), SAMPLE_RATE);
      overlay.draw();
    }
    refresh();
  },
  report(message, error) {
    const editStatus = find("edit-status");
    editStatus.textContent = message;
    editStatus.dataset.error = String(Boolean(error));
  },
});

function setTime(seconds) {
  scrub.value = seconds;
  find("play-time").textContent = `${seconds.toFixed(2)} s`;
  overlay.draw();
}

function syncControls() {
  completeList.disabled = running;
  find("tracking").disabled = !loaded || running;
  find("window").disabled = !loaded || live || running;
  find("playback").disabled = !loaded || live || running;
  find("analyse").disabled = !loaded || running;
  find("analyse").textContent = live ? "Start camera analysis" : "Analyse window";
  find("stop-analysis").hidden = !running;
  find("stop-camera").hidden = !live;
  find("progress").hidden = !running;
  find("reference-file").disabled = running;
  find("analysis-file").disabled = !loaded || live || running;
  find("hand-file-label").hidden = live;
  find("picture").hidden = !loaded;
  find("empty").hidden = loaded;
  editor.enabled(loaded && !live && !running, duration);
}

function setWindow(start, end) {
  startInput.value = Math.round(start * 1000) / 1000;
  endInput.value = Math.floor(end * 1000) / 1000;
}

const session = videoSession(video, {
  loading(name) {
    loaded = live = running = finished = changedSettings = false;
    duration = 0;
    currentName = name;
    analysedWindow = undefined;
    handGuided = false;
    setWindow(0, 0);
    frames = recordedEvidence = liveTrails = undefined;
    objectInput.value = "";
    model.reset();
    tracking.apply();
    tracking.applyHands();
    applyReferences();
    find("source-name").textContent = name;
    changedSettings = false;
    editor.setFlights([]);
    syncControls();
    report(name === "Webcam" ? "Waiting for camera permission…" : "Opening video…");
  },
  ready(source) {
    loaded = true;
    live = Boolean(source.live);
    duration = source.duration ?? 0;
    startInput.max = endInput.max = scrub.max = duration;
    if (!live && !finished) setWindow(0, Math.min(duration, MAX_WINDOW));
    syncControls();
    overlay.resize();
    find("play").textContent = video.paused ? "Play" : "Pause";
    setTime(0);
    report(live ? "Camera ready. Start analysis when the props are in view." :
      finished ? "Camera run ready for review." : "Video ready. Set the window and start analysis.");
    refresh();
  },
  running(camera) {
    running = true;
    overlay.select();
    frames = undefined;
    syncControls();
    find("progress").value = 0;
    report(camera ? "Tracking the camera. Stop analysis to review flight trails." : "Tracking movement. Review the fitted arcs when the scan finishes.");
  },
  frame(time, progress, trails) {
    liveTrails = trails;
    find("progress").value = Math.max(0, Math.min(1, progress));
    setTime(time);
  },
  results(entries, window, camera, evidence, guided, filtered) {
    liveTrails = undefined;
    handGuided = guided;
    recordedEvidence = evidence;
    if (camera) duration = window.end;
    setWindow(window.start, window.end);
    finished = window.end > window.start;
    analysedWindow = finished ? window : undefined;
    changedSettings = false;
    editor.setFlights(entries);
    const message = entries.length ? `Found ${entries.length} candidate flights. Review them below.` :
      "No complete flight paths found. Adjust the tracking area or prop colours, or mark flights manually.";
    report(filtered ? `${message} Minimum flight excluded ${filtered} shorter arcs from the scan.` : message);
  },
  noRecording() {
    live = false;
    loaded = false;
    report("Camera analysis finished. This browser could not keep a replay. Measurements can still be exported.");
  },
  idle() {
    running = false;
    liveTrails = undefined;
    if (!frames && recordedEvidence) frames = flightEvidenceFrames(recordedEvidence,
      flights.filter((flight) => flight.trackingId !== undefined), SAMPLE_RATE);
    syncControls();
    overlay.draw();
  },
  error(message, keep = false) {
    if (!keep) loaded = live = false;
    syncControls();
    report(message, true);
  },
  closed() {
    loaded = live = running = false;
    frames = recordedEvidence = undefined;
    find("source-name").textContent = "No source";
    syncControls();
    report("Camera closed. Choose a source to begin.");
  },
});

function jump(time) {
  if (!loaded || live || running) return;
  video.pause();
  video.currentTime = Math.max(0, Math.min(time, duration));
  setTime(video.currentTime);
}

find("file").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (file) void session.open(file);
  event.target.value = "";
});
find("camera").addEventListener("click", () => void session.open());
find("stop-camera").addEventListener("click", session.close);
find("stop-analysis").addEventListener("click", session.stop);
find("analyse").addEventListener("click", () => {
  const window = getWindow();
  if (!live && !window) return report(`Set an end after the start and select up to ${MAX_WINDOW} seconds.`, true);
  const settings = tracking.settings();
  if (!settings) return report("Check the tracking area and flight settings.", true);
  if (settings.hands && window &&
    (window.start < settings.hands.start - 0.35 || window.end > settings.hands.end + 0.35)) {
    return report("Select a window covered by the loaded hand positions.", true);
  }
  void session.analyse(window, settings);
});

completeList.addEventListener("change", refresh);
for (const input of [startInput, endInput, objectInput]) input.addEventListener("input", () => {
  completeList.checked = false;
  refresh();
});
find("mark-start").addEventListener("click", () => { completeList.checked = false; startInput.value = video.currentTime.toFixed(3); refresh(); });
find("mark-end").addEventListener("click", () => { completeList.checked = false; endInput.value = Math.min(duration, Number(video.currentTime.toFixed(3))); refresh(); });
scrub.addEventListener("input", () => jump(scrub.valueAsNumber));
find("back").addEventListener("click", () => jump(video.currentTime - 1 / SAMPLE_RATE));
find("forward").addEventListener("click", () => jump(video.currentTime + 1 / SAMPLE_RATE));
find("play").addEventListener("click", () => {
  if (!video.paused) return video.pause();
  video.play().catch((error) => report(error.message, true));
});
const stopWatching = observeVideo(video, () => { if (!running && loaded) setTime(video.currentTime); });
video.addEventListener("timeupdate", () => { if (!running && !live && loaded) setTime(video.currentTime); });
for (const event of ["pause", "play", "ended"]) video.addEventListener(event, () => {
  find("play").textContent = video.paused ? "Play" : "Pause";
});
window.addEventListener("pagehide", (event) => { if (!event.persisted) stopWatching(); session.close(); });

function applyReferences() {
  if (!referenceSource) {
    references.load([]);
    return;
  }
  const entry = referenceSource.find((item) => sameVideoName(item.file, currentName));
  const note = find("reference-status");
  references.load(entry?.values ?? []);
  if (entry) {
    const objects = entry.values.find(({ field }) => field === "objects")?.value;
    if (Number.isInteger(objects) && objects > 0 && objects <= 100) objectInput.value = objects;
    if (entry.settings) tracking.apply(entry.settings);
    if (entry.hands) tracking.applyHands(entry.hands);
  }
  model.reference(entry);
  note.textContent = entry ? `Loaded known values for ${currentName}.` : "References loaded. Open a video with a matching file name.";
  refresh();
}

find("reference-file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  try {
    if (file.size > 1_000_000) throw new Error();
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.references) || data.references.some((entry) => typeof entry?.file !== "string" ||
      !Array.isArray(entry.values) || entry.values.some((value) => !value || typeof value.field !== "string"))) throw new Error();
    referenceSource = data.references;
    applyReferences();
  } catch {
    find("reference-status").textContent = "Choose a reference file with measurements grouped by video file name.";
  }
});

find("analysis-file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  const source = currentName;
  event.target.value = "";
  if (!file) return;
  try {
    if (file.size > 10_000_000) throw new Error("The analysis report is too large.");
    const payload = JSON.parse(await file.text());
    if (running || live || !loaded || source !== currentName) return;
    const imported = readAnalysisReport(payload, source, duration);
    finished = true;
    handGuided = imported.handGuided;
    changedSettings = false;
    analysedWindow = imported.window;
    recordedEvidence = imported.evidence;
    if (imported.objects !== undefined) objectInput.value = imported.objects;
    setWindow(analysedWindow.start, analysedWindow.end);
    editor.setFlights(imported.flights);
    jump(analysedWindow.start);
    const count = imported.flights.length;
    report(`Loaded ${count} ${count === 1 ? "flight" : "flights"} from the analysis report.`);
  } catch (error) {
    if (source === currentName) report(error instanceof SyntaxError ? "Choose an analysis report in JSON format." : error.message, true);
  }
});

find("export").addEventListener("click", () => {
  const report = {
    version: 1, source: currentName, handGuided, observedOnly: !completeList.checked, evidence: [...(frames ?? [])], window: getWindow(), values, bounds: summary.bounds, flights, holding: summary.segments,
    references: [{ file: currentName, holdTwos: model.holdTwos(), values: references.entries() }],
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "juggling-measurements.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
