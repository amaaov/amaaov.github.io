import {routeCycles} from "../../20260819100800_grip_algebra/analysis/lean/validation/words.mjs";
import {boundaries, reverseTime} from "../../20260819100800_grip_algebra/analysis/lean/validation/short-throws.mjs";

export {reverseTime};
export const dual = word => [...word].reverse().map(h => 9 - Number(h)).join("");

function digits(word) {
  if (!/^[0-9]{1,10}$/.test(word)) throw new RangeError("decimal siteswap length");
  return [...word].map(Number);
}

export function inspect(word) {
  const values = digits(word);
  const landings = values.map((h,i) => (h + i) % word.length);
  const collision = landings.find((slot,i) => landings.indexOf(slot) !== i);
  const balls = values.reduce((sum,h) => sum + h) / word.length;
  const valid = collision === undefined;
  const input = {word, landings, collision, valid, balls};
  if (!valid) return input;
  const root = word.slice(0,(word + word).indexOf(word,1));
  const [exchanges, pairs] = boundaries(word);
  return {...input, root, exchanges, pairs, ...routeCycles(root)};
}

export function permutations(word) {
  const inventory = Array(10).fill(0);
  for (const h of digits(word)) inventory[h]++;
  const results = [];
  function extend(prefix, used) {
    if (prefix.length === word.length) {
      for (let i=1;i<word.length;i++)
        if (prefix.slice(i) + prefix.slice(0,i) < prefix) return;
      results.push(inspect(prefix));
      return;
    }
    for (let h=0;h<=9;h++) {
      if (!inventory[h]) continue;
      const slot = 1 << ((prefix.length + h) % word.length);
      if (used & slot) continue;
      inventory[h]--;
      extend(prefix+h,used | slot);
      inventory[h]++;
    }
  }
  extend("",0);
  return results;
}

// Ten ticks per beat. Include holds in routes, omit them from flight events.
export function schedule(word,dwell,mode="fixed") {
  const info = inspect(word);
  const split = Array.isArray(dwell);
  const supported = split
    ? dwell.length===2 && Array.from(dwell).every(d=>Number.isInteger(d) && d>=11 && d<=17)
    : Number.isInteger(dwell) && dwell>=1 && dwell<=17;
  if (!info.valid || !supported)
    throw new RangeError("invalid schedule");
  const {root, period} = info;
  const duration = period * 10;
  const slots = Array(period);
  const routes = [];
  for (let start=0;start<period;start++) {
    if (slots[start] || root[start % root.length] === "0") continue;
    const label = "ABCDEFGHI"[routes.length];
    const route = [];
    let j = start;
    do {
      const height = Number(root[j % root.length]);
      const handDwell = split ? dwell[(j+height)%2] : dwell;
      const shift = mode==="early" && height===1 ? Math.max(handDwell-7,0) : 0;
      const previous = root[(j + root.length - 1) % root.length];
      const hold = height===2 && !(mode==="moving" && previous==="1");
      const release = 10*j - shift;
      const capture = hold ? release : 10*(j+height) - (height===1 && mode!=="early" ? 5 : handDwell);
      slots[j] = {label,j,height,hold,release,capture};
      route.push(slots[j]);
      j = (j+height) % period;
    } while (j !== start);
    routes.push(route);
  }
  return {...info, duration, slots, routes};
}

export function snapshot(cycle,tick) {
  const positions = cycle.routes.map(route=>{
    const elapsed = event => ((tick-event.release)%cycle.duration + cycle.duration)%cycle.duration;
    const event = route.reduce((a,b)=>elapsed(a)<=elapsed(b)?a:b);
    const flight = event.capture-event.release;
    const held = elapsed(event)>=flight;
    const progress = held ? 1 : elapsed(event)/flight;
    return {...event, held, progress, flight};
  });
  return {positions, held:positions.filter(p=>p.held).map(p=>p.label).join("")};
}

export function changes(cycle) {
  const times = new Map();
  for (const event of cycle.slots) {
    if (!event || event.hold) continue;
    for (const [time,sign] of [[event.release,"−"],[event.capture,"+"]]) {
      const tick = (time + cycle.duration) % cycle.duration;
      const labels = times.get(tick) ?? [];
      labels.push(sign+event.label);
      times.set(tick,labels);
    }
  }
  return [...times].sort(([a],[b])=>a-b).map(([tick,labels])=>({
    tick, labels, held:snapshot(cycle,tick).held
  }));
}
