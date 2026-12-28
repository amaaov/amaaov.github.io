import test from "node:test";
import assert from "node:assert/strict";
import { defaults, embroidery, generate, encode, decode } from "../pattern.mjs";
import { score } from "../music.mjs";
import { chartSeed } from "../chart-music.mjs";

const chart={cols:4,rows:2,colors:["#000000","#ffffff"],
  cells:Uint16Array.of(0,1,1,0,0,0,1,0)};
const seed=grid=>chartSeed("Cross",grid);

test("the music reads actual stitches, independent of palette numbering and unused thread",()=>{
  const reordered={...chart,colors:["#ffffff","#000000","#ffff00"],cells:chart.cells.map(i=>1-i)};
  assert.equal(seed(reordered),seed(chart));
  const rearranged={...chart,cells:Uint16Array.of(0,0,1,0,0,1,1,0)};
  assert.notEqual(seed(rearranged),seed(chart));
  assert.notEqual(seed({...chart,colors:["#ff0000","#ffffff"]}),seed(chart));
  assert.notEqual(seed({...chart,cols:2,rows:4}),seed(chart));
  assert.notEqual(chartSeed("Garter",chart),seed(chart));
  assert.notEqual(seed({...chart,knit:{slips:[0,1]}}),seed(chart));
});

test("both crafts replay from their chart link, independent of estimates and preview settings",()=>{
  const music=d=>chartSeed(d.stitch,generate(d));
  for(const d of [defaults(),embroidery(),{...defaults(),technique:"Mosaic",stitch:"Garter"}]) {
    const key=music(d);
    assert.ok(key.length<=64);
    assert.equal(music(decode(encode(d))),key);
    assert.equal(music({...d,pace:707,reserve:15,finish:"Bloom",diameter:2}),key);
    assert.notEqual(music({...d,width:d.width+5}),key);
  }
});

test("the four bands determine the theme in the selected scale, including narrow charts",()=>{
  function theme(grid) {
    const next=score(seed(grid));
    for(let i=0;i<25;i++) {
      const b=next({scale:"Major",progression:"Drone"});
      if(b.phase==="Theme") return b.events.filter(e=>e.voice===2).map(e=>(e.note-b.tonic+24)%12);
    }
    assert.fail("missing theme");
  }
  assert.deepEqual(theme(chart),[0,5,11,0]);
  assert.deepEqual(theme({...chart,cols:2,rows:1,cells:[1,0]}),[11,11,0,0]);
  assert.deepEqual(theme({...chart,cols:1,rows:1,cells:[0]}),[0,0,0,0]);
});
