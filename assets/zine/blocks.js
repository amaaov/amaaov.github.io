const isHeading = block => /^H[2-6]$/.test(block.tagName);
export const isIllustration = block => block.matches("figure, img");

function proseGroups(blocks) {
  const groups = [];
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index];
    const next = blocks[index + 1];
    const previous = groups.at(-1);
    if (isIllustration(block) && next?.matches("p") && !next.querySelector("img")) {
      groups.push([block, next]);
      index++;
    } else if (isIllustration(block) && previous?.length === 1 && previous[0].matches("p") && !previous[0].querySelector("img")) {
      previous.push(block);
    } else {
      groups.push([block]);
    }
  }
  return groups;
}

export function chapters(blocks) {
  const result = [];
  let chapter = { headings: [], groups: [] };
  for (const nodes of proseGroups(blocks)) {
    if (isHeading(nodes[0])) {
      if (chapter.groups.length) {
        result.push(chapter);
        chapter = { headings: [], groups: [] };
      }
      chapter.headings.push(nodes[0]);
    } else {
      chapter.groups.push(nodes);
    }
  }
  if (chapter.headings.length || chapter.groups.length) result.push(chapter);
  return result;
}

export function arrangeIllustration(nodes) {
  if (nodes.length !== 2) return nodes;
  const figure = nodes.find(isIllustration);
  const image = figure.matches("img") ? figure : figure.querySelector("img");
  if (!image?.naturalHeight || image.naturalWidth / image.naturalHeight >= 2) return nodes;
  figure.classList.add("zine-float");
  return [figure, nodes.find(node => node !== figure)];
}

export function* listItems(list) {
  const step = list.reversed ? -1 : 1;
  let number = list.hasAttribute("start") ? list.start : list.reversed ? list.children.length : 1;
  for (const item of [...list.children]) {
    if (item.hasAttribute("value")) number = item.value;
    const part = list.cloneNode(false);
    if (list.matches("ol")) part.start = number;
    number += step;
    part.append(item);
    yield part;
  }
}
