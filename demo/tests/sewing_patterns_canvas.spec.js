const {test,expect}=require("@playwright/test");

const studio="/demo/sewing_patterns/index.html";
async function add(page,name) {
  await page.locator("#insert").click();
  await page.locator("dialog[open]").getByRole("button",{name,exact:true}).click();
}
async function drag(page,locator,dx,dy) {
  await locator.scrollIntoViewIfNeeded();
  const box=await locator.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+dx,y+dy,{steps:5});
  await page.mouse.up();
}

test("place, select, resize and duplicate independent elements on the knit canvas",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.setViewportSize({width:1280,height:920});
  await page.goto(studio);
  await el("template").selectOption("Hoodie");
  await add(page,"Circle");
  await expect(el("activeLayer")).toHaveText("Layer 2 of 2");
  await drag(page,el("fabric"),35,22);
  expect(Number(await el("left").inputValue())).toBeGreaterThan(50);
  expect(Number(await el("top").inputValue())).toBeGreaterThan(50);
  const old=Number(await el("layerWidth").inputValue());
  await drag(page,el("resizeElement"),25,15);
  expect(Number(await el("layerWidth").inputValue())).toBeGreaterThan(old);
  await el("duplicate").click();
  await expect(el("layers").locator("button")).toHaveCount(3);
  await el("elementList").selectOption("1");
  const x=Number(await el("left").inputValue());
  await el("viewport").focus();
  await page.keyboard.press("ArrowLeft");
  expect(Number(await el("left").inputValue())).toBeLessThan(x);
  await el("symbols").click();
  await el("fit").click();
  await el("chart").click({position:{x:1,y:1}});
  await expect(el("selection")).toBeHidden();
  await el("chart").click();
  await expect(el("selection")).toBeVisible();
  await page.reload();
  await expect(el("template")).toHaveValue("Hoodie");
  await expect(el("layers").locator("button")).toHaveCount(3);
  await el("booklet").click();
  await expect(el("status")).toContainText("A5 pages");
});

test("text color merge affects every font and selecting ink opens the right inspector",async({page})=>{
  await page.goto(studio);
  const el=id=>page.locator("#"+id);
  await el("craft").selectOption("Embroidery");
  await add(page,"Text");
  await el("editElement").click();
  await el("caption").fill("INK");
  const picture=()=>el("fabric").evaluate(c=>c.toDataURL());
  for(const font of ["Sans","Serif","Rounded","Heavy"]) {
    await el("textFont").selectOption(font);
    await el("textMerge").selectOption("Normal");
    const plain=await picture();
    await el("textMerge").selectOption("Contrast");
    expect(await picture()===plain).toBe(false);
  }
  await add(page,"Digits");
  await el("digitMerge").selectOption("Screen");
  await el("elementList").selectOption("1");
  await expect(el("textMerge")).toHaveValue("Contrast");
  await expect(el("caption")).toHaveValue("INK");
  await page.reload();
  await expect(el("digitMerge")).toHaveValue("Screen");
  const hit=await page.evaluate(async()=>{
    const {generate,decode}=await import("./pattern.mjs");
    const pick={},g=generate(decode(location.hash),-1,pick);
    const i=pick.layers.findIndex(k=>k===1);
    const {width,height}=document.querySelector("#fabric").getBoundingClientRect();
    return {x:(i%g.cols+.5)*width/g.cols,y:(Math.floor(i/g.cols)+.5)*height/g.rows};
  });
  await el("fabric").click({position:hit});
  await expect(el("caption")).toHaveValue("INK");
  await expect(el("lettering")).toHaveJSProperty("open",true);
});

for(const width of [375,1280]) test("garment and insert tools fit at "+width,async({page})=>{
  await page.setViewportSize({width,height:920});
  await page.goto(studio);
  await page.locator("#template").selectOption("Shirt");
  await page.locator("#insert").click();
  const dialog=page.locator("dialog[open]");
  expect(await dialog.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
  await page.screenshot({path:"../tmp/sewing-research/elements-"+width+".png"});
  await dialog.getByRole("button",{name:"Socks",exact:true}).click();
  await expect(page.locator("#garment")).toHaveValue("Socks");
  await page.locator("#template").selectOption("Rectangle");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await page.screenshot({path:"../tmp/sewing-research/canvas-"+width+".png"});
});

test("dragging text on a full motif moves the lettering alone and cancels cleanly",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.goto(studio);
  await el("lettering").locator("summary").click();
  await el("caption").fill("HHH");
  const point=await page.evaluate(async()=>{
    const {generate,decode}=await import("./pattern.mjs");
    const hit={},grid=generate(decode(location.hash),-1,hit);
    const i=hit.parts.indexOf("lettering");
    const r=document.querySelector("#fabric").getBoundingClientRect();
    return {x:(i%grid.cols+.5)*r.width/grid.cols,y:(Math.floor(i/grid.cols)+.5)*r.height/grid.rows};
  });
  const canvas=el("fabric");
  await canvas.scrollIntoViewIfNeeded();
  const box=await canvas.boundingBox();
  const move=async()=>{
    await page.mouse.move(box.x+point.x,box.y+point.y);
    await page.mouse.down();
    await page.mouse.move(box.x+point.x+30,box.y+point.y+15,{steps:4});
  };
  const picture=()=>canvas.evaluate(c=>c.toDataURL());
  const before=await picture();
  await move();
  await expect.poll(async()=>await picture()!==before,{timeout:1600}).toBe(true);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  expect(await picture()===before).toBe(true);
  await move();
  await page.mouse.up();
  expect(Number(await el("textX").inputValue())).toBeGreaterThan(50);
  await expect(el("x")).toHaveValue("0");
  await expect(el("layerWidth")).toHaveValue("100");
});

test("duplicating a tile keeps its cell dimensions without repartitioning the canvas",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.goto(studio);
  await el("arrangement").selectOption("Tile left");
  await el("add").click();
  const size=await el("frameSize").textContent();
  await el("duplicate").click();
  await expect(el("frameSize")).toHaveText(size,{timeout:1500});
  await expect(el("free")).toBeChecked();
  await el("elementList").selectOption("1");
  await expect(el("frameSize")).toHaveText(size);
});

test.describe("touch editing",()=>{
  test.use({hasTouch:true,viewport:{width:375,height:852}});
  test("a finger moves the selected element and pan mode leaves the design intact",async({page})=>{
    const el=id=>page.locator("#"+id);
    await page.goto(studio);
    await add(page,"Square");
    const client=await page.context().newCDPSession(page);
    async function swipe() {
      const r=await el("fabric").boundingBox();
      const finger=offset=>[{x:r.x+r.width/2+offset,y:r.y+r.height/2}];
      for(const [type,touchPoints] of [["touchStart",finger(0)],["touchMove",finger(32)],["touchEnd",[]]])
        await client.send("Input.dispatchTouchEvent",{type,touchPoints});
    }
    await swipe();
    await expect(el("left")).not.toHaveValue("50");
    await el("panCanvas").tap();
    const before=page.url();
    await swipe();
    expect(page.url()===before).toBe(true);
    await el("editElement").tap();
    await expect(el("garment")).toBeFocused();
    await el("toCanvas").tap();
    await expect(el("viewport")).toBeFocused();
  });
});

test("the garment canvas preserves the original stitches and reopens with its label",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.setViewportSize({width:1280,height:960});
  await page.goto(studio);
  const picture=()=>el("fabric").evaluate(c=>c.toDataURL());
  await el("width").fill("46");
  await el("height").fill("44");
  await el("insert").scrollIntoViewIfNeeded();
  const plain=await picture();
  await el("template").selectOption("Hoodie");
  const hoodie=await picture();
  expect(plain===hoodie).toBe(false);
  await el("template").selectOption("Rectangle");
  expect(await picture()===plain).toBe(true);
  await el("template").selectOption("Hoodie");
  await add(page,"Text");
  await el("caption").fill("N°5");
  await el("textSize").fill("17");
  await el("stroke").fill("2");
  await el("textMerge").selectOption("Difference");
  const merged=await picture();
  await el("textMerge").selectOption("Normal");
  expect(await picture()===merged).toBe(false);
  await el("viewport").focus();
  await page.keyboard.press("Escape");
  await el("viewport").blur();
  const labeled=await picture();
  expect(labeled===hoodie).toBe(false);
  await page.screenshot({path:"../tmp/sewing-research/hoodie.png"});
  await page.reload();
  await expect(el("caption")).toHaveValue("N°5");
  expect(await picture()===labeled).toBe(true);
});
