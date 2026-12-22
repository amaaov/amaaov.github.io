import { agree, createBoard, pass, place, resume } from "./interval.js";

const game = document.querySelector("#board");
const grid = game.querySelector("[data-grid]");
const status = game.querySelector("[data-status]");
const labels = status.dataset;
const skip = game.querySelector("[data-pass]");
const requester = game.querySelector("[data-requester]");
const restart = game.querySelector("[data-resume]");
const agreements = game.querySelectorAll("[data-agree]");
let board = createBoard();
const points = board.intersections.map((_, index) => {
  const button = document.createElement("button");
  const column = index % board.size;
  const row = Math.floor(index / board.size);
  button.className = "point";
  button.tabIndex = index === 40 ? 0 : -1;
  button.addEventListener("click", () => draw(place(board, column, row)));
  button.addEventListener("focus", () => {
    points.forEach(point => { point.tabIndex = point === button ? 0 : -1; });
  });
  button.addEventListener("keydown", event => {
    const offsets = { ArrowUp: -board.size, ArrowDown: board.size, ArrowLeft: -1, ArrowRight: 1 };
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    if (event.key === "ArrowLeft" && column === 0) return;
    if (event.key === "ArrowRight" && column === board.size - 1) return;
    points[index + offsets[event.key]]?.focus();
  });
  grid.append(button);
  return button;
});

function draw(next) {
  board = next;
  const stopped = board.phase === "stopped";
  const ended = board.phase === "ended";
  skip.disabled = stopped || ended;
  restart.disabled = requester.disabled = !stopped;
  agreements.forEach(button => {
    const accepted = board.agreed.includes(button.dataset.agree);
    button.disabled = !stopped || accepted;
    button.setAttribute("aria-pressed", String(accepted));
  });
  let message = labels[board.toPlay + "Turn"];
  if (board.consecutivePasses === 1) message += " " + labels.once;
  if (stopped) {
    message = labels.stopped;
    if (board.agreed.length) message += " " + labels[board.agreed[0] + "Agreed"];
  }
  status.textContent = ended ? labels.ended : message;
  points.forEach((button, index) => {
    const stone = board.intersections[index];
    const label = stone?.kind === "fill" ? labels.sketch : labels[stone?.color || "empty"];
    const mark = board.dead[index] ? " · " + labels.dead : "";
    const coordinate = "ABCDEFGHJ"[index % board.size] + (board.size - Math.floor(index / board.size));
    button.disabled = ended;
    button.setAttribute("aria-label", coordinate + " · " + label + mark);
    button.dataset.stone = stone?.kind === "fill" ? "sketch" : stone?.color || "";
    button.classList.toggle("dead", board.dead[index]);
  });
}

skip.addEventListener("click", () => draw(pass(board)));
agreements.forEach(button => button.addEventListener("click", () => draw(agree(board, button.dataset.agree))));
restart.addEventListener("click", () => draw(resume(board, requester.value)));
game.querySelector("[data-reset]").addEventListener("click", () => {
  requester.selectedIndex = 0;
  draw(createBoard());
});
draw(board);
game.hidden = false;
