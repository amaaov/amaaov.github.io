import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { calculateHolding } from "../calculator.mjs";

const beatSeconds = 0.4;
const ticksPerBeat = 1000;
const states = ["k", "ak", "a"];
const close = (actual, expected, key) => assert.ok(Math.abs(actual - expected) < 1e-8, `${key}: ${actual} != ${expected}`);

function protocolsFromReference() {
  const csv = readFileSync(new URL("../../../pages/20260819100800_grip_algebra/analysis/siteswap_protocols.csv", import.meta.url), "utf8");
  const groups = new Map();
  for (const row of csv.trim().split(/\r?\n/).slice(1)) {
    const [scenario, notation, , , period, objects, , , , , beat, hand, , kind, , height, target] =
      row.match(/"(?:[^"]|"")*"|[^,]+|(?<=,)(?=,)|(?<=,)(?=$)/g);
    if (!groups.has(scenario)) {
      groups.set(scenario, { siteswap: notation.replace(/^"|"$/g, ""), period: Number(period), objects: Number(objects), packets: [] });
    }
    if (kind !== "empty") {
      groups.get(scenario).packets.push({ beat: Number(beat), height: Number(height), hold: kind === "hold", crossing: hand !== target });
    }
  }
  return [...groups.values()];
}

const protocols = [
  ...protocolsFromReference(),
  { siteswap: "(4x,2x)", period: 2, objects: 3, packets: [
    { beat: 0, height: 4, crossing: true },
    { beat: 0, height: 2, crossing: true },
  ] },
  { siteswap: "(0,5)!(5,0)!(0,5)!(1,0)!", period: 4, objects: 4, packets: [
    { beat: 0, height: 5 }, { beat: 1, height: 5 }, { beat: 2, height: 5 }, { beat: 3, height: 1 },
  ] },
  { siteswap: "555001[22]2[23]", period: 9, objects: 3, packets: [
    { beat: 0, height: 5 }, { beat: 1, height: 5 }, { beat: 2, height: 5 }, { beat: 5, height: 1 },
    { beat: 6, height: 2, hold: true }, { beat: 6, height: 2, hold: true }, { beat: 7, height: 2, hold: true },
    { beat: 8, height: 2, hold: true }, { beat: 8, height: 3 },
  ] },
];

function reference({ period, objects, packets }, dwellPercent, holdTwos, from, to) {
  const flights = packets.filter((packet) => !holdTwos || !packet.hold).map((packet) => {
    const uniform = packet.height * ticksPerBeat - 20 * dwellPercent;
    const shortPass = packet.height === 1 || (packet.height === 2 && packet.crossing);
    return { start: packet.beat * ticksPerBeat, length: shortPass ? Math.max(50, uniform) : uniform };
  });
  const periodTicks = period * ticksPerBeat;
  const repeated = [];
  const endpoints = new Set([from, to]);
  const earliestCycle = Math.floor((from - Math.max(0, ...flights.map(({ length }) => length))) / periodTicks) - 1;
  for (let cycle = earliestCycle; cycle <= Math.floor(to / periodTicks); cycle++) {
    for (const flight of flights) {
      const start = cycle * periodTicks + flight.start;
      const end = start + flight.length;
      if (start <= to && end >= from) repeated.push({ start, end });
      if (start > from && start < to) endpoints.add(start);
      if (end > from && end < to) endpoints.add(end);
    }
  }
  const histogram = Array(objects + 1).fill(0);
  const ordered = [...endpoints].sort((left, right) => left - right);
  const runs = [];
  for (const [index, start] of ordered.slice(0, -1).entries()) {
    const end = ordered[index + 1];
    const midpoint = (start + end) / 2;
    const unheld = repeated.filter((flight) => flight.start <= midpoint && midpoint < flight.end).length;
    histogram[unheld] += end - start;
    const state = unheld === 0 ? "k" : unheld === objects ? "a" : "ak";
    if (runs.at(-1)?.state === state) runs.at(-1).length += end - start;
    else runs.push({ state, length: end - start });
  }
  return {
    catches: repeated.filter((flight) => flight.end > from && flight.end <= to).length,
    histogram,
    runs,
    flights: flights.map(({ length }) => length),
  };
}

for (const protocol of protocols) {
  test(`${protocol.siteswap} agrees with independent event intervals and conservation identities`, () => {
    const { siteswap, packets, period, objects } = protocol;
    assert.equal(packets.reduce((sum, { height }) => sum + height, 0) / period, objects);
    for (const holdTwos of [true, false]) {
      for (const dwellPercent of [0, 25, 47.5, 50, 82, 97.5, 100]) {
        for (const [from, to] of [[0, period * ticksPerBeat], [73, 3246], [1000, 6000]]) {
          const expected = reference(protocol, dwellPercent, holdTwos, from, to);
          const span = to - from;
          const duration = span * beatSeconds / ticksPerBeat;
          const { values, analysis, mismatches } = calculateHolding({
            siteswap, holdTwos, tempo: 150, dwellPercent, duration, phase: from / ticksPerBeat,
          });
          const label = `${siteswap} · ${dwellPercent}% · ${holdTwos} · ${from}..${to}`;
          assert.deepEqual(mismatches, [], label);
          assert.equal(values.objects, objects, label);
          assert.equal(values.catches, expected.catches, label);
          close(values.catchesPerMinute, 150 * expected.flights.length / period, label);
          close(values.windowCatchesPerMinute, 60 * expected.catches / duration, label);
          assert.equal(values.minimum, expected.histogram.findIndex(Boolean), label);
          assert.equal(values.maximum, expected.histogram.findLastIndex(Boolean), label);
          close(values.average, expected.histogram.reduce((sum, ticks, count) => sum + ticks * count, 0) / span, label);
          close(values.heldPercent, 100 * expected.histogram.reduce((sum, ticks, count) =>
            sum + ticks * (objects - count), 0) / (objects * span), label);
          expected.histogram.forEach((ticks, count) => close(analysis.distribution[count], ticks / span, label));
          for (const state of states) {
            const runs = expected.runs.filter((run) => run.state === state);
            assert.equal(analysis.bouts[state].count, runs.length, label);
            close(analysis.bouts[state].longest, Math.max(0, ...runs.map(({ length }) => length)) * beatSeconds / ticksPerBeat, label);
            close(values[state], runs.reduce((sum, { length }) => sum + length, 0) * beatSeconds / ticksPerBeat, label);
          }
          const flightSum = expected.flights.reduce((sum, flight) => sum + flight, 0);
          if (expected.flights.length) {
            close(values.shortestFlight, Math.min(...expected.flights) * beatSeconds / ticksPerBeat, label);
            close(values.averageFlight, flightSum / expected.flights.length * beatSeconds / ticksPerBeat, label);
            close(values.longestFlight, Math.max(...expected.flights) * beatSeconds / ticksPerBeat, label);
          } else {
            assert.equal(values.averageFlight, undefined, label);
          }
          if (from === 0 && span === period * ticksPerBeat) {
            close(values.average, flightSum / span, label);
          }
        }
      }
    }
  });
}

test("Shannon's uniform relation holds for alternating cascades", () => {
  for (const siteswap of ["3", "5", "7"]) {
    const { values } = calculateHolding({ siteswap, tempo: 150, dwellPercent: 67 });
    const vacant = 2 * beatSeconds - values.dwell;
    close((values.averageFlight + values.dwell) / (vacant + values.dwell), values.objects / 2, siteswap);
  }
});

test("a dropping episode is outside the fixed-object model", () => {
  for (const siteswap of ["2-", "0+", "(2,4-)", "[2-2]", "55500+552-"]) {
    assert.throws(() => calculateHolding({ siteswap }), /additions and drops.*animator/i, siteswap);
  }
  for (const siteswap of ["76", "52", "0"]) {
    assert.throws(() => calculateHolding({ siteswap }), /positive integer|landing|no prop|repeat/i, siteswap);
  }
});
