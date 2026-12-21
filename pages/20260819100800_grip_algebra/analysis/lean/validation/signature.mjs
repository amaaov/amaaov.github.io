// A column is one prop's entire history. Sorting permits one fixed relabelling.
export function signature(trace) {
  const states = trace.map(flags => flags.map(Number).join(""));
  const changes = states.filter((s, i) => s !== states[(i + states.length - 1) % states.length]);
  if (!changes.length) changes.push(states[0]);
  return changes.map((_, phase) => {
    const cycle = changes.slice(phase).concat(changes.slice(0, phase));
    return [...cycle[0]].map((_, prop) => cycle.map(row => row[prop]).join("")).sort().join("/");
  }).sort()[0];
}
