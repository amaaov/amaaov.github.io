const SYNODIC_DAYS = 29.530588;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const LATITUDE = 55 * (Math.PI / 180);

export function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function unitNoise(value) {
  return (
    Math.sin(value * 1.7) * 0.5
    + Math.sin(value * 0.31 + 1.2) * 0.35
    + Math.sin(value * 4.1 + 0.4) * 0.15
  );
}

function dayOfYear(date) {
  const year = date.getUTCFullYear();
  const start = Date.UTC(year, 0, 0);
  return (Date.UTC(year, date.getUTCMonth(), date.getUTCDate()) - start) / 86_400_000;
}

function sunAltitude(date) {
  const declination = 23.44 * Math.sin((2 * Math.PI * (dayOfYear(date) - 81)) / 365) * (Math.PI / 180);
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60;
  const hourAngle = (hour - 12) * 15 * (Math.PI / 180);
  const sine = Math.sin(LATITUDE) * Math.sin(declination)
    + Math.cos(LATITUDE) * Math.cos(declination) * Math.cos(hourAngle);
  return Math.asin(clamp(sine, -1, 1));
}

function moonPhase(date) {
  const age = (date.getTime() - KNOWN_NEW_MOON) / 86_400_000;
  return ((age / SYNODIC_DAYS) % 1 + 1) % 1;
}

export function cosmologyWeather({ at = new Date(), elapsedSeconds = 0 } = {}) {
  const altitude = sunAltitude(at);
  const sun = clamp((altitude + 0.15) / (Math.PI / 2 + 0.15), 0, 1);
  const moon = 0.5 - 0.5 * Math.cos(2 * Math.PI * moonPhase(at));
  const sidereal = ((at.getTime() / 86_164_090) % 1 + 1) % 1;
  const moonHeight = clamp(0.5 + 0.5 * Math.sin((sidereal + moon) * 2 * Math.PI), 0, 1);
  const stars = clamp(1 - sun * 1.35, 0, 1);
  const swell = 0.5 + 0.5 * unitNoise(elapsedSeconds / 11 + sidereal * 6);
  const storm = clamp((1 - sun) * 0.35 + (1 - moonHeight) * 0.2 + swell * 0.55, 0, 1);
  const lowSignal = clamp(elapsedSeconds / 90 + storm * 0.28, 0, 1);
  return {
    sun,
    moon,
    moonHeight,
    stars,
    sidereal,
    storm,
    gravity: clamp(0.78 + sun * 0.42 - moon * 0.1 + storm * 0.16, 0.55, 1.55),
    windX: (unitNoise(elapsedSeconds / 7 + 0.4) * 0.04 + storm * 0.07) * (sidereal > 0.5 ? 1 : -1),
    windY: unitNoise(elapsedSeconds / 9 + 1.8) * 0.018 * storm,
    modulation: unitNoise(elapsedSeconds / 13) * 0.1 * (0.35 + storm),
    tempoBend: clamp(1 + unitNoise(elapsedSeconds / 17 + moon) * 0.08 * (0.4 + storm), 0.86, 1.16),
    feedback: clamp(storm * 0.55 + moon * 0.18 + lowSignal * 0.2, 0, 1),
    lowSignal,
    chaos: clamp(storm * 0.7 + stars * 0.2 + lowSignal * 0.25, 0, 1),
  };
}
