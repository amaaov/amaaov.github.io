const {test,expect}=require("@playwright/test");
const studio="/demo/sewing_patterns/index.html";
const turn=async(page,canvas)=>{
  const rect=await canvas.boundingBox();
  const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+rect.width*.19,y+26,{steps:4});
  await page.mouse.up();
};

test("try the chart on each garment, rotate it and adjust placement without editing the recipe",async({page})=>{
  const el=id=>page.locator("#"+id),canvas=el("model");
  await page.setViewportSize({width:1280,height:960});
  await page.goto(studio);
  await el("larger").click();
  const zoom=await el("fit").innerText(),url=page.url();
  expect(zoom).toBe("200%");
  const picture=()=>canvas.evaluate(c=>c.toDataURL());
  await el("view3d").click({timeout:1800});
  await expect(canvas).toBeVisible();
  await expect(el("viewport")).toBeHidden();
  const images=new Set();
  for(const name of ["Shirt","Hoodie","Hat","Jacket","Pants","Socks"]) {
    await el("modelName").selectOption(name);
    await expect(canvas).toHaveAccessibleName(new RegExp(name));
    const pixels=await canvas.evaluate(c=>{
      const data=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
      let dark=0,light=0;
      for(let i=0;i<data.length;i+=4) if(data[i+3]) {
        if(data[i]<95) dark++;
        if(data[i]>145) light++;
      }
      return Math.min(dark,light);
    });
    expect(pixels,name).toBeGreaterThan(100);
    images.add(await picture());
    await el("fitting").screenshot({path:"../tmp/sewing-research/model-"+name+".png"});
  }
  expect(images.size).toBe(6);
  await el("modelName").selectOption("Hoodie");
  await el("modelFront").click();
  const front=await picture();
  await turn(page,canvas);
  await expect.poll(async()=>await picture()!==front).toBe(true);
  await el("modelFront").click();
  expect(await picture()===front).toBe(true);
  await el("modelBack").click();
  expect(await picture()===front).toBe(false);
  await el("modelFront").click();
  for(const [id,value] of [["patternScale","150"],["patternAcross","27"],["patternDown","13"]]) {
    const before=await picture();
    await el(id).fill(value);
    await expect.poll(async()=>await picture()!==before).toBe(true);
  }
  await el("larger").click();
  await expect(el("fit")).not.toHaveText("100%");
  await el("preview").click();
  await expect(el("fit")).toHaveText(zoom);
  expect(page.url()===url).toBe(true);
});

test("3D uses the unmasked design, updates live and leaves the original chart intact",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.goto(studio);
  await el("template").selectOption("Shirt");
  await el("view3d").click({timeout:1800});
  await expect(el("modelName")).toHaveValue("Shirt");
  const frame=()=>el("model").evaluate(c=>c.toDataURL());
  const full=await frame();
  await el("preview").click();
  await el("template").selectOption("Rectangle");
  await el("view3d").click();
  expect(await frame()===full).toBe(true);
  await el("motif").selectOption("Checks");
  await expect.poll(async()=>await frame()!==full).toBe(true);
  await el("craft").selectOption("Embroidery");
  await el("placement").selectOption("Single");
  await el("modelFront").click();
  const single=await frame();
  await el("modelBack").click();
  expect(await frame()===single).toBe(false);
  await el("modelFront").click();
  await el("width").fill("0");
  await expect(el("download")).toBeDisabled();
  expect(await frame()===single).toBe(true);
  await el("width").fill("24");
  await el("symbols").click();
  await expect(el("chart")).toBeVisible();
  await expect(el("motif")).toHaveValue("Checks");
});

test.describe("phone",()=>{
  test.use({hasTouch:true,viewport:{width:375,height:852}});
  test("turn the garment with touch and keyboard at phone width",async({page})=>{
    await page.goto(studio);
    await page.locator("#view3d").tap({timeout:1800});
    const canvas=page.locator("#model"),box=await canvas.boundingBox();
    const client=await page.context().newCDPSession(page);
    const finger=x=>[{x:box.x+x,y:box.y+box.height/2}];
    const picture=()=>canvas.evaluate(c=>c.toDataURL());
    const before=await picture();
    for(const [type,touchPoints] of [["touchStart",finger(100)],["touchMove",finger(175)],["touchEnd",[]]])
      await client.send("Input.dispatchTouchEvent",{type,touchPoints});
    await expect.poll(async()=>await picture()!==before).toBe(true);
    const after=await picture();
    await canvas.press("ArrowRight");
    await expect.poll(async()=>await picture()!==after).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    await page.screenshot({path:"../tmp/sewing-research/fitting-phone.png"});
  });
});

test("apply to sleeves only, inspect at full zoom, and reset placement",async({page})=>{
  const el=id=>page.locator("#"+id);
  await page.setViewportSize({width:1280,height:960});
  await page.goto(studio);
  await el("view3d").click();
  await el("modelName").selectOption("Jacket");
  await el("modelArea").selectOption("Sleeves");
  await el("placement").selectOption("Wrap");
  const frame=()=>el("model").evaluate(c=>c.toDataURL());
  const before=await frame();
  await page.screenshot({path:"../tmp/sewing-research/sleeves.png"});
  await el("larger").click();
  await el("modelPan").click();
  const close=await frame();
  await turn(page,el("model"));
  await expect.poll(async()=>await frame()!==close).toBe(true);
  await el("modelReset").click();
  expect(await frame()===before).toBe(true);
  await el("modelName").selectOption("Hat");
  await expect(el("modelArea")).toHaveValue("All");
  await expect(el("modelArea")).toBeDisabled();
});
