import { paperInk } from "./typography.js";

const paint = ["fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-linecap",
  "stroke-linejoin", "stroke-opacity", "stroke-dasharray", "opacity", "stop-color", "stop-opacity",
  "font-family", "font-size", "font-weight", "text-anchor", "dominant-baseline"];

export function vectorIllustration(source, cleanText) {
  const vector = source.cloneNode(true);
  const original = [source, ...source.querySelectorAll("*")];
  const copies = [vector, ...vector.querySelectorAll("*")];
  for (const [index, node] of original.entries()) {
    const copy = copies[index];
    if (node.matches("script, style, foreignObject, animate, set, image")) {
      copy.remove();
      continue;
    }
    copy.removeAttribute("style");
    const computed = node.ownerDocument.defaultView.getComputedStyle(node);
    for (const property of paint) {
      let value = computed.getPropertyValue(property).replace(/url\("[^"]*#([^"]+)"\)/g, "url(#$1)");
      if (property === "stroke" && /^rgb/.test(value)) value = paperInk(value);
      if (value) copy.style.setProperty(property, value);
    }
    for (const attribute of ["href", "xlink:href"]) {
      if (copy.hasAttribute(attribute) && !copy.getAttribute(attribute).startsWith("#")) copy.removeAttribute(attribute);
    }
  }
  for (const node of vector.querySelectorAll("text, tspan, title, desc")) {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) child.textContent = cleanText(child.textContent);
    }
  }
  const picture = document.createElement("img");
  picture.alt = cleanText(source.getAttribute("aria-label") || source.querySelector("title")?.textContent || "");
  picture.src = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(vector));
  return picture;
}
