import { occupancyState } from "../../pages/20260819100800_grip_algebra/holding.js";

// Fixed catch opportunities from Q87. Each label can be saved once.
export const boards = { triple: ["AB", "BC", "A"], pair: ["A", "AB"] };

function saves([slot, ...later], live) {
  if (!slot) return 0;
  let best = saves(later, live);
  for (const x of live) {
    if (slot.includes(x)) best = Math.max(best, 1 + saves(later, live.filter(y => y !== x)));
  }
  return best;
}

export function inspect(slots, moves) {
  const held = moves.filter(Boolean);
  const remaining = slots.slice(moves.length);
  const free = [...new Set(slots.join(""))].filter(x => !held.includes(x));
  const live = free.filter(x => remaining.some(slot => slot.includes(x)));
  const dropped = free.filter(x => !live.includes(x));
  const choices = live.filter(x => remaining[0].includes(x));
  const sign = occupancyState([...held.map(() => true), ...live.map(() => false)]);
  return { sign, choices, held, live, dropped, minimum: free.length - saves(remaining, live) };
}
