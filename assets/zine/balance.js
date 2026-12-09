function containsContent(block) {
  return Boolean(block.textContent.trim() || block.querySelector("img, math, table"));
}

function findSplit(pages, measuring, wholeChapters) {
  let best;
  for (const [index, leaf] of pages.entries()) {
    if (index === 0) continue;
    const flow = leaf.firstElementChild;
    const blocks = [...flow.children];
    const firstContent = blocks.findIndex(containsContent);
    const lastContent = blocks.findLastIndex(containsContent);
    if (firstContent === lastContent) continue;

    const whole = wholeChapters.has(leaf);
    if (whole && best && !best.whole) continue;
    measuring.replaceChildren(leaf);
    const top = flow.getBoundingClientRect().top;
    const bottom = blocks.at(-1).getBoundingClientRect().bottom;
    for (let boundary = firstContent + 1; boundary <= lastContent; boundary++) {
      const firstHeight = blocks[boundary - 1].getBoundingClientRect().bottom - top;
      const secondHeight = bottom - blocks[boundary].getBoundingClientRect().top;
      const fill = Math.min(firstHeight, secondHeight);
      if (best && whole === best.whole && fill <= best.fill) continue;
      best = { index, blocks: blocks.slice(boundary), whole, fill };
    }
  }
  return best;
}

export function useEveryLeaf(pages, measuring, wholeChapters) {
  const populated = pages.filter(leaf => containsContent(leaf.firstElementChild));
  while (populated.length % 4) {
    const split = findSplit(populated, measuring, wholeChapters);
    if (!split) return null;
    const leaf = populated[split.index];
    const continuation = leaf.cloneNode(false);
    continuation.append(leaf.firstElementChild.cloneNode(false));
    continuation.firstElementChild.append(...split.blocks);
    wholeChapters.delete(leaf);
    populated.splice(split.index + 1, 0, continuation);
  }
  return populated;
}
