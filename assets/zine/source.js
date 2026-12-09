import { bodyTypography, copyTypography, coverSurface } from "./typography.js";
import { vectorIllustration } from "./vector.js";

const articleOrigin = "https://amaaov.github.io";
const headings = "h2, h3, h4, h5, h6";
const blocks = `${headings}, p, figure, img, blockquote, pre, ul, ol, dl, table, hr`;
const inline = "abbr, b, bdi, bdo, br, cite, code, del, em, i, kbd, mark, q, ruby, rp, rt, s, samp, small, span, strong, sub, sup, time, u, var, wbr";
const structure = "caption, col, colgroup, dd, dt, figcaption, li, tbody, td, tfoot, th, thead, tr";
const excluded = "nav, script, style, template, noscript, form, button, input, select, textarea, dialog, iframe, audio, canvas, [hidden], [aria-hidden='true']";
const sectionMarks = ".chapter-mark, .section-label, .section-index";
const coverDecks = ".deck, .dek, .subtitle";
const coverBylines = ".article-meta, .byline, .signature-row > span, .edition-line > p";
const coverCopy = `.eyebrow, .kicker, .form-code, ${coverDecks}, ${coverBylines}`;

export function articlePath(value) {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value, location.href);
    return [location.origin, articleOrigin].includes(url.origin) &&
      !url.username && !url.password && /^\/pages\/[a-z0-9_-]+\.html$/i.test(url.pathname)
      ? url.pathname : null;
  } catch {
    return null;
  }
}

export function parseHtml(html) {
  return new DOMParser().parseFromString(html, "text/html");
}

function resolvedUrl(value, source) {
  if (!value) return null;
  try {
    const url = new URL(value, source);
    if (url.origin === articleOrigin) return new URL(url.pathname + url.search + url.hash, location.origin);
    if (url.origin === location.origin || url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    return null;
  }
  return null;
}

function illustration(value, source, alt) {
  const url = resolvedUrl(value, source);
  if (!url) return null;
  const image = document.createElement("img");
  image.alt = withoutWebAddresses(alt ?? "");
  image.src = url.href;
  return image;
}

function withoutWebAddresses(text) {
  return text.replace(/\bhttps?:\/\/[^\s<>"“”]+/gi, address => address.match(/[.,;:!?…)\]]+$/u)?.[0] ?? "");
}

function copyContent(node, source, inFigure = false) {
  if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(withoutWebAddresses(node.textContent));
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  if (node.matches(excluded) && !(inFigure && node.matches("span[aria-hidden='true']") && node.querySelector("img"))) return null;
  const tag = node.localName;
  if (tag === "img") return illustration(node.getAttribute("src"), source, node.getAttribute("alt"));
  if (tag === "video") return illustration(node.getAttribute("poster"), source, node.getAttribute("aria-label"));
  if (node.hasAttribute("data-latex")) {
    const formula = document.createElement(tag === "div" || node.dataset.display === "block" ? "div" : "span");
    formula.dataset.latex = withoutWebAddresses(node.dataset.latex);
    return formula;
  }
  if (tag === "math") {
    const math = document.createElement("span");
    math.textContent = withoutWebAddresses(node.getAttribute("aria-label") || node.textContent);
    return math;
  }
  if (tag === "svg") return node.matches("[role='img']") || inFigure ? vectorIllustration(node, withoutWebAddresses) : null;

  const keepTag = node.matches(`h1, ${blocks}, ${inline}, ${structure}`);
  const copy = keepTag ? document.createElement(tag) : document.createDocumentFragment();
  if (keepTag) {
    copyTypography(node, copy);
    for (const attribute of ["lang", "dir", "start", "reversed", "value", "colspan", "rowspan", "scope", "datetime"]) {
      if (node.hasAttribute(attribute)) copy.setAttribute(attribute, node.getAttribute(attribute));
    }
    if (tag === "figure" && node.dataset.illustration) copy.dataset.illustration = node.dataset.illustration;
  }
  for (const child of node.childNodes) {
    const content = copyContent(child, source, inFigure || tag === "figure");
    if (content) copy.append(content);
  }
  return copy;
}

function collect(container, cover, source, output) {
  for (const node of container.children) {
    if (node === cover || node.matches(`${excluded}, h1, .skip-link, aside:not(.sources, .practice-boundary)`)) continue;
    if (node.matches(sectionMarks) && node.nextElementSibling?.matches(headings)) continue;
    if (node.matches(".lyrics-text")) {
      for (const text of withoutWebAddresses(node.textContent).trim().split(/\n\s*\n/)) {
        const stanza = document.createElement("p");
        stanza.className = "zine-verse";
        stanza.textContent = text;
        output.push(stanza);
      }
    } else if (node.matches(`${blocks}, [data-latex], video[poster], svg[role='img']`)) {
      const copy = copyContent(node, source);
      const mark = node.previousElementSibling;
      if (mark?.matches(sectionMarks) && node.matches(headings)) {
        const label = document.createElement("span");
        copyTypography(mark, label);
        label.className = "zine-section-mark";
        const caption = copyContent(mark, source);
        label.append(...caption.childNodes);
        copy.prepend(label);
      }
      if (copy?.textContent.trim() || copy?.matches("img, hr, [data-latex]") || copy?.querySelector("img, [data-latex]")) {
        output.push(copy);
      }
    } else {
      collect(node, cover, source, output);
    }
  }
}

function publicationDate(value, lang) {
  if (!value) return "";
  const date = new Date(value.split("T")[0]);
  if (Number.isNaN(date.valueOf())) return "";
  try {
    return new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(date);
  } catch {
    return value.split("T")[0];
  }
}

export function readArticle(input, path) {
  const source = new URL(path, location.origin);
  const main = input.querySelector("main") ?? input.body;
  const heading = main.querySelector("h1") ?? input.body.querySelector("h1");
  const title = withoutWebAddresses(heading?.textContent || input.title).trim().replace(/\s+/g, " ");
  const cover = heading?.closest("header, .hero");
  const meta = selector => input.querySelector(selector)?.content.trim() ?? "";
  const art = [...(cover?.querySelectorAll("img, svg[role='img']") ?? [])].flatMap(node => {
    const image = node.localName === "svg" ? vectorIllustration(node, withoutWebAddresses) :
      illustration(node.getAttribute("src"), source, node.alt);
    if (!image) return [];
    image.toggleAttribute("data-before-title", Boolean(node.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING));
    return [image];
  });
  const coverTitle = heading ? copyContent(heading, source) : document.createElement("h1");
  if (!heading) coverTitle.textContent = title;
  const coverNotes = [...(cover?.querySelectorAll(coverCopy) ?? [])].flatMap(node => {
    if (node.matches(excluded)) return [];
    const note = document.createElement("p");
    copyTypography(node, note);
    note.append(...copyContent(node, source).childNodes);
    if (!note.textContent.trim()) return [];
    note.className = node.matches(coverDecks) ? "zine-cover-deck" : "zine-cover-note";
    note.toggleAttribute("data-before-title", Boolean(node.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING));
    return [note];
  });
  const author = withoutWebAddresses(meta('meta[name="author"]'));
  const lang = input.documentElement.lang || "en";
  const date = cover?.querySelector("time")?.textContent.trim() ||
    publicationDate(meta('meta[property="article:published_time"]'), lang);
  const dir = input.documentElement.dir ||
    (/^(ar|fa|he|ur)(-|$)/i.test(lang) ? "rtl" : "ltr");
  const content = [];
  collect(main, cover, source, content);
  if (main !== input.body) {
    for (const footer of input.querySelectorAll("body > footer")) {
      if (footer.querySelector(headings)) collect(footer, cover, source, content);
    }
  }
  const typography = bodyTypography(main.querySelector("article p, .chapter-prose p") ?? main);
  const hasByline = Boolean(cover?.querySelector(coverBylines));
  return { title, coverTitle, coverNotes, art, hasByline, typography, author, surface: coverSurface(cover),
    date: withoutWebAddresses(date), lang, dir, content, path };
}
