import {occupancyState} from "../../../20260819100800_grip_algebra/holding.js";
import {charts} from "../../../../demo/grip_game/composition.mjs";

const ticks = Array.from({length:60}, (_,tick)=>tick);
function phases(score, dwell) {
  const routes = [0,1,2].map(prop=>score.filter(row=>row[2]===prop));
  return ticks.map(tick=>routes.map(route=>{
    // A cut includes every release on this tick. Look strictly forward.
    const [next,hand] = route.find(([t])=>t>tick) ?? route[0];
    const [last] = route.findLast(([t])=>t<=tick) ?? route.at(-1);
    const wait = (next-tick+60)%60 || 60;
    const held = wait<=dwell;
    return {hand,held,left:held?wait:wait-dwell,flight:held?0:(tick-last+60)%60+wait-dwell};
  }));
}

function signature(row) {
  const events = row.map(p=>[p.hand,p.held,p.left].join(":"));
  return {
    sign:occupancyState(row.map(p=>p.held)),
    heldSet:row.map(p=>+p.held).join(""),
    occupancy:row.filter(p=>p.held).length,
    grip:row.map(p=>p.held?p.hand:"-").join(""),
    byBall:events,
    velocity:row.map((p,i)=>events[i]+":"+p.flight).join("/")
  };
}

export function compare(dwell) {
  if (!Number.isInteger(dwell) || dwell<0 || dwell>6) throw new RangeError("Dwell must be 0–6 ticks");
  const hands = phases(charts.H,dwell), objects = phases(charts.O,dwell);
  const a = hands.map(signature), b = objects.map(signature);
  const names = "ABC";
  const assignments = ["ABC","ACB","BAC","BCA","CAB","CBA"];
  const cells = a.flatMap((first,h)=>b.map((second,o)=>{
    const assignment = assignments.find(order=>first.byBall.every((event,i)=>
      event===second.byBall[names.indexOf(order[i])]));
    return {
      h, o, sign:first.sign===second.sign, heldSet:first.heldSet===second.heldSet,
      occupancy:first.occupancy===second.occupancy, grip:first.grip===second.grip,
      events:assignment==="ABC", renamed:!!assignment, assignment:assignment??null,
      velocity:first.velocity===second.velocity
    };
  }));
  const empty = [hands,objects].map(score=>score.filter(row=>row.every(p=>!p.held)).length);
  return {hands, objects, cells, empty};
}
