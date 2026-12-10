import { letterTracer } from "./letter-traces.js";
import { cssFamily } from "./font-catalogue.js";
import { graphemes } from "./character-sets.js";

const dotWidths = [".72em", "1em", "1.14em"];

export function svgElement(tag, attributes = {}) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

export function makeGlyphs({ characters: selection, fonts: fontSelection, repeat = 0 }, size, definitions, fixedDots = false) {
  const characters = [...new Set(graphemes(selection.normalize("NFC"))
    .filter(character => /[\p{L}\p{N}\p{P}\p{S}\p{M}]/u.test(character) &&
      /[^\p{Default_Ignorable_Code_Point}]/u.test(character)))];
  if (!characters.length) throw new RangeError("Enter at least one visible character.");
  if (!fontSelection.length) throw new RangeError("Choose at least one font.");
  const fonts = fontSelection.map(font => cssFamily(font.family ?? font.name));
  const trace = letterTracer(size);
  const cache = new Map();

  const sequence = [];
  let next = 0;
  return index => {
    while (sequence.length <= index) {
      if (sequence.length && repeat > 0 && Math.random() * 100 < repeat) {
        sequence.push(sequence.at(-1));
        continue;
      }
      const characterIndex = next % characters.length;
      const fontIndex = (characterIndex + Math.floor(next / characters.length)) % fonts.length;
      sequence.push(characterIndex * fonts.length + fontIndex);
      next++;
    }
    const key = sequence[index];
    const characterIndex = Math.floor(key / fonts.length);
    const fontIndex = key % fonts.length;
    if (!cache.has(key)) {
      const character = characters[characterIndex];
      const { left, width, ascent, descent, draw } = trace(character, fonts[fontIndex]);
      const advance = Math.max(width, size * .30);
      const id = `zine-trace-${key}`;
      let drawn = false;
      cache.set(key, {
        width: advance, offset: left + (advance - width) / 2, inkWidth: width, ascent, descent,
        at(x, y) {
          if (!drawn) {
            const shape = svgElement("g", { id });
            const title = svgElement("title");
            title.textContent = `${character} · ${fontSelection[fontIndex].name}`;
            shape.append(title);
            for (const [band, path] of draw().entries()) {
              if (path) shape.append(svgElement("path", { d: path, "stroke-width": fixedDots ? "1em" : dotWidths[band] }));
            }
            definitions.append(shape);
            drawn = true;
          }
          return svgElement("use", { href: `#${id}`, x, y });
        },
      });
    }
    return cache.get(key);
  };
}
