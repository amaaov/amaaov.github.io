import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calendar } from "../restart.mjs";
import { boards, inspect } from "../../holding_topology_animator/rescue.mjs";

test("the ready phase agrees with every one-gap census row", () => {
  const file = new URL("../../../pages/20260819100800_grip_algebra/analysis/studies/recovery_phase.txt", import.meta.url);
  for (const row of readFileSync(file, "utf8").trim().split("\n")) {
    const [period, spacing, , , recurring, count, duration] = row.split(" ").map(Number);
    const actual = calendar(period, spacing, 0);
    assert.equal(actual.repeats, recurring > 0);
    assert.equal(actual.count * duration, actual.duration * count);
  }
});

test("tick-by-tick recovery matches every displayed spacing and possible residual", () => {
  for (let s = 1; s <= 62; s++) for (let r = 0; r < s; r++) {
    const catches = [];
    let left = r;
    for (let t = 0; catches.length < 6; t++) {
      if (left) left--;
      else if (t % 31) {
        catches.push(t);
        left = s - 1;
      }
    }
    assert.deepEqual(calendar(31, s, r).first, catches);
  }
});

test("minimum final misses equals the best reachable leaf at every decision", () => {
  function verify(board, moves) {
    const state = inspect(board, moves);
    if (moves.length === board.length) {
      assert.equal(state.live.length, 0);
      assert.equal(state.minimum, new Set(board.join("")).size - state.held.length);
    } else {
      const children = [...state.choices, ""].map(move => verify(board, [...moves, move]));
      assert.equal(state.minimum, Math.min(...children));
    }
    return state.minimum;
  }
  for (const board of Object.values(boards)) assert.equal(verify(board, []), 0);
});

test("an always blocked period cannot provide six catches", () => {
  assert.throws(() => calendar(1, 2, 0), RangeError);
});
