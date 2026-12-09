import { articlePath, parseHtml, readArticle } from "./source.js";
import { impose, InsufficientMaterial, OversizedBlock, paginate } from "./pagination.js";
import { prepareContent } from "./media.js";
import { loadArticleFonts, sampleArticle } from "./article-document.js";
import { mazePageCounts } from "./maze.js";
import { mazePages } from "./maze-pages.js";

const type = document.querySelector("#zine-type");
const articleControls = document.querySelector("#article-controls");
const select = document.querySelector("#article");
const form = document.querySelector("#article-form");
const input = document.querySelector("#article-link");
const mazeForm = document.querySelector("#maze-form");
const mazeCount = document.querySelector("#maze-count");
const print = document.querySelector("#print");
const status = document.querySelector("#status");
const instructions = document.querySelector("#instructions");
const flipEdge = document.querySelector("#flip-edge");
const flipInstruction = document.querySelector("#flip-instruction");
const flipChoice = document.querySelector("#flip-choice");
const flipHelp = document.querySelector("#flip-help");
const preview = document.querySelector("#preview");
const measuring = document.querySelector("#measuring");
let articleValue;
let selectedPath = "";
let pending;
let articleFontStyles;

function showStatus(message, error = false) {
  status.textContent = message;
  status.toggleAttribute("data-error", error);
}

async function fetchHtml(path, signal) {
  const response = await fetch(path, { signal, redirect: "error" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

async function populateCatalogue() {
  try {
    const catalogue = parseHtml(await fetchHtml("pages.html"));
    const seen = new Set();
    for (const link of catalogue.querySelectorAll("main li a[href]")) {
      const path = articlePath(link.getAttribute("href"));
      if (!path || seen.has(path)) continue;
      const option = new Option(link.textContent.trim(), path);
      if (link.lang) option.lang = link.lang;
      select.add(option);
      seen.add(path);
    }
    select.disabled = false;
    select.value = seen.has(selectedPath) ? selectedPath : "";
  } catch {
    select.options[0].textContent = "Article index unavailable";
  }
}

function resetPreview() {
  print.disabled = true;
  instructions.hidden = true;
  preview.replaceChildren();
  articleFontStyles?.remove();
}

async function loadArticle(value) {
  articleValue = value;
  pending?.abort();
  const request = new AbortController();
  pending = request;
  resetPreview();
  const path = articlePath(value);
  selectedPath = path ?? "";
  select.value = [...select.options].some(option => option.value === path) ? path : "";
  const address = new URL(location.href);
  if (path) address.searchParams.set("article", path);
  else address.searchParams.delete("article");
  history.replaceState(null, "", address);
  document.title = "Article zines · amaaåv";
  if (!path) {
    showStatus("Enter a link to an article on this site.", true);
    return;
  }
  showStatus("Preparing the sheets…");
  try {
    const article = await sampleArticle(await fetchHtml(path, request.signal), path, request.signal, readArticle);
    request.signal.throwIfAborted();
    if (!article.title || !article.content.some(node => !node.matches("h2, h3, h4, h5, h6, hr"))) {
      showStatus("This page has no article text to print.", true);
      return;
    }
    if (article.fontRules) {
      articleFontStyles = document.createElement("style");
      articleFontStyles.textContent = article.fontRules;
      document.head.append(articleFontStyles);
    }
    const [missing] = await Promise.all([prepareContent(article, request.signal), loadArticleFonts(article)]);
    request.signal.throwIfAborted();
    const pages = paginate(article, measuring);
    preview.append(impose(pages, article.dir === "rtl"));
    document.title = article.title;
    const sheets = pages.length / 4;
    showStatus(`${sheets} A4 ${sheets === 1 ? "sheet" : "sheets"} · ${pages.length} A5 pages` +
      (missing ? ` · ${missing} ${missing === 1 ? "image unavailable" : "images unavailable"}` : ""));
    instructions.hidden = false;
    print.disabled = false;
  } catch (error) {
    if (request.signal.aborted) return;
    if (error instanceof OversizedBlock) showStatus("One block is too tall or wide for A5. Try a different article.", true);
    else if (error instanceof InsufficientMaterial) showStatus("This article is too short to fill a folded sheet with whole blocks.", true);
    else showStatus(`Could not open the article${/^HTTP \d+$/.test(error.message) ? ` (${error.message})` : ""}. Check the link and try again.`, true);
  }
}

function showLabyrinths() {
  resetPreview();
  const count = Number(mazeCount.value);
  try {
    preview.append(impose(mazePages(count), false, { numberFirst: true }));
    showStatus(`${count / 4} A4 ${count === 4 ? "sheet" : "sheets"} · ${count} A5 labyrinths`);
    instructions.hidden = false;
    print.disabled = false;
  } catch {
    showStatus("Could not make the labyrinths. Try generating them again.", true);
  }
}

new ResizeObserver(([entry]) => {
  preview.style.setProperty("--preview-scale", Math.min(1, entry.contentRect.width / (297 * 96 / 25.4)));
}).observe(preview);

select.addEventListener("change", () => {
  if (!select.value) return;
  input.value = select.value;
  loadArticle(select.value);
});
form.addEventListener("submit", event => {
  event.preventDefault();
  loadArticle(input.value);
});
function updateFlipEdge() {
  const edge = type.value === "labyrinths" ? "long" : flipEdge.value;
  preview.dataset.flipEdge = edge;
  flipInstruction.textContent = `Flip on ${edge} edge`;
}
flipEdge.addEventListener("change", updateFlipEdge);
print.addEventListener("click", () => window.print());

function updateType() {
  const labyrinths = type.value === "labyrinths";
  articleControls.hidden = flipChoice.hidden = flipHelp.hidden = labyrinths;
  mazeForm.hidden = !labyrinths;
  updateFlipEdge();
  if (labyrinths) {
    pending?.abort();
    document.title = "Labyrinth zines · amaaåv";
    showLabyrinths();
  } else if (articleValue !== undefined) {
    loadArticle(articleValue);
  } else {
    resetPreview();
    document.title = "Make a zine · amaaåv";
    showStatus("Choose an article to preview its sheets.");
  }
}

type.addEventListener("change", updateType);
for (const count of mazePageCounts) mazeCount.add(new Option(String(count), count));
mazeCount.addEventListener("change", showLabyrinths);
mazeForm.addEventListener("submit", event => {
  event.preventDefault();
  showLabyrinths();
});
const requested = new URL(location.href).searchParams.get("article");
if (requested) {
  input.value = requested;
  articleValue = requested;
}
updateType();
populateCatalogue();
