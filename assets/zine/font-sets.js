import { cssFamily, defaultFonts, fontKey } from "./font-catalogue.js";

const fontCount = 10;
const recentKey = "zine:last-suggested-fonts";
const starterNames = [
  "Alegreya", "Atkinson Hyperlegible", "Caveat", "Cormorant Garamond", "EB Garamond", "Fira Sans",
  "IBM Plex Sans", "Inter", "Lato", "Lexend", "Literata", "Merriweather", "Montserrat", "Noto Sans",
  "Noto Sans Arabic", "Noto Sans Devanagari", "Noto Sans Hebrew", "Noto Sans JP", "Noto Serif", "Nunito",
  "Open Sans", "Oswald", "Pacifico", "Playfair Display", "Quicksand", "Roboto", "Roboto Mono",
  "Rubik", "Source Sans 3", "Ubuntu",
];

function randomOrder(fonts) {
  const shuffled = [...fonts];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function previousSuggestion() {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(recentKey)) ?? []);
  } catch {
    return new Set();
  }
}

function sameFonts(fonts, previous) {
  return fonts.length === previous.size && fonts.every(font => previous.has(fontKey(font.name)));
}

export function rememberSuggestion(fonts) {
  try {
    sessionStorage.setItem(recentKey, JSON.stringify(fonts.map(font => fontKey(font.name))));
  } catch {
    // The picker also works when browser storage is unavailable.
  }
}

export function starterSelection() {
  const earlier = previousSuggestion();
  const browser = randomOrder(defaultFonts).slice(0, 2);
  const web = randomOrder(starterNames).map(name => ({ name, source: "google", variant: "" }));
  const selection = [...browser, ...web.slice(0, fontCount - browser.length)];
  if (sameFonts(selection, earlier)) selection[fontCount - 1] = web[fontCount - browser.length];
  rememberSuggestion(selection);
  return selection;
}

async function deviceFontAvailable(font) {
  try {
    // Check only the named candidate being considered for this shuffle.
    const sources = ["", " Regular", " Roman", " Book"]
      .map(style => `local(${cssFamily(font.name + style)})`).join(", ");
    await new FontFace("Zine device font check", sources).load();
    return true;
  } catch {
    return false;
  }
}

export async function shuffleSelection(catalogue, selected) {
  const selection = [];
  const previous = new Set(selected.map(font => fontKey(font.name)));
  const names = new Set();
  const count = Math.max(fontCount, selected.length);
  for (const font of randomOrder(catalogue)) {
    const key = fontKey(font.name);
    if (names.has(key)) continue;
    if (font.source !== "google" && font.source !== "browser" && !await deviceFontAvailable(font)) continue;
    names.add(key);
    if (selection.length === count) {
      selection[count - 1] = font;
      break;
    }
    selection.push(font);
    if (selection.length === count && !sameFonts(selection, previous)) break;
  }
  return selection;
}
