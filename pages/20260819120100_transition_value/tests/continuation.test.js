import assert from "node:assert/strict";
import test from "node:test";
import { occupancyState } from "../holding.js";
import { objectRelation, relationPresence } from "../../20260819100800_grip_algebra/object_relation.js";
import {
  continuationKind,
  oppositeRateFutures,
  stepAirborne,
  throwVersusDrop,
} from "../continuation.js";

test("identical present with opposite rates yields unequal futures", () => {
  const present = 0.2;
  const futures = oppositeRateFutures(present, -0.4, 0.4, 0.1);
  assert.ok(futures.left < present);
  assert.ok(futures.right > present);
});

test("a rising and a falling object at one height keep the same occupancy", () => {
  const twins = throwVersusDrop().sameHeight;
  assert.equal(occupancyState([twins.left.held, twins.right.held]), "α");
  assert.equal(twins.left.y, twins.right.y);
  assert.ok(twins.left.v * twins.right.v < 0);
});

test("throw and drop share unheld occupancy and split lease from abandonment", () => {
  const pair = throwVersusDrop().unequalState;
  assert.equal(occupancyState([pair.throw.held, pair.drop.held]), "α");
  assert.equal(objectRelation({
    retained: pair.throw.held,
    returnDue: continuationKind(pair.throw) === "catch",
  }), "leased");
  assert.equal(objectRelation({
    retained: pair.drop.held,
    returnDue: continuationKind(pair.drop) === "catch",
  }), "abandoned");
  assert.deepEqual(relationPresence([
    objectRelation({
      retained: pair.throw.held,
      returnDue: continuationKind(pair.throw) === "catch",
    }),
    objectRelation({
      retained: pair.drop.held,
      returnDue: continuationKind(pair.drop) === "catch",
    }),
  ]), {
    tained: false,
    leased: true,
    dropped: true,
  });
});

test("airborne step preserves opposite futures from a shared height", () => {
  const left = stepAirborne({ y: 0.5, v: 0.4, held: false }, 0.05);
  const right = stepAirborne({ y: 0.5, v: -0.4, held: false }, 0.05);
  assert.ok(left.y > 0.5);
  assert.ok(right.y < 0.5);
});

test("a truncated flight offers no evidence of a catch", () => {
  assert.equal(continuationKind({ y: 3, v: 1 }, { horizon: 1 }), "pending");
});

test("gravity gives equal arrival speed to equal and opposite launches at one height", () => {
  for (const v of [-0.38, 0.38]) {
    const ball = { y: 0.52, v };
    assert.equal(continuationKind(ball, { dt: 0.2 }), "catch");
    assert.equal(continuationKind(ball, { dt: 0.005, horizon: 200 }), "catch");
  }
});
