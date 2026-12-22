// HoldingTopology.Five.tour and withRepeats. The low bit denotes A.
export const walks = [
  [3,7,5,13,9,11,10,26,24,25,17,21,20,28,12,14,6,22,18,19],
  [28,24,25,24,26,18,22,20,21,5,13,9,11,10,26,24,28,24,25,17,19,3,7,6,14,12],
];
export function untilHeld(walk, start, prop) {
  return walk.findIndex((_, i) => walk[(i + start) % walk.length] & (1 << prop));
}
export function absences(walk, prop) {
  return walk.flatMap((mask, i) => {
    const next = (i + 1) % walk.length;
    return mask & (1 << prop) && !(walk[next] & (1 << prop)) ? [untilHeld(walk,next,prop)] : [];
  });
}
