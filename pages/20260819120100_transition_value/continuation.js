export function oppositeRateFutures(present, leftRate, rightRate, dt) {
  return {
    left: present + leftRate * dt,
    right: present + rightRate * dt,
  };
}

const GRAVITY = 1.7;
const CATCH_HEIGHT = 0.42;
const FLOOR = 0.08;

function stepAirborneOnce(ball, dt, gravity) {
  return {
    y: ball.y + ball.v * dt - gravity * dt * dt / 2,
    v: ball.v - gravity * dt,
    held: false,
  };
}

export function stepAirborne(ball, dt, gravity = GRAVITY) {
  return stepAirborneOnce(ball, dt, gravity);
}

export function continuationKind(ball, {
  catchHeight = CATCH_HEIGHT,
  floor = FLOOR,
  gravity = GRAVITY,
  dt = 0.02,
  horizon = 90,
} = {}) {
  if (ball.y <= floor) return "drop";
  // Solve the descending crossing exactly, even when one step spans the apex.
  const speedSquared = ball.v ** 2 + 2 * gravity * (ball.y - catchHeight);
  if (speedSquared > 0) {
    const speed = Math.sqrt(speedSquared);
    const arrival = (ball.v + speed) / gravity;
    if (arrival >= 0 && arrival <= dt * horizon && speed <= 0.72) return "catch";
  }
  return stepAirborne(ball, dt * horizon, gravity).y <= floor ? "drop" : "pending";
}

export function throwVersusDrop() {
  return {
    sameHeight: {
      left: { y: 0.52, v: 0.38, held: false },
      right: { y: 0.52, v: -0.38, held: false },
    },
    unequalState: {
      throw: { y: 0.48, v: 0.08, held: false },
      drop: { y: 0.22, v: -1.35, held: false },
    },
  };
}
