export const GRAVITY = 9.81;
const TOLERANCE = 1e-9;

export function apexFor(flightSeconds) {
  return GRAVITY * flightSeconds ** 2 / 8;
}

export function longestFlight(shape) {
  return shape.flights.length ? Math.max(...shape.flights) : undefined;
}

export function flightFromHeight(height) {
  return height === undefined ? undefined : Math.sqrt(8 * height / GRAVITY);
}

export function enteredWeight(input) {
  return input.massGrams === undefined ? input.weightNewtons : input.massGrams / 1000 * GRAVITY;
}

export function mechanicalValues(input, profile, shape, ratio, beatSeconds) {
  const flight = longestFlight(shape);
  const cascadeHeight = profile.uniformCascadeHeight;
  const forceFactor = cascadeHeight && ratio > 0 ? cascadeHeight / (2 * ratio) : undefined;
  const weight = enteredWeight(input) ?? (forceFactor && input.meanContactForce !== undefined
    ? input.meanContactForce / forceFactor : undefined);
  return {
    throwHeight: flight === undefined ? undefined : apexFor(flight * beatSeconds),
    massGrams: weight === undefined ? undefined : weight / GRAVITY * 1000,
    weightNewtons: weight,
    meanContactForce: weight !== undefined && forceFactor ? weight * forceFactor : undefined,
  };
}

export function mechanicalRatios(profile, input, beatSeconds) {
  const ratios = [];
  const targetFlight = flightFromHeight(input.throwHeight);
  const weight = enteredWeight(input);
  if (profile.uniformCascadeHeight && weight !== undefined && input.meanContactForce > 0) {
    const ratio = weight * profile.uniformCascadeHeight / (2 * input.meanContactForce);
    if (ratio >= 0 && ratio <= 1) ratios.push(ratio);
  }
  if (targetFlight === undefined) return ratios;

  const endpoints = profile.dwellBreakpoints;
  const equations = [];
  if (beatSeconds > 0) equations.push((flight) => flight * beatSeconds - targetFlight);
  if (input.dwell > 0) equations.push((flight, ratio) => flight * input.dwell - 2 * ratio * targetFlight);
  for (const [index, start] of endpoints.slice(0, -1).entries()) {
    const end = endpoints[index + 1];
    const from = longestFlight(profile.measure(start));
    const to = longestFlight(profile.measure(end));
    for (const residual of equations) {
      const left = residual(from, start);
      const right = residual(to, end);
      if (left * right < 0) ratios.push(start - left * (end - start) / (right - left));
    }
  }
  return ratios;
}

export function mechanicsReport({ values, shape, beatSeconds, profile }, input) {
  const { heightLimit, forceLimit, initialForceCapacity, finalForceCapacity, observedBreak } = input;
  const { weightNewtons, objects, throwHeight } = values;
  const totalWeight = weightNewtons === undefined ? undefined : weightNewtons * objects;
  const continuousMixed = shape.ak >= 1 - TOLERANCE;
  const impulsive = shape.a >= 1 - TOLERANCE;
  const peakForceMinimum = totalWeight !== undefined && !impulsive ? totalWeight / (1 - shape.a) : undefined;
  const heightExceeded = heightLimit !== undefined && throwHeight > heightLimit + TOLERANCE;
  const forceUnknown = forceLimit !== undefined && totalWeight === undefined;
  const forceExceeded = forceLimit !== undefined &&
    (impulsive || peakForceMinimum > forceLimit + TOLERANCE);
  const selectedFits = forceUnknown && continuousMixed && !heightExceeded ? undefined :
    continuousMixed && !heightExceeded && !forceExceeded;

  // With continuous mixed retention the peak lower bound is total weight. Flight heights decrease with dwell.
  const candidateRatios = [...profile.dwellBreakpoints, ...mechanicalRatios(profile, { throwHeight: heightLimit }, beatSeconds)]
    .sort((left, right) => left - right);
  const feasibleRatio = forceUnknown || (forceLimit !== undefined && totalWeight > forceLimit + TOLERANCE)
    ? undefined : candidateRatios.find((ratio) => {
      const candidate = profile.measure(ratio);
      return candidate.ak >= 1 - TOLERANCE &&
        (heightLimit === undefined || apexFor(longestFlight(candidate) * beatSeconds) <= heightLimit + TOLERANCE);
    });

  const throws = profile.throwsAt(values.dwellPercent / 100).map(({ beat, height, flight }) => ({
    beat, height, start: beat * beatSeconds, flight: flight * beatSeconds, apex: apexFor(flight * beatSeconds),
  }));
  const capacityChange = initialForceCapacity > 0 && finalForceCapacity !== undefined
    ? 100 * (finalForceCapacity / initialForceCapacity - 1) : undefined;
  const finalCapacityBelowMinimum = finalForceCapacity !== undefined && peakForceMinimum !== undefined
    ? finalForceCapacity < peakForceMinimum - TOLERANCE : undefined;

  return {
    values: { peakForceMinimum, heightLimit, forceLimit, initialForceCapacity, finalForceCapacity, observedBreak, capacityChange },
    analysis: {
      throws, periodSeconds: shape.period * beatSeconds, continuousMixed, heightExceeded, forceUnknown, forceExceeded,
      impulsive, selectedFits, feasibleDwell: feasibleRatio === undefined ? undefined : feasibleRatio * 100,
      uniformCascade: profile.uniformCascadeHeight !== undefined, finalCapacityBelowMinimum,
    },
  };
}
