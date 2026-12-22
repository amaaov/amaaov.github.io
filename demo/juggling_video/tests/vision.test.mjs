import test from "node:test";
import assert from "node:assert/strict";
import { detectionSettings, detectProps } from "../detection.mjs";
import { findFlights } from "../flights.mjs";
import { PropTracker } from "../tracking.mjs";
import { summarizeFlights, studyParameters } from "../measurements.mjs";

const width = 160, height = 120;
function picture(paint) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    pixels.set(paint(x, y), (y * width + x) * 4);
  }
  return pixels;
}
const detect = (pixels, background, settings) =>
  detectProps(pixels, width, height, background, detectionSettings(settings));

test("exposure compensation rejects a stationary patch while a sampled ball moves into shadow", () => {
  const scene = (x, y) => Math.hypot(x - 35, y - 45) < 6 ? [161, 17, 16] : [40, 35, 38];
  const pixels = picture((x, y) => Math.hypot(x - 95, y - 45) < 6 ? [72, 10, 9] : scene(x, y).map(v => v + 34));
  const result = detect(pixels, picture(scene), { colors: [[235, 30, 30]] });
  assert.equal(result.length, 1);
  assert.ok(Math.abs(result[0].x * width - 95) < 1);
});

test("separates touching colour layers and discards a one-pixel noise streak", () => {
  const base = () => [33, 39, 43];
  const colors = [[232, 44, 35], [25, 173, 233]];
  const pixels = picture((x, y) => y === 18 && x >= 80 && x <= 100 ? colors[0] :
    Math.hypot(x - 58, y - 60) <= 6 ? colors[0] : Math.hypot(x - 70, y - 60) <= 6 ? colors[1] : base());
  const found = detect(pixels, picture(base), { colors });
  assert.deepEqual(found.map(p => Math.round(p.x * width)).sort(), [58, 70]);
});

test("ring contact geometry follows the empty centre and ignores a solid patch", () => {
  const base = () => [40, 45, 50];
  const pixels = picture((x, y) => {
    const radius = Math.hypot((x - 55) / 16, (y - 60) / 22);
    return ((radius <= 1 && radius >= .79 && x !== 55) || Math.hypot(x - 111, y - 55) < 9)
      ? [224, 240, 40] : base();
  });
  const result = detect(pixels, picture(base), { shape: "ring" });
  assert.equal(result.length, 1);
  assert.ok(Math.abs(result[0].x * width - 55) < 1);
  assert.ok(Math.abs(result[0].rim[0] * height - 22) < 3);
  assert.equal(detect(pixels, pixels, { shape: "ring" }).length, 0);
});

test("an established track keeps its identity through dimming and a transient nearby speck", () => {
  const tracker = new PropTracker();
  for (let i = 0; i < 20; i++) {
    const x = .2 + .01 * i;
    const points = [{ x, y: .5, rgb: i >= 9 ? [74, 64, 12] : [240, 210, 40], area: 80 }];
    if (i === 8) points.push({x: x + .012, y: .5, rgb: [74, 64, 12], area: 18});
    tracker.update(i / 30, points);
  }
  assert.deepEqual(tracker.all().map(t => t.points.length), [20]);
});

test("two simultaneous paths can share an apex without being the same flight", () => {
  const tracks = [-1, 1].map((sign, i) => ({ id: i + 1, points: Array.from({ length: 31 }, (_, j) => {
    const offset = (j - 15) / 30;
    return { time: j / 30, x: .5 + sign * .35 * offset, y: .3 + 1.5 * offset ** 2 };
  }) }));
  assert.equal(findFlights(tracks).length, 2);
  assert.equal(findFlights([tracks[0], {...tracks[0], id: 3}]).length, 1);
});

test("untracked gaps cannot create holds, dwell or a repeating pattern", () => {
  const arcs = Array.from({ length: 9 }, (_, i) =>
    ({ source: "estimated", object: i % 3 + 1, release: i * .4, catchTime: i * .4 + .7 }));
  const { values } = summarizeFlights(arcs, 0, 4, 3);
  assert.equal(values.unobserved, 4);
  assert.equal(values.k + values.ak + values.a, 0);
  assert.equal(values.dwell, undefined);
  assert.equal(studyParameters(arcs, 3).siteswap, undefined);
  assert.equal(summarizeFlights(arcs, 0, 4, 3, { observedOnly: false }).values.unobserved, undefined);
});

test("one held and one flying prop prove mixed time even with a third prop missing", () => {
  const flights = [
    {source:"hand-guided", object:1, release:0, catchTime:1, catchHand:"left", holdUntil:2},
    {source:"hand-guided", object:1, release:2, catchTime:3, releaseHand:"left"},
    {source:"estimated", object:2, release:1.25, catchTime:1.75},
  ];
  const { values, distribution, segments } = summarizeFlights(flights, 0, 3, 3);
  assert.equal(values.ak, .5);
  assert.equal(values.unobserved, 2.5);
  assert.equal(values.average, undefined);
  assert.equal(distribution.reduce((a,b)=>a+b), 0);
  assert.deepEqual(segments.find(s=>s.partialMixed)?.held, 1);
  assert.equal(values.ak + values.k + values.a + values.unobserved, 3);
});

test("uses a joint assignment when the nearest neighbour would split a crossing", () => {
  const tracker = new PropTracker();
  const point = x => ({ x, y: .4, area: 60, rgb: [200, 200, 30] });
  for (let i=0; i<10; i++) tracker.update(i/30, [.5,.55].map(point));
  const active = tracker.update(10/30, [.51,.46].map(point));
  assert.deepEqual(active.map(t=>t.points.at(-1).x), [.46,.51]);
});

test("pale objects with low contrast need a local edge and motion", () => {
  const background = picture(()=>[195,195,195]);
  const pixels = picture((x,y)=>Math.hypot(x-71,y-59)<5?[215,215,215]:[195,195,195]);
  const result = detect(pixels,background,{mode:"pale"});
  assert.equal(result.length,1);
  assert.equal(detect(pixels,pixels,{mode:"pale"}).length,0);
});

test("a rotating end above the hands supplies a candidate without inventing handle contact", () => {
  const points = Array.from({length: 25}, (_,i)=>({
    time:i/30, x:.2 + i*.02, y:.33+1.6*((i-12)/30)**2,
  }));
  const hands = {radius:.06, nearest: p=>({ y:.75, distance:.75-p.y, centerDistance:.75-p.y, side:"left" })};
  const below = points.map(p=>({...p, y:p.y+.5}));
  const arcs = findFlights([{id:1,points}, {id:2,points:below}], {hands,shape:"end"});
  assert.equal(arcs.length,1);
  assert.equal(arcs[0].source,"end-estimated");
  assert.equal(arcs[0].catchHand,undefined);
  assert.equal(summarizeFlights(arcs,0,1,3).values.unobserved,1);
});

test("guided ball timing excludes the part carried through the bottom of the arc", () => {
  const points = Array.from({length: 31}, (_,i)=>{
    const time = i/30;
    const t = Math.min(.25, Math.max(-.25, time-.5));
    const extra = Math.max(0, Math.abs(time-.5)-.25);
    return { time, x:.5 + .6*t, y:.3 + 2.4*t*t + extra*(1.2-3*extra) };
  });
  const hands = {radius:.06, nearest: p=>{
    const distance = Math.min(.3, Math.max(0, .25-Math.abs(p.time-.5)) * 1.8);
    return {distance,centerDistance:distance,side:p.time<.5?"left":"right"};
  }};
  const [arc] = findFlights([{id:1,points}], {shape:"compact",hands});
  assert.ok(Math.abs(arc.release-.25) < .05, arc.release);
  assert.ok(Math.abs(arc.catchTime-.75) < .05, arc.catchTime);
});

test("hand contact evidence ends when a visible prop leaves and returns", () => {
  const points = Array.from({length: 37}, (_,i)=>{
    const time=i/30;
    return {time, x:.3+.3*Math.min(time,1),y:.3 + 1.2*(Math.min(time,1)-.5)**2};
  });
  const hands = {radius:.06, nearest: p=>{
    const distance = p.time > 1.09 && p.time < 1.12 ? .09 : Math.max(0,.6-p.y);
    return {distance,centerDistance:distance,side:"left"};
  }};
  const [arc]=findFlights([{id:1,points}],{hands});
  assert.ok(arc.holdUntil === undefined || arc.holdUntil < 1.1);
});

test("duration filtering cannot extend a short observed flight into the hand", () => {
  const points = Array.from({length:31},(_,i)=>({
    time:i/30, x:.2 + .01*i, y:.3+1.4*(i/30-.5)**2,
  }));
  const hands = {radius:.06, nearest: ({time})=>{
    const distance = Math.min(.25, Math.max(0,.25-Math.abs(time-.5))*1.8);
    return {distance,centerDistance:distance,side:time < .5 ? "left" : "right"};
  }};
  const tracks = [{id:1, points}];
  const options = {shape:"compact",hands};
  const [flight] = findFlights(tracks,options);
  assert.ok(flight.catchTime-flight.release < .62);
  assert.deepEqual(findFlights(tracks,{...options,minimumFlight:.62}),[]);
});

test("incomplete evidence bounds each sign without treating a rotating end as a release", () => {
  const arcs = [
    {source:"estimated",object:1,release:0,catchTime:1},
    {source:"end-estimated",object:2,release:0,catchTime:1},
  ];
  const estimate = summarizeFlights(arcs,0,2,2);
  assert.equal(estimate.values.a,0);
  assert.deepEqual(estimate.bounds,{a:[0,2],ak:[0,2],k:[0,1]});
  assert.equal(summarizeFlights(arcs,0,2,2,{observedOnly:false}).values.a,1);
  const single = summarizeFlights(arcs.slice(0,1),0,2,1);
  assert.deepEqual(single.bounds,{a:[1,2],ak:[0,0],k:[0,1]});
  const valid = summarizeFlights([{source:"manual",object:1,release:0,catchTime:1}],0,2,1);
  assert.equal(valid.bounds,undefined);
});

test("shows continued tracks during a scan and reports how many arcs the duration filter hid", async () => {
  const { propScan } = await import("../video-source.mjs");
  const scan = propScan({ minimumFlight:.7 });
  for (let i=0; i<=15; i++) {
    scan.observe(i/30,[{x:.3+.02*i, y:.35+.003*(i-7)**2, area:60,rgb:[220,180,50]}]);
  }
  assert.equal(scan.trails.get(14).length,1);
  assert.deepEqual(scan.flights(),[]);
  assert.equal(scan.filtered(),1);
  assert.equal(scan.evidence([]).size,0);
});

test("a gap without hand observations cannot supply dwell and a report cannot extend evidence past the clip", async () => {
  const { readAnalysisReport } = await import("../analysis-report.mjs");
  const source = "check.mov";
  const data = { source, window:{start:0,end:3}, flights:[
    {object:1,source:"hand-guided",release:0,catchTime:1,catchHand:"left",holdUntil:10},
    {object:1,source:"hand-guided",release:2,catchTime:3,releaseHand:"left"},
  ]};
  assert.throws(()=>readAnalysisReport(data,source,3));
  delete data.flights[0].holdUntil;
  const report=readAnalysisReport(data,source,3);
  assert.equal(summarizeFlights(report.flights,0,3,1).values.k,0);
});

test("every compatible completion of partial contact counts agrees with the sign bounds through nine objects", () => {
  for (let n = 1; n <= 9; n++) {
    for (let held = 0; held <= n; held++) {
      for (let flying = 0; flying <= n-held; flying++) {
        const flights = [];
        for (let i=0; i<held; i++) {
          flights.push({object:i,release:0,catchTime:1,catchHand:"left",holdUntil:2},
            {object:i,release:2,catchTime:3,releaseHand:"left"});
        }
        for (let i=0; i<flying; i++) flights.push({object:held+i,release:1,catchTime:2});
        const result = summarizeFlights(flights,1,2,n,{observedOnly:true});
        const signs = new Set();
        for (let mask=0; mask<2**(n-held-flying); mask++) {
          const count = held + mask.toString(2).split("1").length - 1;
          signs.add(count === 0 ? "a" : count === n ? "k" : "ak");
        }
        for (const sign of ["a","ak","k"]) {
          const confirmed = result.values[sign];
          const bounds = result.bounds?.[sign] ?? [confirmed, confirmed];
          assert.deepEqual(bounds,[Number(signs.size===1 && signs.has(sign)),Number(signs.has(sign))]);
        }
      }
    }
  }
});

test("vivid mode suppresses a moving patch in the prevailing colour cast", () => {
  const base = () => [171,126,81];
  const pixels = picture((x,y) => {
    if (Math.hypot(x-40,y-50)<6) return [220,175,130];
    if (Math.hypot(x-105,y-50)<6) return [235,74,60];
    return base();
  });
  const result = detect(pixels,picture(base),{mode:"vivid"});
  assert.equal(result.length,1);
  assert.equal(Math.round(result[0].x*width),105);
});
