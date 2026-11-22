const CLOCK = /^(\d+)(?:\s*:\s*|\s+)(\d{1,2}(?:[.,]\d+)?)$/;
const DOTTED_CLOCK = /^(\d+)\.(\d{2})$/;
const MINUTES_AND_SECONDS = /^(\d+)\s*m(?:in(?:ute)?s?)?\s*(\d+(?:[.,]\d+)?)\s*s(?:ec(?:ond)?s?)?$/i;
const SECONDS = /^((?:\d+(?:[.,]\d+)?|[.,]\d+)(?:e[+-]?\d+)?)(?:\s*s(?:ec(?:ond)?s?)?)?$/i;

function decimal(text) {
  return Number(text.replace(",", "."));
}

export function parseDuration(value, { dottedClock = true } = {}) {
  const text = value.trim();
  const clock = CLOCK.exec(text) ?? MINUTES_AND_SECONDS.exec(text) ??
    (dottedClock ? DOTTED_CLOCK.exec(text) : null);

  let seconds;
  if (clock) {
    const remainder = decimal(clock[2]);
    if (remainder >= 60) return NaN;
    seconds = Number(clock[1]) * 60 + remainder;
  } else {
    const amount = SECONDS.exec(text);
    seconds = amount ? decimal(amount[1]) : NaN;
  }
  return seconds <= 1e9 ? seconds : NaN;
}
