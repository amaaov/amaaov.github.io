function trajectory(points, start, end) {
  const first = points[start];
  const last = points[end];
  const duration = last.time - first.time;
  if (duration < 0.27 || duration > 1.45) return;
  const count = end - start + 1;
  if (count < Math.max(7, duration * 13)) return;
  let sumT = 0, sumTT = 0, sumTTT = 0, sumTTTT = 0;
  let sumX = 0, sumXT = 0, sumY = 0, sumYT = 0, sumYTT = 0;
  for (let index = start; index <= end; index++) {
    const { time, x, y } = points[index];
    const t = (time - first.time) / duration - 0.5;
    const tt = t * t;
    sumT += t;
    sumTT += tt;
    sumTTT += tt * t;
    sumTTTT += tt * tt;
    sumX += x;
    sumXT += x * t;
    sumY += y;
    sumYT += y * t;
    sumYTT += y * tt;
  }
  const variance = sumTT - sumT ** 2 / count;
  const covariance = sumTTT - sumT * sumTT / count;
  const quadraticVariance = sumTTTT - sumTT ** 2 / count;
  const verticalSlope = sumYT - sumY * sumT / count;
  const verticalCurve = sumYTT - sumY * sumTT / count;
  const curve = (verticalCurve * variance - verticalSlope * covariance) / (quadraticVariance * variance - covariance ** 2);
  const slope = (verticalSlope - curve * covariance) / variance;
  const apex = -slope / (2 * curve);
  const rise = curve * Math.min((apex + 0.5) ** 2, (0.5 - apex) ** 2);
  if (curve / duration ** 2 < 0.23 || curve / duration ** 2 > 12 ||
    Math.abs(apex) > 0.27 || !(rise >= 0.012)) return;
  const height = (sumY - slope * sumT - curve * sumTT) / count;
  const velocityX = (sumXT - sumX * sumT / count) / variance;
  const middleX = (sumX - velocityX * sumT) / count;
  let errorY = 0;
  let errorX = 0;
  for (let index = start; index <= end; index++) {
    const { time, x, y } = points[index];
    const t = (time - first.time) / duration - 0.5;
    errorY += (y - height - slope * t - curve * t * t) ** 2;
    errorX += (x - middleX - velocityX * t) ** 2;
  }
  const verticalError = Math.sqrt(errorY / count);
  const horizontalError = Math.sqrt(errorX / count);
  if (verticalError > Math.min(0.026, 0.004 + rise * 0.42) || horizontalError > 0.055) return;
  const score = duration * (1 - verticalError * 9 - horizontalError * 3);
  return {
    release: first.time, catchTime: last.time, apexTime: first.time + duration * (0.5 + apex),
    apexX: middleX + velocityX * apex, apexY: height + slope * apex + curve * apex * apex,
    velocity: velocityX / duration, score,
  };
}

function handContacts(contacts, start, end, radius) {
  const release = contacts[start];
  const caught = contacts[end];
  if (!release || !caught || release.distance > radius || caught.distance > radius) return;
  const duration = end - start;
  const away = [0.35, 0.5, 0.65].map((fraction) => contacts[start + Math.round(duration * fraction)]);
  if (away.filter((hand) => hand && hand.centerDistance > radius * 1.3).length < 2) return;
  return {
    releaseHand: release.side, catchHand: caught.side,
    contactError: (release.distance + caught.distance) / radius,
  };
}

function observedHold(points, nearby, end, side, radius) {
  if (!side) return undefined;
  let last = points[end].time;
  let matches = 0;
  for (let index = end + 1; index < points.length; index++) {
    const time = points[index].time;
    if (time - last > 0.10) break;
    const hand = nearby[index];
    if (hand && (hand.distance > radius || (hand.side && hand.side !== side))) break;
    if (hand?.side !== side || hand.distance > radius * 0.8) continue;
    last = time;
    matches++;
  }
  return matches >= 2 ? last : undefined;
}

function trackFlights(track, { apexLimit, hands, ring, shape }) {
  const { points } = track;
  const candidates = [];
  const nearby = hands && points.map((point) => hands.nearest(point));
  const ball = shape === "compact" && hands;
  const stride = ball ? 1 : 2;
  const carried = [0];
  if (ball) {
    for (let i = 1; i < points.length; i++) {
      const dt = points[i].time - points[i-1].time;
      const near = nearby[i]?.distance < hands.radius * 0.8 && nearby[i-1]?.distance < hands.radius * 0.8;
      carried.push(carried[i-1] + (near ? dt : 0));
    }
  }
  for (let start = 0; start + 6 < points.length; start += stride) {
    if (ball && !(nearby[start]?.distance <= hands.radius)) continue;
    for (let end = start + 6; end < points.length; end += stride) {
      if (points[end].time - points[start].time > 1.45) break;
      if (ball && !(nearby[end]?.distance <= hands.radius)) continue;
      const fit = trajectory(points, start, end);
      if (!fit || fit.apexY > apexLimit) continue;
      const rotating = shape === "end";
      if (rotating && hands) {
        const hand = nearby[Math.round((start + end) / 2)];
        if (!hand || fit.apexY > hand.y - hands.radius) continue;
      }
      const contacts = !rotating && nearby && handContacts(nearby, start, end, hands.radius);
      if (hands && !contacts && !ring && !rotating) continue;
      const contactQuality = ring ? 1 : contacts ? 1 - contacts.contactError * 0.30 : 1;
      const source = rotating ? "end-estimated" : contacts ? "hand-guided" : ring ? "ring-estimated" : "estimated";
      // Extending a fitted parabola through a hand must not earn extra flight time.
      const score = ball ? fit.score - 1.4 * (carried[end] - carried[start]) : fit.score * contactQuality;
      if (score > 0) candidates.push({ ...fit, ...contacts, score, object: track.id, source, endIndex: end });
    }
  }
  const selected = [];
  for (const candidate of candidates.sort((left, right) => right.score - left.score)) {
    if (selected.some((other) => Math.min(candidate.catchTime, other.catchTime) -
      Math.max(candidate.release, other.release) > 0)) continue;
    if (nearby) candidate.holdUntil = observedHold(points, nearby, candidate.endIndex, candidate.catchHand, hands.radius);
    selected.push(candidate);
  }
  return selected;
}

export function findFlights(tracks, { minimumFlight = 0.27, apexLimit = 1, hands, ring = false, shape } = {}, onFiltered) {
  const candidates = tracks.flatMap((track) => trackFlights(track, { apexLimit, hands, ring, shape })).sort((left, right) => right.score - left.score);
  const accepted = [];
  for (const candidate of candidates) {
    if (accepted.some((other) => Math.abs(candidate.apexTime - other.apexTime) < 0.09 &&
      Math.abs(candidate.velocity - other.velocity) < 0.12 &&
      Math.hypot(candidate.apexX - other.apexX, candidate.apexY - other.apexY) < 0.022)) continue;
    accepted.push(candidate);
  }
  const flights = accepted.filter(flight => flight.catchTime - flight.release >= minimumFlight);
  onFiltered?.(accepted.length - flights.length);
  return flights.sort((a, b) => a.release - b.release).map(candidate => {
    const { release, catchTime, object, source, releaseHand, catchHand, holdUntil } = candidate;
    return { release, catchTime, object, source, ...(source === "hand-guided" ? { releaseHand, catchHand, holdUntil } : {}) };
  });
}
