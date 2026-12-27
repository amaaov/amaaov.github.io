import test from "node:test";
import assert from "node:assert/strict";
import { embroidery as defaults, generate, decode, encode } from "../pattern.mjs";
import { mazeGrid, nextWord, validWord, holdColumns } from "../weave.mjs";
import { tiles } from "../tiles.mjs";
import { siteswapBallCount } from "../../../pages/20260819100800_grip_algebra/siteswap.js";

test("old recipes keep the original cells and new overlays survive a link", () => {
  const d = defaults(), base = generate(d);
  const old = {...d};
  delete old.weave;
  assert.deepEqual(decode(encode(old)),d);
  for (const maze of ["Walls","Route","Solved"]) for (const rhythm of ["Digits","Throws","Holding topology"]) {
    d.weave = {...d.weave,maze,rhythm};
    const result = generate(d);
    assert.deepEqual(generate(decode(encode(d))),result);
    assert.notDeepEqual(result.cells,base.cells);
    assert.ok(result.cells.every(c => c < d.colors.length));
  }
  for (const change of [{word:"32"},{rooms:0},{span:0},{rhythm:"unknown"},{strength:101}])
    assert.throws(() => decode(encode({...d,weave:{...d.weave,...change}})));
});

test("maze has one connected path without branches between its two ends", () => {
  for (const rooms of [2,8,16]) {
    const {size,marks} = mazeGrid(123,rooms);
    assert.equal(size,rooms*2+1);
    const route = Array.from(marks.keys()).filter(i=>marks[i]===2);
    const degree = i => [i-1,i+1,i+size,i-size].filter(j=>marks[j]===2).length;
    assert.equal(route.filter(i=>degree(i)===1).length,2);
    assert.ok(route.every(i=>[1,2].includes(degree(i))));
    assert.deepEqual(mazeGrid(123,rooms).marks,marks);
  }
  assert.notDeepEqual(mazeGrid(1,8).marks,mazeGrid(2,8).marks);
});

test("seeded completions respect ball count, beat count and landing slots", () => {
  for (const count of [2,3,5,7]) for (const period of [2,3,4,5]) {
    const word = nextWord("ribbon",count,period,"");
    assert.equal(word,nextWord("ribbon",count,period,""));
    assert.ok(validWord(word));
    assert.equal(siteswapBallCount(word),count);
    assert.equal(word.length,period);
    assert.notEqual(nextWord("ribbon",count,period,word),word);
  }
  for (const word of ["","0","32","(4,4)","5".repeat(17)]) assert.equal(validWord(word),false);
  assert.ok(holdColumns("2",12).every(flags=>flags.every(Boolean)));
  assert.ok(holdColumns("3",12).some(flags=>flags.includes(false)&&flags.includes(true)));
});

test("all three siteswap treatments change real thread cells", () => {
  const d = defaults();
  for (const rhythm of ["Digits","Throws","Holding topology"]) {
    const make = word => generate({...d,weave:{...d.weave,rhythm,word}}).cells;
    assert.notDeepEqual(make("531"),make("423"),rhythm);
  }
});

test("booklet tiles cover each cell once even along partial edges", () => {
  for (const [cols,rows] of [[4,4],[33,81],[120,100],[320,320]]) {
    for (const width of [20,30,40]) {
      const covered = new Uint8Array(cols*rows);
      for (const t of tiles({cols,rows},width)) {
        assert.ok(t.x+t.w<=cols && t.y+t.h<=rows);
        for(let y=t.y;y<t.y+t.h;y++) for(let x=t.x;x<t.x+t.w;x++) covered[y*cols+x]++;
      }
      assert.ok(covered.every(n=>n===1));
    }
  }
});

test("a link cannot request a maze or digit band larger than the fabric", () => {
  const d = defaults();
  for (const props of [{maze:"Walls"}, {rhythm:"Digits"}]) {
    const tiny = {...d,width:2,height:2,density:2,weave:{...d.weave,...props}};
    assert.throws(()=>decode(encode(tiny)));
  }
});
