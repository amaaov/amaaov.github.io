const stylesheets = "https://fonts.googleapis.com/css2";
const registered = new Map();
let familyNumber = 0;

export class FontLoadError extends Error {
  constructor(name) {
    super(`Could not load ${name}. Try again or remove that font.`);
  }
}

function unregister(name) {
  for (const face of registered.get(name)?.faces ?? []) document.fonts.delete(face);
  registered.delete(name);
}

async function register(font, signal) {
  const cached = registered.get(font.name);
  if (cached && cached.faces.every(face => face.status !== "error")) return cached;
  unregister(font.name);

  const address = new URL(stylesheets);
  address.searchParams.set("family", font.name + font.variant);
  const response = await fetch(address, { signal, redirect: "error", referrerPolicy: "no-referrer", credentials: "omit" });
  if (!response.ok) throw new Error("Font stylesheet unavailable");
  const rules = new CSSStyleSheet();
  rules.replaceSync(await response.text());
  signal.throwIfAborted();

  const family = `Zine web font ${++familyNumber}`;
  const faces = [];
  for (const rule of rules.cssRules) {
    if (rule.type !== CSSRule.FONT_FACE_RULE) continue;
    const source = /url\(\s*["']?(https:\/\/fonts\.gstatic\.com\/[^"'\s)]+)["']?\s*\)/
      .exec(rule.style.getPropertyValue("src"));
    if (!source) continue;
    const unicodeRange = rule.style.getPropertyValue("unicode-range");
    faces.push(new FontFace(family, `url("${source[1]}")`, unicodeRange ? { unicodeRange } : {}));
  }
  if (!faces.length) throw new Error("No usable font faces");
  for (const face of faces) document.fonts.add(face);
  const entry = { family, faces };
  registered.set(font.name, entry);
  return entry;
}

function waitForLoad(font, characters, signal) {
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.throwIfAborted();
    signal.addEventListener("abort", abort, { once: true });
    document.fonts.load(`16px "${font}"`, characters.normalize("NFC")).then(resolve, reject)
      .finally(() => signal.removeEventListener("abort", abort));
  });
}

export function prepareWebFonts(fonts, characters, signal) {
  const used = new Set(fonts.filter(font => font.source === "google").map(font => font.name));
  for (const name of registered.keys()) {
    if (!used.has(name)) unregister(name);
  }
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(15000)]);
  return Promise.all(fonts.map(async font => {
    if (font.source !== "google") return font;
    try {
      const { family } = await register(font, deadline);
      await waitForLoad(family, characters, deadline);
      return { ...font, family };
    } catch {
      signal.throwIfAborted();
      throw new FontLoadError(font.name);
    }
  }));
}
