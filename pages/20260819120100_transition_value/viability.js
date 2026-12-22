const GRAVITY_OVER_LENGTH = 5.2;
const DIRECT_GAIN = { angle: 7.5, rate: 2.6 };
const FREEWHEEL_FLOOR = -0.8;
const IMPOSSIBLE_CEILING = 0.4;

export function invertedPendulumAcceleration(theta, control, gravityOverLength = GRAVITY_OVER_LENGTH) {
  return gravityOverLength * theta + control;
}

export function wantedControl(theta, omega, mode) {
  if (mode === "direct") {
    return -DIRECT_GAIN.angle * theta - DIRECT_GAIN.rate * omega;
  }
  if (mode === "freewheel") {
    return -6.5 * theta - 2.1 * omega;
  }
  return -1.5 * theta - 0.9 * omega;
}

export function applyAuthority(wanted, mode) {
  if (mode === "direct") {
    return wanted;
  }
  if (mode === "freewheel") {
    return Math.max(FREEWHEEL_FLOOR, wanted);
  }
  return Math.max(-IMPOSSIBLE_CEILING, Math.min(IMPOSSIBLE_CEILING, wanted));
}

export function stepLean({
  theta,
  omega,
  control,
  dt,
  gravityOverLength = GRAVITY_OVER_LENGTH,
}) {
  const alpha = invertedPendulumAcceleration(theta, control, gravityOverLength);
  return {
    theta: theta + omega * dt,
    omega: omega + alpha * dt,
  };
}

export function sameGeometryOppositeFuture(left, right, angleTolerance = 1e-9) {
  const sameLean = Math.abs(left.theta - right.theta) <= angleTolerance;
  const oppositeRate = left.omega * right.omega < 0;
  return sameLean && oppositeRate;
}

export const LEAN_LIMIT = 0.55;

export function staysInsideConstraint(state, mode, {
  dt = 0.04,
  horizon = 55,
  leanLimit = LEAN_LIMIT,
} = {}) {
  let current = { theta: state.theta, omega: state.omega };
  for (let step = 0; step < horizon; step += 1) {
    if (Math.abs(current.theta) >= leanLimit) {
      return false;
    }
    const control = applyAuthority(wantedControl(current.theta, current.omega, mode), mode);
    current = stepLean({ ...current, control, dt });
  }
  return Math.abs(current.theta) < leanLimit;
}

export function viableCorrection(state, mode, dt = 0.05, horizon = 40) {
  let current = { theta: state.theta, omega: state.omega };
  let inside = Math.abs(state.theta) < LEAN_LIMIT;
  let control = 0;
  for (let step = 0; step < horizon; step += 1) {
    control = applyAuthority(wantedControl(current.theta, current.omega, mode), mode);
    current = stepLean({ ...current, control, dt });
    inside &&= Math.abs(current.theta) < LEAN_LIMIT;
  }
  const nextAbsTheta = Math.abs(current.theta);
  return {
    control,
    next: current,
    nextAbsTheta,
    viable: inside && nextAbsTheta < Math.abs(state.theta),
  };
}
