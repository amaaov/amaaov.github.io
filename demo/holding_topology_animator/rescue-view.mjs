import { boards, inspect } from "./rescue.mjs";

const board = document.querySelector("#rescue");
const select = board.querySelector("select");
const moves = [];
const ru = document.documentElement.lang === "ru";
const words = ru
  ? ["В руках", "Ещё можно поймать", "Упало", "Минимум потерь к концу"]
  : ["Held", "Still in play and free", "Dropped", "Minimum final misses"];
const [undo, reset] = board.querySelectorAll("[data-history]");
const actions = board.querySelectorAll("[data-move]");

function draw() {
  const slots = boards[select.value];
  const { sign, choices, held, live, dropped, minimum } = inspect(slots, moves);
  const row = board.querySelector("ol");
  row.replaceChildren();
  slots.forEach((slot, i) => {
    const item = document.createElement("li");
    item.textContent = [...slot].join(" / ");
    if (i === moves.length) item.setAttribute("aria-current", "step");
    const result = document.createElement("strong");
    result.textContent = i < moves.length ? moves[i] || (ru ? "Пропуск" : "Wait")
      : i === moves.length ? (ru ? "Сейчас" : "Now") : "…";
    item.append(result);
    row.append(item);
  });
  const loss = dropped.length ? " (" + dropped.join(", ") + ")" : "";
  board.querySelector("output").textContent = [
    sign, words[0] + " " + (held.join(", ") || "—"), words[1] + " " + (live.join(", ") || "—"),
    words[2] + " " + dropped.length + loss, words[3] + " " + minimum,
  ].join(" · ");
  for (const button of actions) {
    button.disabled = button.dataset.move ? !choices.includes(button.dataset.move) : moves.length === slots.length;
  }
  undo.disabled = reset.disabled = !moves.length;
}

for (const button of actions) {
  button.onclick = () => {
    moves.push(button.dataset.move);
    draw();
    if (button.disabled) ([...actions].find(b => !b.disabled) || undo).focus({ preventScroll: true });
  };
}
undo.onclick = () => {
  moves.pop();
  draw();
  if (undo.disabled) select.focus({ preventScroll: true });
};
select.onchange = reset.onclick = () => {
  moves.length = 0;
  draw();
  select.focus({ preventScroll: true });
};
draw();
