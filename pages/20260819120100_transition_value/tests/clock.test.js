import assert from "node:assert/strict";
import test from "node:test";
import { advanceClock, createClock, stepClock, toggleClock } from "../clock.js";

test("a frozen clock keeps time still", () => {
  const frozen = createClock({ playing: false, time: 4 });
  assert.equal(advanceClock(frozen, 0.2).time, 4);
});

test("a playing clock advances and can be frozen", () => {
  const playing = createClock({ playing: true, time: 1 });
  const later = advanceClock(playing, 0.25);
  assert.equal(later.time, 1.25);
  assert.equal(toggleClock(later).playing, false);
});

test("step advances one beat while remaining frozen", () => {
  const frozen = createClock({ playing: false, time: 2 });
  const stepped = stepClock(frozen, 1);
  assert.equal(stepped.time, 3);
  assert.equal(stepped.playing, false);
});
