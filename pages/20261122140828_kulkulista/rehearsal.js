const room = document.querySelector("#room");
const tones = [...room.querySelectorAll("[data-tone]")];
const meters = [...room.querySelectorAll("meter")];
const result = room.querySelector("output");
let passes = 0;

function mix(index) {
  passes = index === undefined ? 0 : passes + 1;
  meters.forEach((meter, band) => {
    if (!passes) meter.value = 1;
    else if (index === band) meter.value *= 2;
    meter.parentNode.style.setProperty("--level", meter.value / 8);
    meter.nextElementSibling.textContent = meter.value;
    tones[band].disabled = passes === 3;
  });
  const balanced = meters.every(meter => meter.value === 2);
  const label = passes < 3 ? "next" : balanced ? "win" : "loss";
  result.textContent = passes + " / 3 · " + result.dataset[label];
}

tones.forEach((button, index) => button.addEventListener("click", () => mix(index)));
room.querySelector("[data-reset]").addEventListener("click", () => mix());
const listen = room.querySelector("[data-listen]");
let context;
if (window.AudioContext) {
  listen.hidden = false;
  listen.addEventListener("click", async () => {
    listen.disabled = true;
    try {
      context ??= new AudioContext();
      await context.resume();
      const start = context.currentTime;
      meters.forEach((meter, index) => {
        const oscillator = context.createOscillator();
        oscillator.frequency.value = [196, 247, 294][index];
        const gain = context.createGain();
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.018 * meter.value, start + 0.06);
        gain.gain.linearRampToValueAtTime(0, start + 1.1);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 1.1);
      });
      setTimeout(() => { listen.disabled = false; }, 1150);
    } catch {
      listen.textContent = listen.dataset.unavailable;
    }
  });
}
mix();
room.hidden = false;

const notice = document.querySelector("#notice");
const actions = [...notice.querySelectorAll("[data-action]")];
const report = notice.querySelector("output");
const tickets = notice.querySelectorAll(".tickets strong");
let rehearsals, printed, asked, arranged, notified;

function update(action) {
  switch (action) {
    case "rehearse": rehearsals++; break;
    case "print": printed = true; break;
    case "ask": asked = true; break;
    case "arrange": arranged = true; break;
    case "notify": notified = true; break;
    default:
      rehearsals = 0;
      printed = asked = arranged = notified = false;
  }
  const done = arranged && (!printed || notified);
  const allowed = {
    rehearse: !asked && rehearsals < 5,
    print: !printed && !asked,
    ask: !asked,
    arrange: asked && !arranged,
    notify: arranged && printed && !notified,
  };
  actions.forEach(button => { button.disabled = !allowed[button.dataset.action]; });
  tickets[0].textContent = rehearsals + " / 5";
  tickets[1].textContent = asked ? report.dataset.no : "−";
  tickets[2].textContent = done ? report.dataset.her : printed ? report.dataset.him : "−";
  tickets[2].classList.toggle("stale", printed && !notified);
  const message = done ? "ready" : action || "start";
  report.textContent = report.dataset[message].replace("#", rehearsals);
}

actions.forEach(button => button.addEventListener("click", () => update(button.dataset.action)));
notice.querySelector("[data-reset]").addEventListener("click", () => update());
update();
notice.hidden = false;
