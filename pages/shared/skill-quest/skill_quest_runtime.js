import {
  createQuestModel,
  normalizeStoredProgress,
  projectNodeStates,
  serializeProgress,
} from "./skill_quest_model.js";

const configElement = document.querySelector("[data-skill-quest-config]");
if (!configElement) throw new Error("Skill quest configuration is missing.");

const quest = JSON.parse(configElement.textContent);
const model = createQuestModel(quest);
const storageKey = `amaaov.skill-quest.${quest.id}.v${quest.version}`;
const emptyProgress = () => ({
  completed: new Set(),
  notes: {},
  sessions: [],
  viewport: { x: 0, y: 0, zoom: 1 },
  openNode: null,
});
let progress = emptyProgress();

try {
  progress = normalizeStoredProgress(quest, JSON.parse(localStorage.getItem(storageKey))) ?? progress;
} catch {
  progress = emptyProgress();
}

const map = document.querySelector("[data-skill-map]");
const canvas = document.querySelector("[data-skill-map-canvas]");
const list = document.querySelector("[data-skill-list]");
const detail = document.querySelector("[data-node-detail]");
const status = document.querySelector("[data-progress-status]");
const sessionList = document.querySelector("[data-session-list]");

function save() {
  localStorage.setItem(storageKey, serializeProgress(quest, progress));
}

function iconName(node) {
  if (/safety|fall|rise/.test(node.id)) return "safety";
  if (/stop|plough|lunge|descent/.test(node.id)) return "stop";
  if (/backward|transition/.test(node.id)) return "reverse";
  if (/city/.test(node.id)) return "city";
  if (/slalom/.test(node.id)) return "slalom";
  if (/park/.test(node.id)) return "park";
  if (/art-/.test(node.id)) return "artistic";
  if (/speed/.test(node.id)) return "speed";
  if (/wizard/.test(node.id)) return "wizard";
  if (node.branch === "City") return "city";
  if (node.branch === "Slalom") return "slalom";
  if (node.branch === "Park") return "park";
  if (node.branch === "Artistic") return "artistic";
  if (node.branch === "Speed") return "speed";
  if (node.branch === "Wizard") return "wizard";
  return /stride|march|distance|surface|obstacle/.test(node.id) ? "movement" : "balance";
}

function nodeButton(node, attribute) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "skill-node";
  button.dataset[attribute] = node.id;
  button.innerHTML = `
    <span class="skill-node__seal" aria-hidden="true">
      <svg viewBox="0 0 48 48"><use href="20261107112000_inline_skating_skill_quest/graphics/atlas-icons.svg#icon-${iconName(node)}"></use></svg>
    </span>
    <span class="skill-node__copy">
      <span class="skill-node__tier">${node.tier}${node.branch ? ` · ${node.branch}` : ""}</span>
      <strong>${node.title}</strong>
      <span>${node.summary}</span>
    </span>
    <span class="skill-node__state" aria-hidden="true"></span>`;
  button.addEventListener("click", () => openDetail(node.id));
  return button;
}

function buildTrees() {
  const tiers = [...new Set(quest.nodes.map((node) => node.tier))];
  for (const tier of tiers) {
    const group = document.createElement("section");
    group.className = "skill-tier";
    group.dataset.tier = tier;
    group.innerHTML = `<h3>${tier}</h3><div class="skill-tier__nodes"></div>`;
    const nodes = group.querySelector(".skill-tier__nodes");
    quest.nodes.filter((node) => node.tier === tier).forEach((node) => nodes.append(nodeButton(node, "skillNode")));
    canvas.append(group);
  }
  quest.nodes.forEach((node) => list.append(nodeButton(node, "skillListNode")));
}

function applyViewport() {
  const { x, y, zoom } = progress.viewport;
  map.dataset.zoom = String(zoom);
  canvas.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
}

function render() {
  const states = projectNodeStates(quest, progress.completed);
  for (const [id, state] of Object.entries(states)) {
    for (const element of document.querySelectorAll(
      `[data-skill-node="${id}"], [data-skill-list-node="${id}"]`,
    )) {
      element.dataset.nodeState = state;
      element.disabled = state === "locked";
      element.querySelector(".skill-node__state").textContent =
        state === "complete" ? "✓" : state === "locked" ? "◇" : "›";
    }
  }
  const required = quest.nodes.filter((node) => node.required !== false);
  const done = required.filter((node) => progress.completed.has(node.id)).length;
  status.textContent = quest.copy.progress.replace("{done}", done).replace("{total}", required.length);
  document.documentElement.style.setProperty("--quest-progress", `${(done / required.length) * 100}%`);
  for (const tier of new Set(quest.nodes.map((node) => node.tier))) {
    document.querySelector(`[data-tier="${tier}"]`)?.toggleAttribute("data-sealed", model.tierComplete(tier, progress.completed));
  }
  applyViewport();
  renderSessions();
}

function openDetail(id) {
  const node = model.node(id);
  if (!node) return;
  progress.openNode = id;
  detail.dataset.open = "true";
  detail.querySelector("[data-detail-tier]").textContent = `${node.tier}${node.branch ? ` · ${node.branch}` : ""}`;
  detail.querySelector("[data-detail-title]").textContent = node.title;
  detail.querySelector("[data-detail-summary]").textContent = node.summary;
  detail.querySelector("[data-detail-criterion]").textContent = node.criterion;
  detail.querySelector("[data-detail-cue]").textContent = node.cue;
  detail.querySelector("[data-detail-risk]").textContent = node.risk;
  detail.querySelector("[data-detail-note]").value = progress.notes[id] ?? "";
  const complete = progress.completed.has(id);
  const toggle = detail.querySelector("[data-toggle-complete]");
  toggle.textContent = complete ? quest.copy.undoComplete : quest.copy.markComplete;
  toggle.dataset.complete = String(complete);
  save();
}

function renderSessions() {
  sessionList.replaceChildren();
  for (const session of progress.sessions.slice().reverse()) {
    const item = document.createElement("li");
    item.textContent = `${session.date} · ${session.minutes} ${quest.copy.minutes}`;
    sessionList.append(item);
  }
}

buildTrees();
render();
if (progress.openNode) openDetail(progress.openNode);

detail.querySelector("[data-close-detail]").addEventListener("click", () => {
  detail.dataset.open = "false";
  progress.openNode = null;
  save();
});
detail.querySelector("[data-toggle-complete]").addEventListener("click", () => {
  const id = progress.openNode;
  if (!id) return;
  progress.completed.has(id) ? progress.completed.delete(id) : progress.completed.add(id);
  save();
  render();
  openDetail(id);
});
detail.querySelector("[data-detail-note]").addEventListener("input", (event) => {
  if (!progress.openNode) return;
  progress.notes[progress.openNode] = event.target.value;
  save();
});

document.querySelector("[data-session-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  progress.sessions.push({ date: data.get("date"), minutes: Number(data.get("minutes")) });
  event.currentTarget.reset();
  save();
  renderSessions();
});

document.querySelector("[data-zoom-in]").addEventListener("click", () => {
  progress.viewport.zoom = Math.min(1.8, progress.viewport.zoom + 0.1);
  save();
  applyViewport();
});
document.querySelector("[data-zoom-out]").addEventListener("click", () => {
  progress.viewport.zoom = Math.max(0.6, progress.viewport.zoom - 0.1);
  save();
  applyViewport();
});
document.querySelector("[data-reset-map]").addEventListener("click", () => {
  progress.viewport = { x: 0, y: 0, zoom: 1 };
  save();
  applyViewport();
});

map.addEventListener("keydown", (event) => {
  const movements = { ArrowLeft: [30, 0], ArrowRight: [-30, 0], ArrowUp: [0, 30], ArrowDown: [0, -30] };
  if (!movements[event.key]) return;
  event.preventDefault();
  progress.viewport.x += movements[event.key][0];
  progress.viewport.y += movements[event.key][1];
  save();
  applyViewport();
});

let drag;
map.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  map.setPointerCapture(event.pointerId);
});
map.addEventListener("pointermove", (event) => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  progress.viewport.x += event.clientX - drag.x;
  progress.viewport.y += event.clientY - drag.y;
  drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  applyViewport();
});
map.addEventListener("pointerup", (event) => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  drag = null;
  save();
});

document.querySelector("[data-certificate]").addEventListener("click", () => window.print());
