import { articlePath, parseHtml, readArticle } from "./source.js";
import { defaultPaperThicknessMm, impose, InsufficientMaterial, OversizedBlock, paginate } from "./pagination.js";
import { prepareContent } from "./media.js";
import { loadArticleFonts, sampleArticle } from "./article-document.js";
import { mazePageCounts } from "./maze.js";
import { mazePages } from "./maze-pages.js";
import { emojiMazeLayout, mazeEmojis } from "./emoji-maze.js";
import { glyphMazeLayout } from "./glyph-maze.js";
import { letterPages } from "./letter-pages.js";
import { fontPicker } from "./font-picker.js";
import { FontLoadError, prepareWebFonts } from "./web-fonts.js";
import { addCharacterSets, sampleCharacters, visibleCharacters } from "./character-sets.js";

const type = document.querySelector("#zine-type");
const articleControls = document.querySelector("#article-controls");
const select = document.querySelector("#article");
const form = document.querySelector("#article-form");
const input = document.querySelector("#article-link");
const mazeForm = document.querySelector("#maze-form");
const mazeCount = document.querySelector("#maze-count");
const generateMaze = mazeForm.querySelector('button[type="submit"]');
const mazeLetterSettings = document.querySelector("#maze-letter-settings");
const mazeEmojiSettings = document.querySelector("#maze-emoji-settings");
const letterForm = document.querySelector("#letter-form");
const fontControls = document.querySelector("#font-picker");
const generateLetters = document.querySelector("#generate-letters");
const letterSizeHelp = document.querySelector("#letter-size-help");
const letterSize = document.querySelector("#letter-size");
const traceSize = document.querySelector("#trace-size");
const print = document.querySelector("#print");
const status = document.querySelector("#status");
const instructions = document.querySelector("#instructions");
const mazeInstructions = document.querySelector("#maze-instructions");
const flipEdge = document.querySelector("#flip-edge");
const flipInstruction = document.querySelector("#flip-instruction");
const flipChoice = document.querySelector("#flip-choice");
const flipHelp = document.querySelector("#flip-help");
const preview = document.querySelector("#preview");
const measuring = document.querySelector("#measuring");
const paperThickness = document.querySelector("#paper-thickness");
let articleValue;
let selectedPath = "";
let pending;
let letterRequest;
let articleFontStyles;
let refreshCharacterSets;
const fonts = fontPicker(fontControls, dirtyLetterPreview);

function showStatus(message, error = false) {
  status.textContent = message;
  status.toggleAttribute("data-error", error);
}

function paperThicknessMm() {
  const value = Number(paperThickness.value);
  return Number.isFinite(value) && value >= 0 ? value : defaultPaperThicknessMm;
}

function bookletOptions(extra = {}) {
  return { paperThicknessMm: paperThicknessMm(), ...extra };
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
    preview.append(impose(pages, article.dir === "rtl", bookletOptions()));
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
  const intersections = type.value === "intersecting-letter-labyrinths";
  const emojis = type.value === "emoji-labyrinths";
  const puzzles = type.selectedOptions[0].textContent.toLowerCase();
  try {
    let glyphLayout;
    if (intersections || emojis) {
      if (!mazeForm.reportValidity()) throw new RangeError("Check the selection and count, then generate a new preview.");
      const fields = new FormData(mazeForm);
      const isShape = emojis ? /^(?:\p{RGI_Emoji}|\p{Extended_Pictographic}\uFE0F?)$/v : /^\p{L}/u;
      const pool = visibleCharacters(fields.get("characters")).filter(character => isShape.test(character));
      const minimum = emojis ? 1 : 2;
      const slots = emojis ? count : count * 2;
      if (pool.length < minimum) {
        throw new RangeError(emojis ? "Enter at least one emoji." : "Enter at least two different letters.");
      }
      const different = Number(fields.get("different")) || Math.min(pool.length, slots);
      if (different > slots) throw new RangeError(`Choose at most ${slots} different ${emojis ? "emojis" : "letters"} for ${count} pages.`);
      const shapes = sampleCharacters(pool, different);
      glyphLayout = emojis ? emojiMazeLayout(shapes) : glyphMazeLayout(shapes);
    }
    preview.append(impose(mazePages(count, measuring, { intersections, glyphLayout }), false, bookletOptions({ numberPages: false })));
    showStatus(`${count / 4} A4 ${count === 4 ? "sheet" : "sheets"} · ${count} A5 ${puzzles}`);
    instructions.hidden = false;
    print.disabled = false;
  } catch (error) {
    showStatus(error instanceof RangeError ? error.message : (intersections || emojis)
      ? "Could not make a connected labyrinth. Try generating again or choosing different characters."
      : "Could not make the labyrinths. Try generating them again.", true);
  }
}

async function showLetterPages() {
  letterRequest?.abort();
  const request = new AbortController();
  letterRequest = request;
  resetPreview();
  if (!letterForm.checkValidity()) {
    showStatus("Check the letter settings and generate a new preview.", true);
    return;
  }
  const fields = new FormData(letterForm);
  const count = Number(fields.get("pages"));
  const mixed = type.value === "letter-labyrinths";
  const selection = {
    characters: visibleCharacters(fields.get("characters")),
    size: Number(fields.get("size")), traceSize: Number(fields.get("traceSize")),
    pages: count, repeat: Number(fields.get("repeat")),
  };
  try {
    if (!selection.characters.length) throw new RangeError("Enter at least one visible character.");
    if (fields.get("randomCharacters")) {
      selection.characters = sampleCharacters(selection.characters, Number(fields.get("randomCharacters")));
    }
    if (fonts.hasDraft()) {
      showStatus("Preparing fonts…");
      await fonts.commit(request.signal, false);
      request.signal.throwIfAborted();
    }
    selection.fonts = fonts.selection();
    if (selection.fonts.some(font => font.source === "google")) {
      showStatus("Loading fonts…");
      selection.fonts = await prepareWebFonts(selection.fonts, selection.characters.join(" "), request.signal);
      request.signal.throwIfAborted();
    }
    const pages = mixed ? mazePages(count, measuring, { selection }) : letterPages(selection);
    preview.append(impose(pages, false, bookletOptions({ numberFirst: true, numberPages: !mixed })));
    showStatus(`${count / 4} A4 ${count === 4 ? "sheet" : "sheets"} · ${count} A5 ${mixed ? "letter labyrinths" : "pages"}`);
    instructions.hidden = false;
    print.disabled = false;
  } catch (error) {
    if (request.signal.aborted) return;
    showStatus(error instanceof RangeError || error instanceof FontLoadError ? error.message :
      "Could not make the letter pages. Try generating them again.", true);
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
  const edge = type.value.endsWith("labyrinths") ? "long" : flipEdge.value;
  preview.dataset.flipEdge = edge;
  flipInstruction.textContent = `Flip on ${edge} edge`;
}
flipEdge.addEventListener("change", updateFlipEdge);
paperThickness.addEventListener("change", () => {
  if (!paperThickness.reportValidity() || instructions.hidden) return;
  updateType();
});
print.addEventListener("click", () => window.print());

function updateType() {
  letterRequest?.abort();
  const intersections = type.value === "intersecting-letter-labyrinths";
  const emojis = type.value === "emoji-labyrinths";
  const mixed = type.value === "letter-labyrinths";
  const labyrinths = type.value.endsWith("labyrinths") && !mixed;
  const letters = type.value === "letters" || mixed;
  articleControls.hidden = labyrinths || letters;
  flipChoice.hidden = flipHelp.hidden = labyrinths || mixed;
  mazeForm.hidden = !labyrinths;
  mazeLetterSettings.hidden = mazeLetterSettings.disabled = !intersections;
  mazeEmojiSettings.hidden = mazeEmojiSettings.disabled = !emojis;
  mazeInstructions.hidden = !labyrinths && !mixed;
  letterForm.hidden = !letters;
  document.querySelector("#letter-size-setting").hidden = letterSize.disabled = mixed;
  document.querySelector("#trace-size-setting").hidden = traceSize.disabled = !mixed;
  letterSizeHelp.hidden = !mixed;
  generateLetters.textContent = mixed ? "Generate letter labyrinths" : "Generate letter pages";
  updateFlipEdge();
  if (labyrinths || letters) pending?.abort();
  if (labyrinths) {
    const name = type.selectedOptions[0].textContent;
    generateMaze.textContent = `Generate ${name.toLowerCase()}`;
    document.title = `${name} · amaaåv`;
    showLabyrinths();
  } else if (letters) {
    document.title = mixed ? "Letter labyrinth zines · amaaåv" : "Letter tracing zines · amaaåv";
    refreshCharacterSets ??= addCharacterSets(document.querySelector("#letter-characters"), document.querySelector("#character-sets"));
    refreshCharacterSets();
    fonts.initialize();
    if (fonts.selection().some(font => font.source === "google")) {
      resetPreview();
      showStatus("Generate pages to preview your font selection.");
    } else {
      showLetterPages();
    }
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
document.querySelector("#shuffle-emojis").addEventListener("click", () => {
  const selection = document.querySelector("#maze-emojis");
  const current = new Set(visibleCharacters(selection.value));
  const count = Math.max(8, Number(mazeCount.value));
  const fresh = mazeEmojis.filter(emoji => !current.has(emoji));
  selection.value = sampleCharacters(fresh.length >= count ? fresh : mazeEmojis, count).join(" ");
  dirtyPreview();
});
mazeForm.addEventListener("input", event => {
  if (event.target !== mazeCount) dirtyPreview();
});
mazeForm.addEventListener("submit", event => {
  event.preventDefault();
  showLabyrinths();
});
function dirtyPreview() {
  print.disabled = true;
  showStatus("Generate a new preview to apply your changes.");
}
function dirtyLetterPreview() {
  if (letterForm.hidden) return;
  letterRequest?.abort();
  dirtyPreview();
}
letterForm.addEventListener("input", event => {
  if (!fontControls.contains(event.target)) dirtyLetterPreview();
});
letterForm.addEventListener("submit", event => {
  event.preventDefault();
  showLetterPages();
});
const requested = new URL(location.href).searchParams.get("article");
if (requested) {
  input.value = requested;
  articleValue = requested;
}
updateType();
populateCatalogue();
