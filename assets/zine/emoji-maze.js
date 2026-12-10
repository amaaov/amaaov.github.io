import { polygon, square } from "./maze-shapes.js";
import { inkRegions } from "./glyph-maze.js";

export const mazeEmojis = (
  "😀 😂 😍 😎 🥳 🤩 🤔 😴 🙃 😇 🤖 👻 👽 💀 💩 🎃 😺 🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐸 🐵 " +
  "🐙 🦋 🐝 🐢 🐠 🦀 🐳 🐬 🦉 🐧 🦆 🐥 🦄 🐘 🌞 🌙 ⭐ 🌈 ☁️ 🔥 ⚡ 🌻 🌷 🌵 🍄 🍎 🍐 🍓 🍒 🍉 " +
  "🍋 🍍 🥝 🥑 🥕 🍅 🍇 🍊 🍌 🍔 🍕 🍩 🎈 🎁 🚀 🚲 🛸 🚗 🛶 🚂 🚁 💎 🔑 🧩 🎨 ❤️ 🧡 💚 💙"
).split(" ");

const fontSize = 384;
const gridSize = 36;

function canvas(width, height) {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  return element;
}

function mazeInk({ data, width, height }, opacity) {
  const ink = [];
  for (let index = 0; index < width * height; index++) {
    if (data[index * 4 + 3] >= opacity) ink.push(index);
  }
  // Detached marks remain visible in the emoji but cannot be part of a continuous route.
  const [main = []] = inkRegions(ink, width);
  return main.map(index => polygon(square(index % width, Math.floor(index / width))));
}

function emojiShape(name) {
  const image = canvas(fontSize * 2, fontSize * 2);
  const context = image.getContext("2d");
  context.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  const {
    actualBoundingBoxLeft: left, actualBoundingBoxRight: right,
    actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent,
  } = context.measureText(name);
  const inkWidth = Math.ceil(left + right);
  const inkHeight = Math.ceil(ascent + descent);
  if (inkWidth > 0 && inkHeight > 0 && inkWidth <= image.width && inkHeight <= image.height) {
    context.fillText(name, left, ascent);
    const artwork = canvas(inkWidth, inkHeight);
    artwork.getContext("2d").drawImage(image, 0, 0, inkWidth, inkHeight, 0, 0, inkWidth, inkHeight);
    const scale = gridSize / Math.max(inkWidth, inkHeight);
    const width = Math.ceil(inkWidth * scale);
    const height = Math.ceil(inkHeight * scale);
    const grid = canvas(width, height).getContext("2d");
    grid.drawImage(artwork, 0, 0, inkWidth * scale, inkHeight * scale);
    const samples = grid.getImageData(0, 0, width, height);
    const regular = mazeInk(samples, 128);
    const cells = regular.length >= 60 ? regular : mazeInk(samples, 40);
    if (cells.length >= 30) return {
      name, cells, point: point => point, arc: () => "L",
      artwork: { href: artwork.toDataURL(), width: inkWidth * scale, height: inkHeight * scale },
    };
  }
  throw new RangeError(`Could not make a labyrinth from ${name}. Try a different emoji.`);
}

export function emojiMazeLayout(emojis) {
  const shapes = emojis.map(emojiShape);
  return (_, random, index) => {
    const shape = shapes[index % shapes.length];
    // The puzzle builder attaches passages to each cell, so each page needs fresh cells.
    return { ...shape, cells: shape.cells.map(cell => ({ ...cell })) };
  };
}
