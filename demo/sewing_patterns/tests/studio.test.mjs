import test from "node:test";
import assert from "node:assert/strict";
import { embroidery as defaults, generate, blend, motifs, modes, decode, encode, layer } from "../pattern.mjs";
import { estimate, stitches } from "../estimate.mjs";

test("seed and complete settings reproduce the chart", () => {
  const design = defaults();
  design.layers.push({ ...layer("Log cabin"), mode: "Difference", opacity: 35 });
  const result = generate(design);
  assert.deepEqual(generate(decode(encode(design))), result);
  assert.notDeepEqual(generate({ ...design, seed: "005" }).cells, result.cells);
  assert.throws(() => decode("bad"));
  for (const bad of [{ layers: [] }, { width: 99999 }, { colors: ["<script>"] }, { seed: "" }])
    assert.throws(() => decode(encode({ ...design, ...bad })));
});

test("each motif lands on the palette and produces contrast", () => {
  for (const name of Object.keys(motifs)) {
    const design = { ...defaults(), layers: [layer(name)] };
    const { cols, rows, cells } = generate(design);
    assert.equal(cells.length, cols * rows);
    assert.ok(new Set(cells).size > 1, name);
    assert.ok(cells.every(n => Number.isInteger(n) && n >= 0 && n < design.colors.length));
  }
});

test("opacity endpoints, intersections and order", () => {
  for (const mode of modes) {
    for (const a of [0, 111, 500, 1000]) for (const b of [0, 370, 1000]) {
      assert.equal(blend(a,b,mode,0), a);
      for (const opacity of [1,37,100]) assert.ok(blend(a,b,mode,opacity) >= 0 && blend(a,b,mode,opacity) <= 1000);
    }
  }
  assert.equal(blend(400,200,"Multiply",100),80);
  assert.equal(blend(400,200,"Screen",100),520);
  const design = defaults();
  const base = generate(design);
  design.layers.push({ ...layer("Checks"), opacity: 0 });
  assert.deepEqual(generate(design), base);
  design.layers[1].opacity = 100;
  const combined = generate(design);
  assert.notDeepEqual(combined, base);
  design.layers.reverse();
  assert.notDeepEqual(generate(design), combined);
});

test("full coverage, strand metres and time use actual dimensions and pace", () => {
  const design = { ...defaults(), width: 10, height: 5, density: 4, pace: 60, reserve: 25, strands: 2 };
  const grid = generate(design);
  assert.deepEqual([grid.cols, grid.rows], [40,20]);
  for (const stitch of Object.keys(stitches)) {
    const plan = estimate({ ...design, stitch }, grid);
    assert.equal(plan.threads.reduce((s,t) => s + t.count,0), 800);
    assert.ok(Math.abs(plan.metres - plan.threads.reduce((s,t) => s + t.metres,0)) < 1e-8);
    assert.equal(plan.minutes, 800 * stitches[stitch].passes);
  }
  const plan = estimate({ ...design, stitch: "Cross" }, grid);
  assert.ok(Math.abs(plan.metres - 5 * (2*Math.SQRT2 + 2)) < 1e-8);
  assert.equal(estimate({ ...design, pace: 30 },grid).minutes, plan.minutes * 2);
});

test("every motif responds to the seed, including geometric repeats", () => {
  for (const name of Object.keys(motifs)) {
    const d = {...defaults(),layers:[layer(name)]};
    const other = generate({...d,seed:"new"}).cells;
    assert.ok(generate(d).cells.some((v,i) => v !== other[i]),name);
  }
});

test("export assigns exactly one symbol per cell and excludes user markup", async () => {
  const { chartSVG } = await import("../render.mjs");
  const d = {...defaults(), seed:"<foreignObject>",width:3,height:2,density:4};
  const grid = generate(d);
  const svg = chartSVG(d,grid,estimate(d,grid));
  assert.equal(svg.includes(d.seed),false);
  assert.equal(svg.match(/<use href="#c\d+" x=/g).length,grid.cells.length);
  assert.match(svg,/strand metres/);
});

test("the v1 starter seed keeps its chart across revisions", () => {
  const d = {...defaults(),width:3,height:3,density:4};
  assert.equal(generate(d).cells.join(""),"542211234680221807011458187655501248066343468245853188257036532765148146631750560247530642102357742855234470642176655700873218070823176421112334");
});

test("rejects duplicate colors, overlong stacks and invalid geometry in shared links", () => {
  const d = defaults();
  for (const bad of [{colors:["#000000","#000000"]}, {layers:Array(33).fill(d.layers[0])},
    {layers:[{...d.layers[0],scale:0}]}, {pace:0}, {density:2.5}, {stitch:"missing"}])
    assert.throws(() => decode(encode({...d,...bad})));
});
