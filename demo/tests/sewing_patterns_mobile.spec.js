const { test, expect } = require("@playwright/test");

const studio="/demo/sewing_patterns/index.html";
test.use({viewport:{width:375,height:812},isMobile:true,hasTouch:true});

test("installing Stitch Studio opens Sewing radio without autoplay",async({playwright,baseURL,viewport,isMobile,hasTouch,launchOptions})=>{
  // Chrome disables installation in the default private test context.
  const context=await playwright.chromium.launchPersistentContext("",{...launchOptions,baseURL,viewport,isMobile,hasTouch});
  try {
    await checkLaunch(context.pages()[0]);
  } finally {
    await context.close();
  }
});

async function checkLaunch(page) {
  await page.goto(studio);
  const link=await page.locator('link[rel="manifest"]').getAttribute("href",{timeout:2000});
  const url=new URL(link,page.url());
  const manifest=await (await page.request.get(url.href)).json();
  expect(manifest.name).toContain("Stitch Studio");
  expect(manifest.display).toBe("standalone");
  expect(new URL(manifest.scope,url).pathname).toBe("/demo/sewing_patterns/");
  for(const size of [192,512]) {
    const icon=manifest.icons.find(i=>i.sizes===size+"x"+size);
    const response=await page.request.get(new URL(icon.src,url).href);
    expect(response.headers()["content-type"]).toBe("image/png");
  }
  const cdp=await page.context().newCDPSession(page);
  const {installabilityErrors}=await cdp.send("Page.getInstallabilityErrors");
  expect(installabilityErrors).toEqual([]);
  await page.goto("about:blank");
  await page.goto(new URL(manifest.start_url,url).href);
  await expect(page.locator("#musicPlay")).toBeInViewport();
  await expect(page.locator("#musicPlay")).toHaveText("Play");
  await expect(page.locator("#error")).toBeEmpty();
  await page.screenshot({path:"../tmp/sewing-research/radio-launch.png"});
}

test("system playback controls respect pause and stop, including a return to the page",async({page})=>{
  await page.addInitScript(()=>{
    window.actions={};
    Object.defineProperty(navigator,"audioSession",{value:{type:"auto"}});
    Object.defineProperty(navigator,"mediaSession",{value:{
      setActionHandler(name,handler) {
        window.actions[name]=handler;
      }
    }});
  });
  await page.goto(studio);
  const button=page.locator("#musicPlay");
  await button.click();
  await expect(button).toHaveText("Pause");
  expect(await page.evaluate(()=>[navigator.audioSession.type,navigator.mediaSession.metadata?.title,
    navigator.mediaSession.playbackState])).toEqual(["playback","Sewing radio","playing"]);
  await page.evaluate(()=>window.actions.pause());
  await expect(button).toHaveText("Resume");
  await page.evaluate(()=>{
    window.actions.pause();
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(await page.evaluate(()=>navigator.mediaSession.playbackState)).toBe("paused");
  await page.evaluate(()=>window.actions.play());
  await expect(button).toHaveText("Pause");
  await page.evaluate(()=>window.actions.stop());
  await expect(button).toHaveText("Play");
  expect(await page.evaluate(()=>[navigator.audioSession.type,navigator.mediaSession.metadata,
    navigator.mediaSession.playbackState,window.actions.play])).toEqual(["auto",null,"none",null]);
});

test("the radio recovers from browser suspension and closure without system controls",async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,"mediaSession",{value:undefined});
    window.AudioContext=class extends AudioContext {
      constructor() {super(); window.radio=this;}
    };
  });
  await page.goto(studio);
  const button=page.locator("#musicPlay");
  await button.click();
  await expect(button).toHaveText("Pause");
  await page.evaluate(()=>window.radio.suspend());
  await expect(button).toHaveText("Resume",{timeout:2000});
  await page.screenshot({path:"../tmp/sewing-research/radio-interrupted.png"});
  await button.click();
  await expect(button).toHaveText("Pause");
  expect(await page.evaluate(()=>window.radio.state)).toBe("running");
  await page.evaluate(()=>window.radio.close());
  await expect(button).toHaveText("Play");
  await expect(page.locator("#musicError")).toContainText("Playback stopped");
  await button.click();
  await expect(button).toHaveText("Pause");
  await expect(page.locator("#musicError")).toBeEmpty();
  await page.locator("#musicStop").click();
});

test("hiding the studio queues music across a six second timer stall",async({page})=>{
  await page.goto(studio);
  await page.evaluate(()=>{
    // Leave the audio clock and rendering active while withholding periodic JS callbacks.
    window.setInterval=()=>0;
    window.AudioContext=class extends AudioContext {
      constructor() {super(); window.radio=this;}
    };
  });
  await page.locator("#musicPlay").click();
  await expect(page.locator("#musicPlay")).toHaveText("Pause");
  await page.evaluate(()=>{
    Object.defineProperty(document,"hidden",{value:true,configurable:true});
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForFunction(()=>window.radio.currentTime>=6.5);
  await page.evaluate(()=>{
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.locator("#musicTime")).toHaveText(/00:0[5-9]/);
  await page.locator("#musicStop").click();
});
