import { sameVideoName } from "./hand-guide.mjs";
import { MAX_WINDOW, SAMPLE_RATE } from "./video-source.mjs";

function validFlight({ release, catchTime, object, releaseHand, catchHand, holdUntil } = {}, duration) {
  return Number.isFinite(release) && Number.isFinite(catchTime) &&
    release >= 0 && catchTime > release && catchTime <= duration + 0.05 &&
    [releaseHand, catchHand].every(side => side === undefined || side === "left" || side === "right") &&
    (holdUntil === undefined || (Number.isFinite(holdUntil) && holdUntil >= catchTime && holdUntil <= duration + 0.05)) &&
    Number.isSafeInteger(object) && object > 0;
}

function readEvidence(data, duration) {
  const evidence = new Map();
  if (!Array.isArray(data)) return evidence;
  for (const entry of data) {
    if (!Array.isArray(entry)) continue;
    const [frame, points] = entry;
    if (!Number.isSafeInteger(frame) || frame < 0 || frame > (duration + 0.05) * SAMPLE_RATE ||
      !Array.isArray(points) || points.length > 32) continue;
    evidence.set(frame, points.filter((point) => point && Number.isSafeInteger(point.id) &&
      [point.x, point.y].every((coordinate) => Number.isFinite(coordinate) && coordinate >= 0 && coordinate <= 1)));
  }
  return evidence;
}

export function readAnalysisReport(data, source, duration) {
  if (!sameVideoName(data?.source, source)) throw new Error("Choose an analysis report for this video.");
  const { start, end } = data.window ?? {};
  if (!(Number.isFinite(start) && Number.isFinite(end) && start >= 0 && end > start &&
    end <= duration + 0.05 && end - start <= MAX_WINDOW + 0.05) ||
    !Array.isArray(data.flights) || data.flights.length > 10_000 ||
    data.flights.some((flight) => !flight || !validFlight(flight, duration))) {
    throw new Error("Check the report’s object IDs, hand labels and times against this video.");
  }
  const objects = data.values?.objects;
  return {
    objects: Number.isInteger(objects) && objects >= 1 && objects <= 100 ? objects : undefined,
    window: { start, end: Math.min(end, duration) },
    handGuided: data.handGuided === true ||
      data.flights.some(({ source }) => source === "hand-guided" || source === "ring-estimated"),
    flights: data.flights,
    evidence: readEvidence(data.evidence, duration),
  };
}
