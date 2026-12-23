import { arrangeIllustration, chapters, isIllustration, listItems } from "./blocks.js";
import { useEveryLeaf } from "./balance.js";
import { formulaLines } from "./media.js";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function makeLeaf(article, className = "") {
  const leaf = element("article", `zine-leaf ${className}`);
  leaf.lang = article.lang;
  leaf.dir = article.dir;
  for (const [name, value] of Object.entries(article.typography)) leaf.style.setProperty(name, value);
  leaf.append(element("div", "zine-flow"));
  return leaf;
}

function fits(flow) {
  return flow.scrollHeight <= flow.clientHeight && flow.scrollWidth <= flow.clientWidth;
}

function group(nodes) {
  const block = element("div", "zine-block");
  block.append(...nodes);
  return block;
}

function place(flow, block) {
  flow.append(block);
  if (fits(flow)) return true;
  block.remove();
  return false;
}

export class OversizedBlock extends Error {}
export class InsufficientMaterial extends Error {}

export function paginate(article, measuring) {
  const cover = makeLeaf(article, "zine-cover");
  const coverFlow = cover.firstElementChild;
  Object.assign(coverFlow.style, article.surface);
  const coverDetails = [...article.coverNotes, ...article.art];
  const beforeTitle = element => element.hasAttribute("data-before-title");
  cover.style.setProperty("--zine-cover-art-count", Math.max(1, article.art.length));
  coverFlow.append(...coverDetails.filter(beforeTitle), article.coverTitle);
  coverFlow.append(...coverDetails.filter(node => !beforeTitle(node)));
  const byline = [article.author, article.date].filter(Boolean).join(" · ");
  if (byline && !article.hasByline) coverFlow.append(element("p", "zine-cover-note", byline));

  const pages = [cover];
  const wholeChapters = new WeakSet();
  let flow;
  let headings = [];
  function openPage() {
    const leaf = makeLeaf(article);
    pages.push(leaf);
    measuring.replaceChildren(leaf);
    flow = leaf.firstChild;
  }

  function placeNodes(nodes) {
    const block = group([...headings, ...nodes]);
    if (place(flow, block)) return true;
    if (flow.childElementCount) {
      openPage();
      if (place(flow, block)) return true;
    }
    block.classList.add("zine-compact");
    if (place(flow, block)) return true;
    block.classList.add("zine-dense");
    if (place(flow, block)) return true;
    return nodes.length === 1 && formulaLines(nodes[0]) && place(flow, block);
  }

  try {
    measuring.replaceChildren(cover);
    if (!fits(cover.firstChild)) cover.classList.add("zine-compact");
    if (!fits(cover.firstChild)) throw new OversizedBlock();
    for (const chapter of chapters(article.content)) {
      openPage();
      headings = chapter.headings;
      const groups = chapter.groups.length ? chapter.groups : [[]];
      const arranged = groups.map(arrangeIllustration);
      flow.append(...arranged.map((nodes, index) => group(index === 0 ? [...headings, ...nodes] : nodes)));
      const leaf = flow.parentElement;
      if (!fits(flow)) leaf.classList.add("zine-compact");
      if (fits(flow)) {
        if (headings.length) wholeChapters.add(leaf);
        continue;
      }
      leaf.classList.remove("zine-compact");
      flow.replaceChildren();

      for (const [index, nodes] of groups.entries()) {
        if (!placeNodes(arranged[index])) {
          let parts;
          if (nodes.length === 2) {
            nodes.find(isIllustration).classList.remove("zine-float");
            parts = nodes;
          } else if (nodes[0]?.matches("ol, ul") && nodes[0].children.length > 1) {
            parts = listItems(nodes[0]);
          } else {
            throw new OversizedBlock();
          }
          for (const part of parts) {
            if (!placeNodes([part])) throw new OversizedBlock();
            headings = [];
          }
        }
        headings = [];
      }
    }
    const populated = useEveryLeaf(pages, measuring, wholeChapters);
    if (!populated) throw new InsufficientMaterial();
    return populated;
  } finally {
    measuring.replaceChildren();
  }
}

export const defaultPaperThicknessMm = 0.1;

export function impose(pages, rightBound, { numberFirst = false, numberPages = true, paperThicknessMm = defaultPaperThicknessMm } = {}) {
  const result = document.createDocumentFragment();
  const total = pages.length;
  const sheetCount = total / 4;
  for (let index = 0; index < sheetCount; index++) {
    const sides = [[total - index * 2, 1 + index * 2], [2 + index * 2, total - index * 2 - 1]];
    sides.forEach((numbers, side) => {
      const wrapper = element("section", "zine-side");
      const sheet = element("div", side === 0 ? "zine-sheet" : "zine-sheet zine-back");
      if (rightBound) numbers.reverse();
      const label = element("p", "zine-side-label", `Sheet ${index + 1} of ${sheetCount} · ${side === 0 ? "front" : "back"} · pages ${numbers.join(" / ")}`);
      for (const number of numbers) {
        const page = pages[number - 1];
        page.dataset.page = number;
        page.style.setProperty("--zine-creep", `${index * paperThicknessMm}mm`);
        if (numberPages && (numberFirst || number > 1)) {
          page.append(element("span", "zine-folio", String(number)));
        }
        sheet.append(page);
      }
      wrapper.append(label, sheet);
      result.append(wrapper);
    });
  }
  return result;
}
