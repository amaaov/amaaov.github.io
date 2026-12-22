import { trajectoryPositions } from "./toss.js";

const ink = "#181643", lilac = "#8364aa", sea = "#329ca6", gold = "#ffd06e";
const mint = "#7ff6cf", pink = "#ff8768", light = "#fff4d7";
const colors = [gold, mint, pink];

function box(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}

function line(c, x, y, endX, endY, color, size = 1) {
  const steps = Math.ceil(Math.hypot(endX - x, endY - y)) || 1;
  for (let i = 0; i <= steps; i++) {
    box(c, x + (endX - x) * i / steps, y + (endY - y) * i / steps, size, size, color);
  }
}

function disc(c, x, y, radius, color) {
  for (let row = -radius; row <= radius; row++) {
    const half = Math.round(Math.sqrt(radius ** 2 - row ** 2));
    box(c, x - half, y + row, 2 * half + 1, 1, color);
  }
}

function shore(c, day) {
  box(c, 0, 0, 320, 112, day ? "#ffddbc" : ink);
  for (let i = 0; i < 54; i++) {
    box(c, (i * 197) % 320, (i * i * 19) % 65, 1, 1, day ? pink : lilac);
  }
  const sun = day ? 252 : 275;
  disc(c, sun, 51, 24, day ? pink : "#f28a77");
  for (let i = 0; i < 6; i++) box(c, sun - 26, 51 + i * 4, 53, 1, day ? "#ffddbc" : ink);
  for (let x = 0; x < 320; x++) {
    const hill = 4 * Math.cos(x / 14) + 6 * Math.sin(x / 31);
    box(c, x, 67 + hill, 18, 19, day ? "#c5797c" : "#583f80");
    box(c, x, 73 - hill / 2 - x * 17 % 5, 1, 13, day ? "#704377" : "#44386e");
  }
  box(c, 0, 78, 320, 34, day ? sea : "#234263");
  for (let i = 0; i < 90; i++) {
    box(c, (i * 73 + i * i * 7) % 320, 78 + i * 19 % 34, 3 + i % 8, 1, day ? "#73d6c6" : sea);
    if (i % 3 === 0) box(c, sun - 15 + i * 5 % 26, 78 + i / 3, 5 + i % 10, 1, gold);
  }
  for (const edge of [0, 320]) {
    for (let i = 0; i < 9; i++) {
      const x = edge + (edge ? -1 : 1) * (i * 7 + 1);
      const top = 21 + i * 5 + i ** 2 * 7 % 13;
      for (let y = top; y < 77; y++) {
        const half = Math.floor((y - top) / 7 + (y - top) % 9 * 0.35);
        box(c, x - half, y, 2 * half + 1, 1, day ? ink : "#12102f");
      }
      box(c, x - 5, 76, 11, 6 - Math.floor(i / 2), ink);
    }
  }
}

function figure(c, x, y, lean, hands) {
  const neck = x + lean * 0.8;
  line(c, x - 4, y, neck - 4, y - 22, ink, 10);
  line(c, x - 3, y, neck - 3, y - 21, pink, 8);
  disc(c, x + lean, y - 29, 6, ink);
  box(c, x + lean + 1, y - 30, 5, 6, gold);
  box(c, x + lean + 4, y - 29, 1, 1, ink);
  box(c, x + lean - 6, y - 34, 14, 3, mint);
  hands.forEach(([hx, hy], i) => {
    const elbow = neck + (i ? 1 : -1) * 14;
    line(c, neck, y - 18, elbow, y - 5, pink, 4);
    line(c, elbow, y - 5, hx, hy, gold, 3);
    box(c, hx - 3, hy - 1, 9, 3, light);
  });
}

function ball(c, x, y, color, letter) {
  disc(c, x, y, 7, ink);
  disc(c, x, y, 6, color);
  c.fillStyle = ink;
  c.font = "bold 9px Arial, sans-serif";
  c.textAlign = "center";
  c.fillText(letter, Math.round(x), Math.round(y) + 3);
}

const context = document.querySelector(".lake").getContext("2d");
const point = p => [Math.round(160 + (p.x - 0.5) * 205), Math.round(p.y * 85 + 2)];
const cascade = time => trajectoryPositions({ source: "3", timeBeat: 5 + time, dwellRatio: .375 });
const frame = cascade(.7);
shore(context, true);
for (let i = 0; i < 42; i++) {
  const p = cascade(i / 7).positions[i < 21 ? 1 : 2];
  if (!p.held) box(context, ...point(p), 2, 2, "#963854");
}
box(context, 151, 92, 18, 20, ink);
figure(context, 160, 88, 0, frame.hands.map(h => [point(h)[0], point(h)[1] + 8]));
frame.positions.forEach((p, i) => ball(context, ...point(p), colors[i], "ABC"[i]));
