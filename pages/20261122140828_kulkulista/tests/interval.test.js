import assert from "node:assert/strict";
import test from "node:test";
import { agree, areaCount, createBoard, pass, place, resume } from "../interval.js";

test("a placement during play is a move and changes who is to play", () => {
  const afterBlack = place(createBoard(9), 4, 4);
  assert.equal(afterBlack.intersections[40].color, "black");
  assert.equal(afterBlack.intersections[40].kind, "move");
  assert.equal(afterBlack.toPlay, "white");
  assert.equal(afterBlack.consecutivePasses, 0);
});

test("two consecutive passes stop the game", () => {
  const stopped = pass(pass(createBoard(9)));
  assert.equal(stopped.phase, "stopped");
  assert.equal(stopped.consecutivePasses, 2);
  assert.equal(stopped.toPlay, "black");
});

test("an empty point after stopping takes a confirmation stone and leaves the turn unchanged", () => {
  const stopped = pass(pass(place(createBoard(9), 0, 0)));
  const filled = place(stopped, 1, 1);
  assert.equal(filled.phase, "stopped");
  assert.equal(filled.toPlay, stopped.toPlay);
  assert.equal(filled.intersections[10].kind, "fill");
  assert.equal(filled.intersections[10].color, stopped.toPlay);
});

test("a stone after stopping can be marked dead and unmarked", () => {
  const stopped = pass(pass(place(createBoard(9), 2, 2)));
  const marked = place(stopped, 2, 2);
  assert.equal(marked.dead[20], true);
  const unmarked = place(marked, 2, 2);
  assert.equal(unmarked.dead[20], false);
});

test("resume restores the stopped position and gives the move to the requester's opponent", () => {
  const stopped = pass(pass(place(createBoard(9), 3, 3)));
  const filled = place(stopped, 8, 8);
  const marked = place(filled, 3, 3);
  const resumed = resume(marked);
  assert.equal(stopped.toPlay, "white");
  assert.equal(resumed.phase, "play");
  assert.equal(resumed.consecutivePasses, 0);
  assert.equal(resumed.toPlay, "black");
  assert.equal(resumed.intersections[80], null);
  assert.equal(resumed.dead[30], false);
  assert.equal(resumed.intersections[30].kind, "move");
  const untouched = createBoard(9);
  assert.equal(resume(untouched).phase, "play");
  assert.equal(resume(untouched).toPlay, "black");
});

test("two passes from an empty board resume with white to play", () => {
  const resumed = resume(pass(pass(createBoard(9))));
  assert.equal(resumed.toPlay, "white");
  assert.equal(resumed.phase, "play");
});

test("area count gives an empty region to one surrounding color and leaves a shared empty unowned", () => {
  const blackCorner = place(createBoard(2), 0, 0);
  assert.deepEqual(areaCount(blackCorner), { black: 4, white: 0 });
  const both = place(blackCorner, 1, 0);
  assert.deepEqual(areaCount(both), { black: 1, white: 1 });
});

test("either player can request resumption regardless of the previous turn", () => {
  const stopped = pass(pass(createBoard()));
  assert.equal(resume(stopped, "white").toPlay, "black");
  assert.equal(resume(stopped, "black").toPlay, "white");
});

test("both players must agree to the same position before the game ends", () => {
  const stopped = pass(pass(createBoard()));
  const first = agree(stopped, "white");
  assert.equal(agree(first, "white").phase, "stopped");
  const revised = place(first, 1, 1);
  assert.equal(agree(revised, "black").phase, "stopped");
  assert.equal(agree(pass(pass(resume(first, "black"))), "black").phase, "stopped");
  const ended = agree(first, "black");
  assert.equal(ended.phase, "ended");
  assert.equal(place(ended, 0, 0), ended);
  assert.equal(resume(ended, "white"), ended);
});

test("a second tap erases a temporary sketch without marking an empty point dead", () => {
  const stopped = pass(pass(createBoard()));
  const restored = place(place(stopped, 0, 0), 0, 0);
  assert.deepEqual(restored, stopped);
});
