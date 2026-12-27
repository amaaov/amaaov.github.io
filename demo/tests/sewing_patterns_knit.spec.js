const {test,expect}=require("@playwright/test");
test("knit a flat or circular swatch, tune it down to a primitive and print the key",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.goto("/demo/sewing_patterns/index.html");
  await expect(el("craft")).toHaveValue("Knitting");
  await expect(el("rowGuide")).toContainText("Row 1");
  await el("nextRow").click();
  await expect(el("rowGuide")).toContainText("left to right");
  await el("work").selectOption("Round");
  await el("nextRow").click();
  await expect(el("rowGuide")).toContainText("right to left");
  await el("gaugeX").fill("25");
  await el("gaugeY").fill("30");
  await expect(el("total")).toHaveText("3,600");
  await el("motif").selectOption("Tie-dye rings");
  await el("shape").locator("summary").click();
  await el("basis").selectOption("Triangle");
  await el("detail").fill("0");
  await el("add").click();
  await el("transform").locator("summary").click();
  await el("opacity").fill("0");
  await expect(el("impact")).toContainText("0 of 3,600");
  await page.reload();
  await expect(el("work")).toHaveValue("Round");
  await expect(el("gaugeX")).toHaveValue("25");
  await el("booklet").click();
  await expect(page.locator(".zine-flow").filter({hasText:"Yarn key"}).first()).toContainText("Cast on 60");
  await expect(page.locator(".zine-flow use")).toHaveCount(3600);
});

test("the library, automatic layers and manual additions share the seven layer cap",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.goto("/demo/sewing_patterns/index.html");
  await page.setViewportSize({width:1280,height:940});
  await el("library").click();
  await page.getByRole("button",{name:"Honeycomb"}).click();
  await el("arrange").locator("summary").click();
  await el("copies").selectOption("6");
  await el("generateLayers").click();
  await expect(page.locator("#layers button")).toHaveCount(7);
  await expect(el("add")).toBeDisabled();
  await expect(el("generateLayers")).toBeDisabled();
  await el("generate").click();
  await expect(page.locator("#layers button")).toHaveCount(7);
  await page.setViewportSize({width:375,height:852});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("select a primitive from the library and measure the live chart",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.setViewportSize({width:1360,height:950});
  await page.goto("/demo/sewing_patterns/index.html");
  await page.screenshot({path:"../tmp/sewing-research/knit.png"});
  await el("library").click();
  await page.screenshot({path:"../tmp/sewing-research/shapes.png"});
  await page.getByRole("button",{name:"Circle",exact:true}).click();
  await expect(el("detail")).toHaveValue("0");
  await expect(el("basis")).toHaveValue("Circle");
  await expect(el("impact")).not.toContainText("0 of 2,688 cells change without this layer (0.0%)");
  await el("repeat").fill("3");
  await page.setViewportSize({width:375,height:852});
  await page.screenshot({path:"../tmp/sewing-research/knit-mobile.png",fullPage:true});
  await el("craft").selectOption("Embroidery");
  await expect(el("density")).toBeVisible();
  await el("craft").selectOption("Knitting");
  await expect(el("gaugeX")).toHaveValue("20");
  await expect(el("repeat")).toHaveValue("3");
});

test("two yarn knitting generates visible automatic layers and respects a fixed count",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.locator("#generate").click();
  const recipe=()=>page.evaluate(async()=> (await import("./pattern.mjs")).decode(location.hash));
  const first=await recipe();
  expect(first.layers.length).toBeGreaterThan(1);
  expect(await page.locator("tbody tr").count()).toBeLessThanOrEqual(2);
  await page.locator("#rules > summary").click();
  await page.locator('[data-lock="layers.length"]').check();
  await page.locator("#generate").click();
  expect((await recipe()).layers.length).toEqual(first.layers.length);
  await page.locator("#booklet").click();
  await page.emulateMedia({media:"print"});
  await expect(page.locator(".zine-flow").first()).toBeVisible();
  expect(await page.locator(".zine-flow").evaluateAll(nodes=>nodes.length>0&&nodes.every(el=>el.scrollHeight<=el.clientHeight+1))).toBe(true);
});

test("oversized old designs are refused without replacing their link or deleting saved work",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.evaluate(async()=>{
    const {decode,encode}=await import("./pattern.mjs");
    const old=decode(location.hash);
    old.layers=Array(8).fill(old.layers[0]);
    const hash=encode(old);
    localStorage.setItem("stitch-studio.history.v1",JSON.stringify([{hash,layer:0,time:Date.now()}]));
    location.hash=hash;
  });
  await expect(page.locator("#message")).toContainText("seven layers");
  expect(await page.evaluate(()=>JSON.parse(decodeURIComponent(location.hash.slice(4))).layers.length)).toBe(8);
  await page.locator("#generate").click();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("stitch-studio.history.v1")).some(entry=>
    JSON.parse(decodeURIComponent(entry.hash.slice(4))).layers.length===8))).toBe(true);
});

test("knitting technique constrains the chart, preview, guide and booklet",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.goto("/demo/sewing_patterns/index.html");
  await expect(el("technique")).toHaveValue("Stranded",{timeout:1500});
  const preview=()=>el("fabric").evaluate(c=>c.toDataURL());
  const before=await preview();
  await el("diameter").fill("3");
  expect(await preview()).not.toBe(before);
  await el("floatLimit").fill("0");
  await expect(el("share")).toBeDisabled();
  await el("floatLimit").fill("4");
  await el("work").selectOption("Round");
  await el("technique").selectOption("Intarsia");
  await expect(el("work")).toHaveValue("Flat");
  await expect(el("colorwork")).toContainText("bobbins");
  await el("technique").selectOption("Mosaic");
  await expect(el("stitch")).toHaveValue("Garter");
  await expect(el("work")).toBeDisabled();
  await page.reload();
  await expect(el("technique")).toHaveValue("Mosaic");
  await el("rowIndex").fill("4");
  await expect(el("rowGuide")).toContainText("yarn in front");
  await expect(el("colorwork")).toContainText("slipped");
  await page.setViewportSize({width:375,height:852});
  await el("technique").scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.screenshot({path:"../tmp/sewing-research/technique.png"});
  await el("booklet").click();
  await expect(page.locator(".zine-flow").filter({hasText:"Yarn key"}).first()).toContainText("Mosaic");
  expect(await page.locator('.zine-flow use[href$="-slip"]').count()).toBeGreaterThan(0);
});

test("yarn definition and dominance change the preview alone and carries affect the plan",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.goto("/demo/sewing_patterns/index.html");
  const picture=id=>el(id).evaluate(c=>c.toDataURL());
  const plain=await picture("fabric");
  const length=await el("length").textContent();
  await el("symbols").click();
  const key=await picture("chart");
  await el("preview").click();
  await el("dominant").selectOption("A");
  const strong=await picture("fabric");
  expect(strong).not.toBe(plain);
  await expect(el("finish")).toBeVisible({timeout:1500});
  await el("finish").selectOption("Bloom");
  expect(await picture("fabric")).not.toBe(strong);
  await expect(el("length")).toHaveText(length);
  await el("symbols").click();
  expect(await picture("chart")).toBe(key);
  await el("planning").locator("summary").click();
  await el("basisYarn").selectOption("Plain");
  await expect(el("length")).not.toHaveText(length);
  await el("craft").selectOption("Embroidery");
  await expect(el("knitControls")).toBeHidden();
  await expect(el("basisYarn")).toBeHidden();
});

test("a full yarn key fits the printed page with travel instructions",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.evaluate(async()=>{
    const {decode,encode}=await import("./pattern.mjs");
    const recipe=decode(location.hash);
    recipe.stitch="Seed stitch";
    recipe.layers[0].name="Tie-dye spiral";
    recipe.layers[0].colors=Array.from({length:12},(_,i)=>"#"+(i+1).toString(16).repeat(6));
    location.hash=encode(recipe);
  });
  await expect(page.locator("tbody tr")).toHaveCount(12);
  await page.locator("#booklet").click();
  await page.emulateMedia({media:"print"});
  const key=page.locator(".zine-flow").filter({hasText:"Yarn key"}).first();
  await expect(key).toContainText("Stranded");
  expect(await key.evaluate(e=>e.scrollHeight-e.clientHeight)).toBeLessThanOrEqual(1);
});
