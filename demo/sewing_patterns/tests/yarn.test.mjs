import test from "node:test";
import assert from "node:assert/strict";
import { defaults, prepare, generate, decode, encode } from "../pattern.mjs";
import { nextDraw } from "../generation.mjs";
import { estimate } from "../estimate.mjs";
import { rowInstructions } from "../knitting.mjs";
import { chartSVG } from "../render.mjs";
import { tileDrawing } from "../tiles.mjs";
import * as yarn from "../yarn.mjs";

const project=extra=>prepare({...defaults(),...extra});
function swatch(d,...lines) {
  return yarn.planKnitting(d,{cols:lines[0].length,rows:lines.length,colors:d.colors,
    cells:Uint16Array.from(lines.reverse().join(""),Number)});
}

test("rounds continue into the next round, never back into the same row",()=>{
  const d=project({work:"Round",floatLimit:2,basisYarn:"Plain",yarn:100,reserve:0});
  const grid=swatch(d,"11110","01111");
  assert.deepEqual(grid.knit.carried,[8,0]);
  assert.equal(grid.knit.longest,8);
  assert.match(rowInstructions(d,grid,1),/Catch A at 3, 5/);
  assert.match(rowInstructions(d,grid,2),/Catch A at 2/);
  const a=estimate(d,grid);
  assert.equal(a.threads[0].metres,.06);
  assert.equal(a.threads[1].metres,.08);
  assert.equal(estimate({...d,basisYarn:"Inclusive"},grid).threads[0].metres,.02);
  assert.deepEqual(swatch(d,"11110","11111","01111").knit.carried,[0,0]);
  d.work="Flat";
  assert.deepEqual(swatch(d,"11110","01111").knit.carried,[4,1]);
});

test("intarsia separates repeated panels but not texture changes",()=>{
  const d=project({technique:"Intarsia",stitch:"1×1 rib"});
  const grid=swatch(d,"00100");
  assert.equal(grid.knit.panels,3);
  assert.deepEqual(grid.knit.carried,[0,0]);
  assert.match(rowInstructions(d,grid,1),/K1 A, P1 A, join, K1 B, join, P1 A, K1 A/);
  assert.throws(()=>decode(encode({...d,work:"Round"})),/Flat/);
  assert.equal(nextDraw(d).work,"Flat");
});

test("paired mosaic anchors edges, limits slip runs and charges carries to the active yarn",()=>{
  const d=project({technique:"Mosaic",stitch:"Garter",reserve:0,yarn:100});
  const grid=swatch(d,...Array(6).fill("0000000"));
  assert.deepEqual(Array.from(grid.cells.slice(14,21)),[1,0,0,1,0,0,1]);
  assert.equal(grid.knit.changed,6);
  assert.deepEqual(grid.knit.carried,[0,8]);
  assert.match(rowInstructions(d,grid,3),/K1 B, Sl2, K1 B, Sl2, K1 B/);
  assert.match(rowInstructions(d,grid,4),/yarn in front/);
  const plan=estimate(d,grid);
  assert.deepEqual(plan.threads.map(t=>t.count),[28,6]);
  assert.equal(plan.threads[1].metres,.1);
  assert.equal(plan.minutes,42*60/d.pace);
  assert.match(chartSVG(d,grid,plan),/Mosaic/);
  assert.equal(tileDrawing(grid,{x:0,y:0,w:7,h:6},7,plan.threads,true,0,true).match(/href="#tile0-slip"/g).length,8);
  for(const seed of ["42","123","77"]) {
    const draw=nextDraw({...d,seed});
    assert.equal(draw.stitch,"Garter");
    assert.equal(draw.work,"Flat");
    assert.equal(generate(draw).rows%2,0);
  }
});

test("technique selection validates links and preserves earlier knitting recipes",()=>{
  const d=project({});
  for(const invalid of [{technique:"unknown"},{floatLimit:0},{diameter:0},{finish:"bad"},{basisYarn:"x"},{dominant:"Z"},{technique:"Mosaic"}])
    assert.throws(()=>decode(encode({...d,...invalid})));
  delete d.technique;
  assert.equal(decode(encode(d)).technique,"Stranded");
  assert.equal(generate(project({technique:"Mosaic",stitch:"Garter",height:3,gaugeY:30})).rows,10);
});

test("many gap lengths and thresholds use only interior catch positions",()=>{
  for(let n=1;n<=40;n++) for(let limit=1;limit<=12;limit++) {
    const d=project({floatLimit:limit});
    const {knit}=swatch(d,"0"+"1".repeat(n)+"0");
    const cuts=knit.catches[0]?.get(0)??[];
    assert.equal(cuts.length,Math.floor((n-1)/limit));
    assert.deepEqual(cuts,Array.from({length:cuts.length},(_,i)=>1+limit*(i+1)));
  }
});

test("dominant yarn guidance follows the chart into the printed instructions",()=>{
  const d=project({dominant:"B"});
  const grid=generate(d);
  assert.ok(chartSVG(d,grid,estimate(d,grid)).includes("Hold B below"));
});

test("a purl crossing a color boundary is identified on the working row",()=>{
  const d=project({stitch:"1×1 rib"});
  const g=swatch(d,"0000","1111");
  assert.match(rowInstructions(d,g,2),/2 purl color changes/);
  d.stitch="Stockinette";
  assert.doesNotMatch(rowInstructions(d,g,2),/purl color changes/);
});
