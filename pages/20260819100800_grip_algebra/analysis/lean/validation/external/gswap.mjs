import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";

export function loadGswap(directory) {
  // The headless engine only uses jQuery for shallow copies of vectors.
  const context = createContext({ $: { extend: Object.assign } });
  for (const file of ["Pattern", "Prop", "Juggler"]) {
    runInContext(readFileSync(join(directory, "js", file + ".js"), "utf8"), context);
  }
  return context;
}

function motion(siteswap, hand) {
  const center = { x: hand ? 1 : -1, y: 1, z: 0 };
  const rotation = { x: 0, y: 0, z: 0 };
  return {
    siteswap, dwellDuration: 0.5, bounces: 0,
    dwellPath: { type: "circular", center, radius: 0.1, thetaThrow: 0, thetaCatch: 1, ccw: false },
    rotations: rotation, catchRotation: rotation, throwRotation: rotation,
  };
}

export function animate(engine, source, substeps = 1) {
  const sync = source.startsWith("(");
  const pairs = sync ? [source.slice(1, -1).split(",")] : [...source].map(h => [h, h]);
  const pattern = { beatDuration: 1, sync, throws: pairs.map(pair => pair.map(motion)) };
  const props = Array.from({ length: 6 }, () => ({ radius: 0.05, C: 0.5, type: "ball" }));
  const juggler = new engine.Juggler(pattern, props);
  juggler.init();
  const count = juggler.props.length;
  const held = Array(count).fill(null);
  const releases = [];
  const trace = [];
  // Observe the actual branches taken by update(), including the catch step.
  for (const [id, prop] of juggler.props.entries()) {
    const move = prop.updatePosition;
    prop.updatePosition = function (dt) {
      held[id] = false;
      return move.call(this, dt);
    };
  }
  for (const name of ["interpolateDwellPath", "getNextThrow"]) {
    const action = juggler[name];
    juggler[name] = function (prop) {
      held[this.props.indexOf(prop)] = true;
      return action.call(this, prop);
    };
  }
  // Start after all initial props have entered the pattern. Find a labelled return.
  const seen = new Map();
  for (let step = 1; step <= 8 * 256; step++) {
    for (let i = 0; i < substeps; i++) juggler.update(1 / (8 * substeps));
    if (step < 8 * 12 + 5 || step % 2 !== 1) continue;
    const beat = Math.floor(juggler.juggleTime);
    if (step % 8 === 5) {
      const key = JSON.stringify([juggler.throwCounter % pairs.length, ...juggler.props.map(p =>
        [p.throwHand, p.throwIndex, p.throwTime - beat, p.catchTime - beat])]);
      if (seen.has(key)) {
        const start = seen.get(key);
        const period = beat - start;
        const cycle = releases.filter(r => r.beat >= start);
        const rows = cycle.map(({ id, beat, height, hand }, index) => {
          const next = cycle.slice(index + 1).find(r => r.id === id) ?? cycle.find(r => r.id === id);
          return [id, beat - start, height, hand, next.hand, 0];
        });
        return { count, period, rows, trace: trace.slice(-period * 4) };
      }
      seen.set(key, beat);
      for (const [id, prop] of juggler.props.entries()) {
        if (prop.throwTime === beat + 0.5) {
          releases.push({ id, beat, height: prop.catchTime - beat, hand: prop.throwHand });
        }
      }
    }
    assert.ok(held.every(value => value !== null), source);
    assert.ok(juggler.props.every(p => Object.values(p.position).every(Number.isFinite)), source);
    trace.push([...held]);
  }
  throw new Error("No labelled return for " + source);
}
