import assert from "node:assert/strict";
import test from "node:test";
import {
  applyAuthority,
  invertedPendulumAcceleration,
  sameGeometryOppositeFuture,
  staysInsideConstraint,
  stepLean,
  viableCorrection,
} from "../viability.js";

test("upright deviation accelerates away without control", () => {
  const alpha = invertedPendulumAcceleration(0.1, 0, 5.2);
  assert.ok(alpha > 0);
});

test("identical lean with opposite angular velocity is not the same process", () => {
  const recovering = { theta: 0.12, omega: -0.4 };
  const falling = { theta: 0.12, omega: 0.4 };
  assert.equal(sameGeometryOppositeFuture(recovering, falling), true);
  const nextRecover = stepLean({ ...recovering, control: 0, dt: 0.05, gravityOverLength: 5.2 });
  const nextFall = stepLean({ ...falling, control: 0, dt: 0.05, gravityOverLength: 5.2 });
  assert.ok(Math.abs(nextRecover.theta) < Math.abs(nextFall.theta));
});

test("same lean and opposite rate can sit on different sides of the constraint", () => {
  const recovering = { theta: 0.22, omega: -0.55 };
  const falling = { theta: 0.22, omega: 0.85 };
  assert.equal(staysInsideConstraint(recovering, "impossible"), true);
  assert.equal(staysInsideConstraint(falling, "impossible"), false);
});

test("brakeless freewheel removes strong negative wheel torque", () => {
  assert.equal(applyAuthority(-6, "direct"), -6);
  assert.ok(applyAuthority(-6, "freewheel") > -6);
  assert.ok(Math.abs(applyAuthority(-6, "impossible")) < Math.abs(applyAuthority(-6, "freewheel")));
});

test("a correction is viable when the next lean is smaller", () => {
  const state = { theta: 0.18, omega: 0.05 };
  const direct = viableCorrection(state, "direct");
  const impossible = viableCorrection(state, "impossible");
  assert.equal(direct.viable, true);
  assert.ok(direct.nextAbsTheta < Math.abs(state.theta));
  assert.equal(impossible.viable, false);
});

test("a smaller terminal lean cannot undo an earlier boundary crossing", () => {
  const state = { theta: 0.5, omega: 2 };
  assert.equal(viableCorrection(state, "direct").viable, false);
});
