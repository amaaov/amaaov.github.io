import { calendar } from "./restart.mjs";

const panel = document.querySelector("#restart");
const spacing = panel.querySelector("#spacing");
const pause = panel.querySelector("#pause");

function preview(target, result) {
  const { first, wait, repeats, count, duration } = result;
  const when = wait === undefined ? "No waits." : repeats
    ? "First wait at " + wait + ", then every " + duration + " ticks."
    : "First wait at " + wait + ". No further waits.";
  target.querySelector("strong").textContent = first.join(" · ");
  target.querySelector("span").textContent = when + " Steady rate " + count + "/" + duration + " catches per tick.";
}

function update() {
  const s = spacing.valueAsNumber;
  const d = pause.valueAsNumber;
  const left = Math.max(0, s - 1 - d);
  spacing.nextElementSibling.textContent = s;
  pause.nextElementSibling.textContent = d;
  panel.querySelector("#residual").textContent = "Recovery left " + left + " ticks";
  preview(panel.querySelector("#carry"), calendar(31, s, left));
  preview(panel.querySelector("#ready"), calendar(31, s, 0));
}

panel.addEventListener("input", update);
update();
