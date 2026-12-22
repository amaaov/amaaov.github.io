const SIDES = ["left", "right"];
const MAX_SAMPLE_GAP = 0.25;
const MAX_NEAREST_GAP = 0.10;

function validPoint(point) {
  return Array.isArray(point) && point.length === 2 &&
    point.every((coordinate) => Number.isFinite(coordinate) && coordinate >= 0 && coordinate <= 1);
}

export function sameVideoName(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  if (left === right) return true;
  const container = /\.(mov|mp4|m4v)$/i;
  return container.test(left) && container.test(right) && left.replace(container, "") === right.replace(container, "");
}

function rimDistance(dx, dy, center, estimate) {
  const [major, minor, rotation] = estimate;
  const direction = Math.atan2(dy, dx) - rotation;
  const edge = 1 / Math.hypot(Math.cos(direction) / major, Math.sin(direction) / minor);
  return Math.abs(center - edge);
}

export function handGuide(data) {
  if (!Array.isArray(data?.samples) || data.samples.length > 12_000) return undefined;
  const aspect = Number.isFinite(data.aspect) && data.aspect > 0 && data.aspect <= 5 ? data.aspect : 1;
  const radius = Number.isFinite(data.radius) && data.radius >= 0.02 && data.radius <= 0.12 ? data.radius : 0.06;
  const byTime = new Map();
  for (const sample of data.samples) {
    if (!Number.isFinite(sample?.time) || sample.time < 0 || sample.time > 86400) continue;
    const points = Object.fromEntries(SIDES.filter((side) => validPoint(sample[side])).map((side) => [side, sample[side]]));
    if (Object.keys(points).length) byTime.set(sample.time, { time: sample.time, ...points });
  }
  const samples = [...byTime.values()].sort((left, right) => left.time - right.time);
  if (samples.length < 2) return undefined;

  function at(time) {
    let low = 0;
    let high = samples.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (samples[middle].time < time) low = middle + 1;
      else high = middle;
    }
    const before = samples[low - 1];
    const after = samples[low];
    const points = [];
    for (const side of SIDES) {
      let point;
      const span = before && after ? after.time - before.time : Infinity;
      if (before?.[side] && after?.[side] && span <= MAX_SAMPLE_GAP) {
        const fraction = (time - before.time) / span;
        point = before[side].map((coordinate, index) => coordinate + (after[side][index] - coordinate) * fraction);
      } else {
        point = [after, before].filter((sample) => sample?.[side] && Math.abs(sample.time - time) <= MAX_NEAREST_GAP)
          .sort((left, right) => Math.abs(left.time - time) - Math.abs(right.time - time))[0]?.[side];
      }
      if (point) points.push({ side, x: point[0], y: point[1] });
    }
    return points;
  }

  function nearest(point) {
    const allowance = Math.min(0.047, Math.hypot((point.halfWidth ?? 0) * aspect, point.halfHeight ?? 0)) * 0.7;
    const [first, second] = at(point.time).map((hand) => {
      const dx = (hand.x - point.x) * aspect;
      const dy = hand.y - point.y;
      const centerDistance = Math.hypot(dx, dy);
      const distance = point.rim ? rimDistance(dx, dy, centerDistance, point.rim) : Math.max(0, centerDistance - allowance);
      return { ...hand, centerDistance, distance };
    }).sort((left, right) => left.distance - right.distance || left.centerDistance - right.centerDistance);
    if (!first) return undefined;
    return {
      ...first,
      side: second && (point.rim ? second.distance - first.distance : Math.abs(second.centerDistance - first.centerDistance)) < 0.012
        ? undefined : first.side,
    };
  }

  return { at, nearest, radius, start: samples[0].time, end: samples.at(-1).time };
}

export function flightEvidenceFrames(frames, flights, sampleRate) {
  const byObject = new Map();
  for (const flight of flights) {
    const id = flight.trackingId ?? flight.object;
    const reference = byObject.get(id) ?? [];
    reference.push(flight);
    byObject.set(id, reference);
  }
  const evidence = new Map();
  for (const [frame, observations] of frames) {
    const time = frame / sampleRate;
    const margin = 0.5 / sampleRate;
    const accepted = observations.filter(({ id }) => byObject.get(id)?.some(({ release, catchTime }) =>
      release - margin <= time && time <= catchTime + margin));
    if (accepted.length) evidence.set(frame, accepted);
  }
  return evidence;
}
