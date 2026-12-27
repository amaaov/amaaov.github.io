import test from "node:test";
import assert from "node:assert/strict";
import { embroidery as defaults, generate, layer, encode, decode, prepare } from "../pattern.mjs";
import { boardFor, sumPresets } from "../boards.mjs";
import { validWord } from "../weave.mjs";
import { arrange, layouts } from "../layout.mjs";
import { estimate } from "../estimate.mjs";

test("every complete line is a valid siteswap with its exact sum", () => {
  for (const seed of [1,29,370]) for (const [width,height,sum] of [...sumPresets,[6,4,24],[9,9,45]]) {
    const w={rhythm:"Sum grid",width,height,sum};
    const board=boardFor(w,seed);
    assert.deepEqual(boardFor(w,seed),board);
    for(const lines of [board,board[0].map((_,i)=>board.map(r=>r[i]))]) for(const line of lines) {
      assert.equal(line.reduce((a,b)=>a+b),line.length*sum/width);
      assert.ok(validWord(line.join("")),line.join(""));
    }
  }
  for(const sum of [0,14,51]) assert.throws(()=>boardFor({rhythm:"Sum grid",width:5,height:5,sum},3));
});

test("crossing words, sudoku and nine boxes retain the game constraints",()=>{
  for (const rhythm of ["Sudoku","Crossword"]) {
    const rows = boardFor({rhythm},77);
    const lines = [...rows,...rows[0].map((_,i)=>rows.map(r=>r[i]))];
    const words=lines.flatMap(line=>line.map(v=>v??" ").join("").split(/ +/)).filter(w=>w.length>1);
    assert.ok(words.length>=2);
    for(const word of words) assert.ok(validWord(word),word);
    if(rhythm==="Sudoku") for(let i=0;i<9;i+=3) for(let j=0;j<9;j+=3)
      assert.equal(new Set(rows.slice(i,i+3).flatMap(r=>r.slice(j,j+3))).size,9);
  }
});

test("tiling presets cover the exact canvas, keeping frames inside and replaying the seed",()=>{
  for(const layout of layouts) {
    const d = prepare(defaults());
    d.layers=Array.from({length:7},()=>structuredClone(d.layers[0]));
    d.layout.type=layout;
    const boxes=arrange(d,99,77);
    assert.deepEqual(arrange(d,99,77),boxes);
    const seen=new Uint8Array(99*77);
    for(const {x,y,w,h} of boxes) {
      assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=99&&y+h<=77,layout);
      for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) seen[j*99+i]++;
    }
    if(!["Stack","Cascade"].includes(layout)) assert.ok(seen.every(n=>n===1),layout);
  }
});

test("independent layer sizes, palettes and overlays survive reload and only final colors are counted",()=>{
  const d=prepare(defaults());
  const a=d.layers[0];
  a.colors=["#000000","#eeeeee"];
  const b=structuredClone(a);
  b.colors=["#ff0000","#ffeedd"];
  b.width=50;
  b.height=50;
  d.layers.push(b);
  const original=generate(d);
  b.weave.rhythm="Sum grid";
  const result=generate(d);
  assert.notDeepEqual(result.cells,original.cells);
  assert.deepEqual(generate(decode(encode(d))),result);
  const plan=estimate(d,result);
  assert.equal(plan.threads.reduce((v,t)=>v+t.count,0),12000);
  assert.equal(plan.threads.filter(t=>b.colors.includes(t.color)).reduce((v,t)=>v+t.count,0),3000);
  assert.equal(a.weave.rhythm,"Off");
  assert.throws(()=>decode(encode({...d,layers:[{...a,width:0}]})));
});

test("every complete sum board is stitched once at each repeat with no partial edge digits",()=>{
  const d=prepare(defaults());
  const l=d.layers[0];
  l.inkOnly=true;
  l.weave={...l.weave,rhythm:"Sum grid",span:1,foreground:"#facada",background:"#feddef"};
  const result=generate(d);
  const count=Array.from(result.cells).filter(c=>result.colors[c]!==d.layout.ground).length;
  assert.equal(count,5*3*21*31);
});

test("rectangular sum grids can vary along both axes even for coprime lengths",()=>{
  const rows=boardFor({rhythm:"Sum grid",width:6,height:5,sum:18},87);
  for(const row of rows) {
    assert.ok(new Set(row).size>1);
    assert.ok(validWord(row.join("")));
    assert.equal(row.reduce((a,b)=>a+b),18);
  }
  for(const col of rows[0].map((_,x)=>rows.map(row=>row[x]))) {
    assert.ok(new Set(col).size>1);
    assert.ok(validWord(col.join("")));
    assert.equal(col.reduce((a,b)=>a+b),15);
  }
});

test("an invisible middle layer never changes the top palette blend",()=>{
  const d=prepare(defaults());
  const top={...structuredClone(d.layers[0]),name:"Checks",opacity:40};
  d.layers.push(top);
  const a=generate(d);
  d.layers.splice(1,0,{...structuredClone(top),colors:["#000000","#ffffff"],opacity:0});
  const b=generate(d);
  assert.deepEqual(b.colors,a.colors);
  assert.ok(b.cells.every((c,i)=>c===a.cells[i]));
});

test("every supported size and mean yields exact totals and distinct landing beats",()=>{
  for(let width=2;width<=9;width++) for(let height=2;height<=9;height++) {
    for(let mean=1;mean<=9;mean++) for(let seed=1;seed<=10;seed++) {
      const rows=boardFor({rhythm:"Sum grid",width,height,sum:width*mean},seed);
      for(const line of [...rows,...rows[0].map((_,x)=>rows.map(r=>r[x]))]) {
        assert.equal(line.reduce((a,b)=>a+b),line.length*mean);
        assert.equal(new Set(line.map((v,i)=>(i+v)%line.length)).size,line.length);
        assert.ok(line.every(v=>Number.isInteger(v) && v>=0 && v<=9));
      }
    }
  }
});

test("invalid layout bounds are rejected before arranging tiles",()=>{
  const d=prepare(defaults());
  d.layout={...d.layout,type:"Grid",columns:0};
  assert.throws(()=>arrange(d,20,20),/columns/);
  assert.throws(()=>decode(encode(d)),/columns/);
});
