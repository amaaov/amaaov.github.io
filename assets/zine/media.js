import { paperInk } from "./typography.js";

async function prepareIllustrations(article) {
  if (!/\/20261112101938_the_digital_within_the_living(?:_\w+)?\.html$/.test(article.path)) return;
  const [{ drawIllustration }, { themeForSubject }] = await Promise.all([
    import("../../pages/20261112101938_the_digital_within_the_living/ecology_drawings.js"),
    import("../../pages/20261112101938_the_digital_within_the_living/ecology_themes.js"),
  ]);
  const settings = { expansion: 1.15, matterDensity: .5, primordialVariation: .5 };
  const draw = (subject, image) => {
    const seed = Array.from(subject).reduce((value, character) => (Math.imul(value, 31) + character.charCodeAt(0)) >>> 0, 17);
    const ink = paperInk(themeForSubject(subject, settings).accent);
    const svg = drawIllustration(subject, seed, settings).replace("<svg ", `<svg style="color:${ink}" `);
    image.src = "data:image/svg+xml," + encodeURIComponent(svg);
  };
  const habitat = article.art.find(image => new URL(image.src).pathname.endsWith("/habitat.svg"));
  if (habitat) draw("habitat", habitat);
  for (const figure of article.content.filter(node => node.matches("figure[data-illustration]"))) {
    const image = figure.querySelector("img");
    if (image) draw(figure.dataset.illustration, image);
  }
}

async function prepareFormulas(content) {
  if (!content.some(node => node.matches("[data-latex]") || node.querySelector("[data-latex]"))) return;
  const { renderLatexElements } = await import("../../pages/20260819100800_grip_algebra/formula.js");
  const fragment = document.createDocumentFragment();
  fragment.append(...content);
  renderLatexElements(fragment);
}

export async function prepareContent(article, signal) {
  await Promise.all([prepareFormulas(article.content), prepareIllustrations(article)]);
  const images = article.content.flatMap(node => node.matches("img") ? [node] : [...node.querySelectorAll("img")]);
  images.push(...article.art);
  let missing = 0;
  await Promise.all(images.map(async image => {
    try {
      await image.decode();
    } catch {
      if (signal.aborted) return;
      missing++;
      const coverIndex = article.art.indexOf(image);
      if (coverIndex >= 0) article.art.splice(coverIndex, 1);
      const index = article.content.indexOf(image);
      const replacement = document.createElement("p");
      replacement.textContent = image.alt;
      if (index >= 0) article.content.splice(index, 1, ...(image.alt ? [replacement] : []));
      if (image.alt) image.replaceWith(replacement);
      else image.remove();
    }
  }));
  article.content = article.content.filter(node => !node.matches("figure") || node.textContent.trim() || node.querySelector("img, table"));
  return missing;
}

export function formulaLines(formula) {
  const math = formula.matches("div[data-latex]") && formula.querySelector("math");
  const tokens = math && [...math.children];
  if (!tokens || !tokens.some(token => token.matches('mspace[width="2em"]'))) return false;
  let line = math;
  for (const token of tokens) {
    if (token.matches('mspace[width="2em"]') && line.firstElementChild !== token && token !== tokens.at(-1)) {
      token.remove();
      line = math.cloneNode(false);
      formula.append(line);
    } else if (line !== math) {
      line.append(token);
    }
  }
  return true;
}
