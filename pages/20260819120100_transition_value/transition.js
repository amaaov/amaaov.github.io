import { HOLD_SIGN, MIXED_SIGN, RELEASE_SIGN } from "./holding.js";

export function classifyTransition(fromState, toState) {
  if (fromState === toState) {
    return "same-sign";
  }
  if (fromState === HOLD_SIGN && toState === MIXED_SIGN) {
    return "release";
  }
  if (fromState === MIXED_SIGN && toState === RELEASE_SIGN) {
    return "enter-total-release";
  }
  if (fromState === RELEASE_SIGN && toState === MIXED_SIGN) {
    return "acquire";
  }
  if ((fromState === MIXED_SIGN || fromState === RELEASE_SIGN) && toState === HOLD_SIGN) {
    return "return-to-hold";
  }
  if (fromState === HOLD_SIGN && toState === RELEASE_SIGN) {
    return "full-release";
  }
  return "other";
}

export function compressOccupancyPath(states) {
  const compressed = [];
  for (const state of states) {
    if (compressed[compressed.length - 1] !== state) {
      compressed.push(state);
    }
  }
  return compressed;
}
