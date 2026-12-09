import { parseHtml } from "./source.js";

const fontStylesheetOrigins = ["https://fonts.googleapis.com", "https://fonts.bunny.net"];

function sampleMarkup(html, source) {
  const input = parseHtml(html);
  for (const node of input.querySelectorAll("base, meta[http-equiv], script, iframe, object, embed, link:not([rel~='stylesheet'])")) {
    node.remove();
  }
  for (const link of input.querySelectorAll("link[href]")) {
    const url = new URL(link.getAttribute("href"), source);
    if (url.origin === "https://amaaov.github.io") {
      link.href = new URL(url.pathname + url.search, source);
      continue;
    }
    if (url.origin === source.origin) continue;
    if (fontStylesheetOrigins.includes(url.origin)) link.crossOrigin = "anonymous";
    else link.remove();
  }
  const base = input.createElement("base");
  base.href = source.href;
  const policy = input.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = `default-src 'none'; base-uri 'self'; style-src 'self' 'unsafe-inline' ${fontStylesheetOrigins.join(" ")}`;
  input.head.prepend(policy, base);
  return `<!doctype html>${input.documentElement.outerHTML}`;
}

function* fontRules(sheet, base) {
  let rules;
  try {
    rules = sheet.cssRules;
  } catch {
    return;
  }
  for (const rule of rules) {
    if (rule.type === CSSRule.FONT_FACE_RULE) {
      yield rule.cssText.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]+))\s*\)/gi, (_, quoted, single, raw) =>
        `url(${JSON.stringify(new URL(quoted ?? single ?? raw.trim(), sheet.href || base).href)})`);
    } else if (rule.styleSheet) {
      yield* fontRules(rule.styleSheet, base);
    }
  }
}

export async function sampleArticle(html, path, signal, read) {
  signal.throwIfAborted();
  const source = new URL(path, location.origin);
  const sample = document.createElement("iframe");
  sample.setAttribute("sandbox", "allow-same-origin");
  sample.setAttribute("aria-hidden", "true");
  sample.tabIndex = -1;
  sample.className = "zine-sample";
  await new Promise((resolve, reject) => {
    sample.addEventListener("load", resolve, { once: true, signal });
    signal.addEventListener("abort", () => {
      sample.remove();
      reject(signal.reason);
    }, { once: true });
    sample.srcdoc = sampleMarkup(html, source);
    document.body.append(sample);
  });
  try {
    const input = sample.contentDocument;
    const article = read(input, path);
    article.fontRules = [...input.styleSheets].flatMap(sheet => [...fontRules(sheet, source)]).join("\n");
    return article;
  } finally {
    sample.remove();
  }
}

export async function loadArticleFonts(article) {
  if (!article.fontRules) return;
  const samples = new Map();
  function addSample(font, text) {
    if (!samples.has(font)) samples.set(font, new Set());
    for (const character of text) samples.get(font).add(character);
  }
  for (const root of [article.coverTitle, ...article.coverNotes, ...article.content]) {
    for (const node of [root, ...root.querySelectorAll("[style*='font-family']")]) {
      const { fontFamily, fontStyle, fontWeight } = node.style;
      if (!fontFamily || !node.textContent.trim()) continue;
      const font = `${fontStyle || "normal"} ${fontWeight || "400"} 11pt ${fontFamily}`;
      addSample(font, node.textContent);
      const dropCap = node.style.getPropertyValue("--zine-dropcap-family");
      if (dropCap) {
        const weight = node.style.getPropertyValue("--zine-dropcap-weight");
        addSample(`${weight} 32pt ${dropCap}`, Array.from(node.textContent.trim())[0]);
      }
    }
  }
  await Promise.allSettled([...samples].map(([font, text]) => document.fonts.load(font, [...text].join(""))));
}
