import test from "node:test";
import assert from "node:assert/strict";
import { defaults, prepare, decode, encode, generate, layer } from "../pattern.mjs";
import { estimate } from "../estimate.mjs";
import { nextDraw, counts, lockAll } from "../generation.mjs";
import { chartSVG } from "../render.mjs";

import { contrast, accepts } from "../contrast.mjs";
import { rowInstructions } from "../knitting.mjs";
import { repeats } from "../geometry.mjs";

test("knitting uses two measured gauges, individual yarn lengths and one action per stitch",()=>{
  const d=prepare(defaults());
  assert.equal(d.stitch,"Stockinette");
  Object.assign(d,{width:11,height:12,gaugeX:22,gaugeY:29,yarn:150,strands:2,reserve:20,pace:120});
  const grid=generate(d),plan=estimate(d,grid);
  assert.deepEqual([grid.cols,grid.rows],[24,35]);
  assert.equal(plan.minutes,420);
  assert.ok(Math.abs(plan.metres-30.24)<1e-8);
  assert.ok(plan.threads.every(t=>Math.abs(t.metres-t.count*.036)<1e-8));
  assert.deepEqual(decode(encode(d)),d);
  assert.match(chartSVG(d,grid,plan),/Cast on 24/);
  for(const bad of [{gaugeX:0},{gaugeY:1.5},{yarn:-2},{work:"broken"},{width:200,gaugeX:30}])
    assert.throws(()=>decode(encode({...d,...bad})));
});

test("one to seven layers at all entry points, deterministic automatic additions obey locks",()=>{
  const d=prepare(defaults());
  const eight={...d,layers:Array(8).fill(d.layers[0])};
  assert.throws(()=>decode(encode(eight)));
  assert.throws(()=>generate(eight));
  const results=Array.from({length:20},(_,i)=>nextDraw({...d,seed:String(i)}));
  assert.ok(results.some(a=>a.layers.length>1));
  assert.deepEqual(results[3],nextDraw({...d,seed:"3"}));
  assert.ok(results.every(a=>a.layers.length<=7));
  const seven={...d,layers:Array.from({length:7},()=>structuredClone(d.layers[0]))};
  assert.equal(nextDraw(seven).layers.length,7);
  lockAll(d,true);
  assert.equal(nextDraw(d).layers.length,1);
  assert.equal(counts(d).permutations,1n);
});

test("clean geometry is reachable from a dye preset and supports a single solid shade",()=>{
  const d=prepare(defaults());
  const l=d.layers[0];
  Object.assign(l,layer("Tie-dye spiral"),{detail:0,basis:"Circle",coverage:50,repeat:1});
  const a=generate(d);
  assert.equal(new Set(a.cells).size,2);
  assert.deepEqual(a.cells,generate({...d,seed:"no grain"}).cells);
  assert.equal(a.cells[0],0);
  assert.equal(a.cells[Math.floor(a.rows/2)*a.cols+Math.floor(a.cols/2)],1);
  l.basis="Solid";
  assert.equal(new Set(generate(d).cells).size,1);
  l.detail=101;
  assert.throws(()=>decode(encode(d)));
});

test("neighbor extremes and hidden layers use actual colors even when slots change",()=>{
  const black={cols:3,rows:2,cells:[0,0,0,0,0,0],colors:["#000000","#ffffff"]};
  const white={...black,cells:[1,1,1,1,1,1]};
  const checker={...black,cells:[1,0,1,0,1,0]};
  assert.deepEqual(contrast(black,{...white,colors:[...white.colors].reverse()}),
    {changed:0,isolated:0,edges:0,pairs:7,total:6});
  assert.deepEqual(contrast(checker,black),{changed:3,isolated:6,edges:7,pairs:7,total:6});
  const limits={minChange:50,maxIsolated:99};
  assert.ok(!accepts(contrast(checker,black),limits));
  assert.ok(accepts(contrast(black,white),limits));
  assert.ok(!accepts(contrast(black,black),{minChange:0,maxIsolated:100}));
  const d=prepare(defaults());
  d.layers.push({...structuredClone(d.layers[0]),name:"Pine forest"});
  assert.equal(contrast(generate(d),generate(d,0)).changed,0);
});

test("each automatic addition remains visible in the final chart and respects the threshold",t=>{
  const byAdded=[0,0,0];
  for(let i=0;i<100;i++) {
    const d=nextDraw(prepare({...defaults(),seed:String(i)}));
    const grid=generate(d);
    byAdded[d.layers.length-1]++;
    assert.equal(new Set(grid.cells).size,2);
    for(let j=1;j<d.layers.length;j++) assert.ok(accepts(contrast(grid,generate(d,j)),d));
  }
  assert.ok(byAdded[1]>0 && byAdded[2]>0);
  t.diagnostic("Seeds 0–99, charts with zero / one / two added layers · "+byAdded.join(" / "));
});

test("flat back rows invert the texture and reverse the color runs",()=>{
  const d=defaults(),grid={cols:3,rows:2,cells:[0,1,1,0,1,1]};
  assert.match(rowInstructions(d,grid,1),/K2 B, K1 A$/);
  assert.match(rowInstructions(d,grid,2),/P1 A, P2 B$/);
  d.work="Round";
  assert.match(rowInstructions(d,grid,2),/K2 B, K1 A$/);
  d.stitch="Garter";
  assert.match(rowInstructions(d,grid,2),/P2 B, P1 A$/);
});

test("new structural motifs are distinct on a two-yarn chart",()=>{
  const d=defaults();
  const images=Object.keys(repeats).map(name=>generate({...d,layers:[layer(name)]}).cells);
  for(const [i,a] of images.entries()) {
    assert.equal(new Set(a).size,2);
    for(const b of images.slice(0,i)) {
      const n=a.reduce((s,v,j)=>s+Number(v!==b[j]),0);
      assert.ok(n>a.length*.05 && n<a.length*.95);
    }
  }
});

test("later generated masks cannot erase an earlier layer's minimum contribution",()=>{
  const d=prepare(defaults());
  d.seed="7";
  d.locks=["layout.type","width","height","gaugeX","gaugeY"];
  d.minChange=20;
  d.maxIsolated=100;
  const a=nextDraw(d);
  assert.ok(a.layers.length>1);
  for(let i=1;i<a.layers.length;i++) assert.ok(accepts(contrast(generate(a),generate(a,i)),a));
});

test("the two-yarn option covers the ground and overlay inks while honoring locked exceptions",()=>{
  const d=prepare(defaults());
  d.layers[0].weave.maze="Solved";
  d.layers[0].locks=["weave.maze"];
  for(let i=0;i<12;i++){
    const a=nextDraw({...d,seed:String(i)});
    assert.ok(new Set(generate(a).cells).size<=2);
    assert.equal(a.strands,1);
  }
  d.layers[0].locks.push("colors.0","weave.wall");
  d.layers[0].weave.wall="#112233";
  const a=nextDraw(d);
  assert.equal(a.layers[0].colors[0],d.layers[0].colors[0]);
  assert.equal(a.layers[0].weave.wall,"#112233");
});

test("two-color detail makes progress between the primitive and the preset",()=>{
  const d=prepare(defaults());
  const l=d.layers[0];
  l.name="Checks";
  const designs=new Set([0,20,40,60,80,100].map(detail=>{
    l.detail=detail;
    return generate(d).cells.join("");
  }));
  assert.ok(designs.size>=5);
});

test("global generation preserves legacy embroidery geometry and the new shape locks",()=>{
  const old={seed:"sample",colors:["#000000","#ffffff"],width:20,height:30,density:4,
    strands:2,pace:360,reserve:20,level:"Beginner",stitch:"Cross",
    layers:[{name:"Diamonds",mode:"Normal",opacity:100,scale:100,turn:0,x:0,y:0}]};
  const d=prepare(decode(encode(old)));
  assert.equal(generate(d).cells.length,9600);
  assert.equal(d.grow,false);
  const l=d.layers[0];
  Object.assign(l,{basis:"Square",detail:0,repeat:3,coverage:43,locks:["detail","basis","repeat","coverage"]});
  const result=nextDraw(d);
  assert.equal(result.layers.length,1);
  for(const k of l.locks) assert.equal(result.layers[0][k],l[k]);
});
