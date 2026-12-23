const {test, expect} = require("@playwright/test");

test.describe.configure({mode:"default"});

test("a frame timestamp just before a pad hit draws the first frame of the effect",async ({page})=>{
  await page.goto("/demo/grip_game/index.html")
  const result=await page.evaluate(async ()=>{
    const {Scene}=await import("./scene.mjs")
    const {compile}=await import("./engine.mjs")
    const canvas=document.createElement("canvas")
    const host=document.body.appendChild(document.createElement("div"))
    host.style.cssText="width:1008px;height:732px"
    const scene=new Scene(canvas,host)
    const p=compile(0)
    const draw=now=>{
      scene.draw({p,mode:"home",t:0,clock:0,now,due:[0,0],down:0})
      return canvas.toDataURL()
    }
    scene.flash(1,true,1000)
    const early=draw(999.9),start=draw(1000)
    return {startsAtZero:early===start,animates:draw(1050)!==start}
  })
  expect(result).toEqual({startsAtZero:true,animates:true})
})

for(const [locale,width] of [["fi-FI",320],["en-US",1280]]){
  test("combine timing, holds and multiplex throws "+locale,async ({browser},info)=>{
    const page=await browser.newPage({locale,viewport:{width,height:800}})
    const errors=[]
    page.on("pageerror",error=>errors.push(error.message))
    const control=key=>page.locator('[data-act="'+key+'"]')
    const word=page.locator("#notation")
    await page.goto("/demo/grip_game/index.html")
    await page.locator("#generator").click()
    for(const option of ["balls-7","timing-hybrid","holds-on","multiplex-on"])await control(option).click()
    expect(await page.locator("#panel").evaluate(p=>p.scrollWidth<=p.clientWidth)).toBe(true)
    await page.locator("#modalHeading").scrollIntoViewIfNeeded()
    await page.screenshot({path:info.outputPath("filters.png")})
    await control("generate").click()
    const first=await word.textContent()
    expect(first).toContain("(")
    expect(first).toContain("[")
    expect(first).toMatch(/2(?!x)/)
    await page.reload()
    await expect(word).toHaveText(first)
    await page.keyboard.press("g")
    await expect(word).not.toHaveText(first)
    await expect(word).toHaveText(/\(/)
    await page.locator("#pattern").click()
    for(const option of ["timing-hybrid","holds-on","multiplex-on"])await expect(control(option)).toHaveAttribute("aria-pressed","true")
    await control("timing-sync").click()
    await control("holds-off").click()
    await control("multiplex-off").click()
    await control("generate").click()
    await expect(word).toHaveText(/^\([^()]+\)\([^()]+\)$/)
    await expect(word).not.toHaveText(/\[|2(?!x)/)
    await page.locator("#pattern").click()
    await control("hold-all").click()
    await expect(word).toHaveText("([2222],[222])")
    await page.locator("#labButton").click()
    await expect(page.locator("#labBits .lit")).toHaveCount(7)
    await page.locator("#labTitle").click()
    await control("flash-hold").click()
    await expect(page.locator("#labTitle")).toContainText("([4444],[444])")
    await page.screenshot({path:info.outputPath("flash-lab.png")})
    await page.locator("#leaveLab").click()
    await expect(page.locator("#hint")).toBeInViewport({ratio:1})
    await page.screenshot({path:info.outputPath("flash-home.png")})
    await page.locator("#start").click()
    await expect(page.locator("#bits span")).toHaveCount(7)
    await page.screenshot({path:info.outputPath("flash-play.png")})
    expect(errors).toEqual([])
    await page.close()
  })
}

for (const [locale, width] of [["fi-FI",390], ["en-US",1280]]) {
  test("play, solve a grip tour, scrub and answer a phrase "+locale, async ({browser}, info) => {
    const page = await browser.newPage({locale, viewport:{width,height:844}, hasTouch:width<500});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("/demo/grip_game/index.html");
    const click = selector => page.locator(selector).click();
    await expect(page.locator("#start")).toContainText(width===390?"Aloita peli":"Start game");
    await page.screenshot({path:info.outputPath("lake.png")});
    await click("#tourButton");
    for (const digit of "213213") await page.keyboard.press(digit);
    await expect(page.locator(".tip.win")).toBeVisible();
    await page.keyboard.press("Escape");
    await click("#labButton");
    await click("#labNext");
    await expect(page.locator("#seek")).not.toHaveValue("0");
    await click("#leaveLab");
    await click("#playMusic");
    await click("#arrH");
    await expect(page.locator("#arrH")).toHaveAttribute("aria-pressed","true");
    await click("#arrO");
    await expect(page.locator("#arrO")).toHaveAttribute("aria-pressed","true");
    await page.screenshot({path:info.outputPath("music.png")});
    await click("#jamEcho");
    await expect(page.locator("#jamEcho")).toHaveAttribute("aria-pressed","true");
    if (width<500) await page.locator(".playPad").first().tap();
    else await page.keyboard.press("a");
    await click("#jamExit");
    await click("#start");
    await expect(page.locator("#game")).toHaveAttribute("data-mode","play");
    await page.keyboard.press("p");
    await expect(page.locator("dialog")).toBeVisible();
    expect(errors).toEqual([]);
    await page.close();
  });
}

for(const [locale,width] of [["fi-FI",360],["en-US",1280]]){
  test("generate and replay a seven-ball pattern "+locale,async ({browser},info)=>{
    const page=await browser.newPage({locale,viewport:{width,height:800}})
    const errors=[]
    page.on("pageerror",error=>errors.push(error.message))
    await page.goto("/demo/grip_game/index.html")
    await page.locator("#generator").click({timeout:2000})
    await page.locator('[data-act="balls-7"]').click()
    await page.screenshot({path:info.outputPath("generator.png")})
    await page.locator('[data-act="generate"]').click()
    const word=await page.locator("#notation").innerText()
    await expect(page.locator("#name")).toHaveText(width===360?"7 palloa":"7 balls")
    await page.reload()
    await expect(page.locator("#notation")).toHaveText(word)
    await page.screenshot({path:info.outputPath("seven.png")})
    await page.locator("#labButton").click()
    await expect(page.locator("#labBits span")).toHaveCount(7)
    await page.locator("#labNext").click()
    const title=await page.locator("#labTitle").innerText()
    await page.locator("#labTitle").click()
    await page.locator('[data-act="generate"]').click()
    await expect(page.locator("#labTitle")).not.toHaveText(title)
    await expect(page.locator("#labBits span")).toHaveCount(7)
    await page.locator("#leaveLab").click()
    const next=await page.locator("#notation").innerText()
    await page.locator("#start").click()
    await expect(page.locator("#bits span")).toHaveCount(7)
    await page.keyboard.press("p")
    await page.locator('dialog [data-act="start"]').click()
    await expect(page.locator("#current")).toContainText(next)
    await page.keyboard.press("p")
    await page.locator('dialog [data-act="home"]').click()
    await page.locator("#pattern").click()
    await page.locator('[data-act="pattern-0"]').click()
    await expect(page.locator("#notation")).toHaveText("3")
    expect(errors).toEqual([])
    await page.close()
  })
}

test('remix keeps the throws, changes the landscape and survives reload',async ({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/demo/grip_game/index.html')
  await page.keyboard.press('g')
  const word=await page.locator('#notation').innerText()
  const {width,height}=page.viewportSize()
  const view=()=>page.screenshot({clip:{x:0,y:height*.32,width,height:height*.4}})
  const first=await view()
  await page.locator('#remix').click({timeout:2000})
  const second=await view()
  expect(second.equals(first)).toBe(false)
  await expect(page.locator('#notation')).toHaveText(word)
  await page.reload()
  expect((await view()).equals(second)).toBe(true)
  await page.keyboard.press('v')
  expect((await view()).equals(second)).toBe(false)
  await expect(page.locator('#notation')).toHaveText(word)
  await page.screenshot({path:info.outputPath('variation.png')})
})

test('tuning follows the player from settings into sound play and back',async ({page},info)=>{
  await page.setViewportSize({width:360,height:800})
  await page.goto('/demo/grip_game/index.html')
  const tuning=n=>page.locator('dialog [data-act="edo-'+n+'"]')
  await page.click('#settings')
  await tuning(24).click({timeout:2000})
  await expect(tuning(24)).toHaveAttribute('aria-pressed','true')
  await page.screenshot({path:info.outputPath('steps.png')})
  await page.keyboard.press('Escape')
  await page.click('#playMusic')
  await page.click('#jamMix')
  await expect(tuning(24)).toHaveAttribute('aria-pressed','true')
  await tuning(31).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('#jamInfo')).toContainText('31 EDO')
  await page.screenshot({path:info.outputPath('tuned.png')})
  await page.reload()
  await page.click('#settings')
  await expect(tuning(31)).toHaveAttribute('aria-pressed','true')
})
