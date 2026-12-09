const fonts = ["fontFamily", "fontWeight", "fontStyle", "fontVariantCaps", "fontFeatureSettings", "fontStretch", "textTransform"];

function computed(node, pseudo) {
  return node.ownerDocument.defaultView.getComputedStyle(node, pseudo);
}

function luminance(channels) {
  const linear = channels.map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
}

export function paperInk(color, contrast = 4.5) {
  const match = color.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  if (!match) return "#171717";
  let channels = match.slice(1, 4).map(Number);
  while (1.05 / (luminance(channels) + .05) < contrast) {
    channels = channels.map(channel => Math.floor(channel * .85));
  }
  return `rgb(${channels.join(", ")})`;
}

function lineHeight(type) {
  return parseFloat(type.lineHeight) / parseFloat(type.fontSize);
}

function bounded(value, lower, upper, fallback) {
  return Number.isFinite(value) ? Math.min(upper, Math.max(lower, value)) : fallback;
}

function dropCap(source, target) {
  const letter = computed(source, "::first-letter");
  const ratio = parseFloat(letter.fontSize) / parseFloat(computed(source).fontSize);
  if (letter.float === "none" || !Number.isFinite(ratio) || ratio < 1.5) return;
  target.classList.add("zine-dropcap");
  for (const [name, value] of [
    ["family", letter.fontFamily], ["weight", letter.fontWeight], ["ink", paperInk(letter.color)],
    ["float", letter.float], ["size", `${Math.min(ratio, 3.6)}em`],
  ]) target.style.setProperty(`--zine-dropcap-${name}`, value);
}

export function copyTypography(source, copy) {
  const style = computed(source);
  for (const property of fonts) copy.style[property] = style[property];
  const spacing = parseFloat(style.letterSpacing) / parseFloat(style.fontSize);
  if (Number.isFinite(spacing)) copy.style.letterSpacing = `${bounded(spacing, -.07, .18, 0)}em`;
  const heading = /^h[1-6]$/.test(source.localName);
  const link = source.closest("a[href]");
  copy.style.color = paperInk(link ? computed(link.parentElement).color : style.color, heading ? 4.5 : 7);
  if (heading || source.matches("p, blockquote, figcaption")) copy.style.textAlign = style.textAlign;
  if (source.localName === "h1") {
    copy.style.setProperty("--zine-cover-size", `${bounded(parseFloat(style.fontSize) * .52, 23, 33, 29)}pt`);
    copy.style.lineHeight = bounded(lineHeight(style), .95, 1.2, 1.05);
  } else if (heading) {
    copy.style.setProperty("--zine-heading-size", `${bounded(parseFloat(style.fontSize) * .58, 12, 20, 16)}pt`);
    if (parseFloat(style.borderBottomWidth) > 0 && style.borderBottomStyle !== "none") {
      copy.style.borderBottom = `.4mm ${style.borderBottomStyle} ${paperInk(style.borderBottomColor)}`;
      copy.style.paddingBottom = "1.3mm";
    }
  } else if (source.localName === "span" && source.closest("h1") && style.display === "block") {
    copy.style.display = "block";
    const offset = bounded(parseFloat(style.marginInlineStart) / parseFloat(style.fontSize), 0, .8, 0);
    if (offset) copy.style.paddingInlineStart = `${offset}em`;
  } else if (source.localName === "p") {
    const indent = bounded(parseFloat(style.textIndent) / parseFloat(style.fontSize), 0, 1.5, 0);
    if (indent) copy.style.textIndent = `${indent}em`;
    if (source.matches(".lead, .lede")) copy.style.fontSize = "1.1em";
    dropCap(source, copy);
  }
}

export function bodyTypography(source) {
  const style = computed(source);
  return {
    "--zine-body-font": style.fontFamily,
    "--zine-body-leading": bounded(lineHeight(style), 1.32, 1.52, 1.42),
  };
}

export function coverSurface(source) {
  if (!source) return {};
  const style = computed(source);
  const surface = {};
  if (style.backgroundColor.startsWith("rgb(")) {
    surface.backgroundColor = `color-mix(in srgb, ${style.backgroundColor} 16%, white)`;
    surface.padding = "4mm";
  }
  if (parseFloat(style.borderBottomWidth) > 0 && style.borderBottomStyle !== "none") {
    surface.borderBottom = `.3mm ${style.borderBottomStyle} ${paperInk(style.borderBottomColor)}`;
  }
  return surface;
}
