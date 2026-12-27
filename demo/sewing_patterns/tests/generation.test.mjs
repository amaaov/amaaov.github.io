import test from "node:test";
import assert from "node:assert/strict";
import { embroidery as defaults, prepare, decode, encode, generate, palettes } from "../pattern.mjs";
import { nextDraw, roll, recolor, counts, lockAll, presets } from "../generation.mjs";
const fresh=()=>prepare(defaults());

test("all locks give one recipe, single unlocked fields change only their factor",()=>{
  const d=fresh();
  lockAll(d,true);
  assert.deepEqual(counts(d),{combinations:1n,permutations:1n});
  assert.deepEqual(roll(d),d);
  d.locks=d.locks.filter(k=>k!=="stitch");
  assert.equal(counts(d).permutations,4n);
  d.layers[0].locks=d.layers[0].locks.filter(k=>!["colors.0","colors.1"].includes(k));
  const n=BigInt(new Set(Object.values(palettes).flat()).size-7);
  assert.deepEqual(counts(d),{combinations:2n*n*(n-1n),permutations:4n*n*(n-1n)});
  const copy=decode(encode(d));
  assert.deepEqual(copy,d);
  assert.throws(()=>decode(encode({...d,locks:"stitch"})));
});

test("global seed replays a stack, pins custom colors and preserves authored copy",()=>{
  const d=fresh();
  d.width=17;
  d.locks=["width"];
  d.layers.push(structuredClone(d.layers[0]));
  const l=d.layers[1];
  l.colors[2]="#acf124";
  l.caption.text="My words";
  l.locks=["colors.2","name","weave.rhythm","weave.sum","weave.colSum"];
  l.weave.rhythm="Sum grid";
  const before=structuredClone(d);
  const a=roll(d);
  assert.deepEqual(d,before);
  assert.deepEqual(roll(a),a);
  assert.deepEqual(decode(encode(a)),a);
  assert.notDeepEqual(roll({...d,seed:"different"}),a);
  const b=a.layers[1],w=b.weave;
  assert.equal(a.width,17);
  assert.equal(b.colors[2],l.colors[2]);
  assert.equal(b.name,l.name);
  assert.equal(b.caption.text,l.caption.text);
  assert.deepEqual([w.rhythm,w.sum,w.sum*w.height/w.width],["Sum grid",15,15]);
  const c=recolor(d,1);
  assert.equal(c[2],l.colors[2]);
  assert.equal(c.length,l.colors.length);
  assert.notDeepEqual(c,l.colors);
  assert.deepEqual(recolor(d,1),c);
});

test("generation stays within the chart budget and fits small fabric",()=>{
  for(let i=0;i<60;i++) {
    const d=fresh();
    d.seed=String(i);
    if(i%2) Object.assign(d,{width:2,height:2,density:2,locks:["width","height","density"]});
    const a=roll(d);
    assert.deepEqual(roll(a),a);
    assert.ok(generate(a).cells.length<=160000);
  }
  for(const p of Object.values(presets.fabric)) {
    const d=Object.assign(fresh(),p);
    assert.deepEqual(decode(encode(d)),d);
    assert.equal(generate(d).cells.length,d.width*d.height*d.density**2);
  }
  assert.throws(()=>generate({...fresh(),width:200,density:8}),/400/);
});

test("project lengths come from project sizes, independent of layer percentages",()=>{
  const sizes=new Set(Object.values(presets.fabric).flatMap(p=>[p.width,p.height]));
  const d=fresh();
  lockAll(d,true);
  d.locks=d.locks.filter(k=>k!=="width");
  assert.equal(counts(d).permutations,BigInt([...sizes].filter(n=>n*d.density<=400).length));
  const l=d.layers[0];
  l.locks=l.locks.filter(k=>k!=="width");
  for(let i=0;i<32;i++) {
    const a=roll({...d,seed:String(i)});
    assert.ok(sizes.has(a.width));
    assert.ok(a.layers[0].width<=100);
  }
});

test("fixed frames exclude impossible overlays from the estimate",()=>{
  const d=Object.assign(fresh(),{width:2,height:2,density:2});
  lockAll(d,true);
  const l=d.layers[0];
  l.locks=l.locks.filter(k=>k!=="weave.maze");
  assert.equal(counts(d).combinations,1n);
  d.density=3;
  assert.equal(counts(d).combinations,4n);
  l.locks=l.locks.filter(k=>k!=="weave.rhythm");
  assert.equal(counts(d).combinations,12n); // off, throws and holds
});

test("linked row and column sums contribute one choice per fitting grid",()=>{
  const d=fresh();
  lockAll(d,true);
  const l=d.layers[0];
  l.weave.rhythm="Sum grid";
  l.locks=l.locks.filter(k=>!["weave.width","weave.height"].includes(k));
  assert.equal(counts(d).permutations,2n); // 3 × 3 or 5 × 5 with both sums 15
  l.locks=l.locks.filter(k=>k!=="weave.colSum");
  assert.equal(counts(d).permutations,16n);
  l.locks=l.locks.filter(k=>k!=="weave.sum");
  assert.equal(counts(d).permutations,576n);
});

test("the seed sequence continues across links, even with every parameter locked",()=>{
  const d=fresh();
  lockAll(d,true);
  const a=nextDraw(d),b=nextDraw(a),c=nextDraw(b);
  assert.equal(a.seed,d.seed);
  assert.equal(new Set([a.seed,b.seed,c.seed]).size,3);
  assert.deepEqual(nextDraw(decode(encode(a))),b);
  assert.deepEqual({...b,seed:a.seed},a);
  assert.notDeepEqual(generate(b).cells,generate(a).cells);
  assert.throws(()=>decode(encode({...d,drawn:"false"})));
});
