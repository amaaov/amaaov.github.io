const {test,expect}=require("@playwright/test");
const {withConsoleGuard}=require("./helpers");

test("stereo controls hold the current spectrum, release on seek and retain settings",async({page})=>{
  const errors=await withConsoleGuard(page,async()=>{
    await page.goto("/demo/sewing_patterns/");
    await page.locator("#musicOptions > summary").click();
    await page.locator("#fieldOptions > summary").click();
    const hold=page.locator("#fieldHold");
    await expect(hold).toBeDisabled();
    await page.locator("#musicPlay").click();
    await expect(page.locator("#musicTime")).toHaveText("00:01");
    await page.locator("#fieldGrains").fill("65");
    await hold.click();
    await expect(hold).toHaveText("Release spectrum");
    await page.locator("#musicPlay").click();
    await expect(page.locator("#musicPlay")).toHaveText("Resume");
    await page.locator("#musicForward").click();
    await expect(hold).toHaveText("Hold spectrum");
    await expect(page.locator("#fieldGrains")).toHaveValue("65");
    await page.locator("#musicPlay").click();
    for(const width of [375,1280]) {
      await page.setViewportSize({width,height:900});
      await page.locator("#fieldOptions").screenshot({path:"../tmp/sewing-research/field-"+width+".png"});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.locator("#fieldEnabled").uncheck();
    await expect(hold).toBeDisabled();
    await page.locator("#musicStop").click();
    await expect(page.locator("#musicError")).toBeEmpty();
  });
  expect(errors).toEqual([]);
});

test("the shared room widens a centred phrase and holds its pitch until release",async({page})=>{
  await page.goto("/demo/sewing_patterns/");
  const results=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {loadField,controls}=await import("./stereo.mjs");
    const {score}=await import("./music.mjs");
    const rate=24000;
    async function render(depth,freeze=false,max=false) {
      const ctx=new OfflineAudioContext(2,rate*6,rate);
      await loadField(ctx);
      let failed=false;
      const mix=ensemble(ctx,"loom",()=>{failed=true;});
      mix.out.connect(ctx.destination);
      mix.channels.at(-1).gain.value=0;
      const knobs=Object.fromEntries(Object.entries(controls).map(([k,[,v]])=>[k,max?1:v/100]));
      mix.field.adjust({...knobs,depth});
      const bar=score("loom")({trims:{room:0,echo:0,drive:0,compression:0}});
      mix.play({...bar,events:[],fadeIn:0},0);
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.value=440;
      gain.gain.value=max?.6:.085;
      osc.connect(gain).connect(mix.channels[4]);
      osc.start(.1);
      osc.stop(.7);
      let held=false;
      if(freeze) {
        ctx.suspend(.5).then(()=>{held=mix.field.hold();return ctx.resume();});
        ctx.suspend(2.5).then(()=>{mix.field.release();return ctx.resume();});
      }
      const audio=await ctx.startRendering();
      const l=audio.getChannelData(0),r=audio.getChannelData(1);
      let side=0,mid=0,late=0,tail=0,peak=0;
      for(let i=0;i<l.length;i++) {
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
        if(i<rate) {
          side+=(l[i]-r[i])**2;
          mid+=(l[i]+r[i])**2;
        }
        if(i>=rate*1.8 && i<rate*2.4) late+=l[i]**2+r[i]**2;
        if(i>=rate*5.4) tail+=l[i]**2+r[i]**2;
      }
      function magnitude(hz) {
        let x=0,y=0;
        for(let i=rate*1.8;i<rate*2.4;i++) {
          const phase=i*2*Math.PI*hz/rate;
          x+=l[i]*Math.cos(phase);
          y+=l[i]*Math.sin(phase);
        }
        return Math.hypot(x,y);
      }
      return {failed,held,width:Math.sqrt(side/mid),mid,late,tail,peak,pitch:magnitude(440),other:magnitude(490)};
    }
    return [await render(0),await render(.6),await render(1,true),await render(1,true,true)];
  });
  const [off,room,frozen]=results;
  for(const sample of results) {
    expect(sample.failed).toBe(false);
    expect(sample.peak).toBeLessThan(.95);
  }
  expect(off.width).toBeLessThan(.001);
  expect(room.width).toBeGreaterThan(.04);
  expect(room.mid).toBeGreaterThan(off.mid*.6);
  expect(frozen.held).toBe(true);
  expect(frozen.late).toBeGreaterThan(room.late*4);
  expect(frozen.pitch).toBeGreaterThan(frozen.other*5);
  expect(frozen.tail).toBeLessThan(frozen.late*.01);
});

test("playback survives an unavailable stereo processor",async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(BaseAudioContext.prototype,"audioWorklet",{get:()=>undefined}));
  await page.goto("/demo/sewing_patterns/");
  await page.locator("#musicPlay").click();
  await expect(page.locator("#fieldStatus")).toContainText("unavailable");
  await expect(page.locator("#fieldHold")).toBeDisabled();
  await expect(page.locator("#musicTime")).toHaveText("00:01");
  await page.locator("#musicStop").click();
  await expect(page.locator("#fieldStatus")).toBeEmpty();
});

test("the same eight bars with and without the shared room keep a stable centre",async({page})=>{
  test.setTimeout(90000);
  await page.goto("/demo/sewing_patterns/");
  const report=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {loadField,controls}=await import("./stereo.mjs");
    const {score}=await import("./music.mjs");
    const seed="pulse",next=score(seed,"Wistful"),rate=44100;
    const bars=Array.from({length:8},()=>next({blend:{tempo:98},tranceChance:0}));
    const length=bars.reduce((t,b)=>t+b.duration,0)+3;
    async function render(enabled) {
      const ctx=new OfflineAudioContext(2,Math.ceil(rate*length),rate);
      if(enabled) await loadField(ctx);
      const mix=ensemble(ctx,seed,enabled?()=>{throw Error("Field unavailable");}:undefined);
      if(enabled) mix.field.adjust(Object.fromEntries(Object.entries(controls).map(([k,[,v]])=>[k,v/100])));
      mix.out.connect(ctx.destination);
      mix.channels.at(-1).gain.value=0;
      let t=.05;
      for(const bar of bars) {
        mix.play(bar,t);
        t+=bar.duration;
      }
      mix.out.gain.setValueAtTime(1,length-.55);
      mix.out.gain.linearRampToValueAtTime(0,length);
      const audio=await ctx.startRendering(),l=audio.getChannelData(0),r=audio.getChannelData(1);
      const pcm=new Int16Array(2*l.length);
      let mid=0,side=0,peak=0;
      for(let i=0;i<l.length;i++) {
        mid+=(l[i]+r[i])**2;
        side+=(l[i]-r[i])**2;
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
        pcm[2*i]=Math.round(32767*l[i]);
        pcm[2*i+1]=Math.round(32767*r[i]);
      }
      const bytes=new Uint8Array(pcm.buffer);
      let encoded="";
      for(let i=0;i<bytes.length;i+=24576)
        encoded+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)));
      return {peak,width:Math.sqrt(side/mid),centre:Math.sqrt(mid/l.length)/2,encoded};
    }
    return {rate,seed,original:await render(false),room:await render(true)};
  });
  const {original,room,rate}=report;
  const fs=require("node:fs"),folder="../tmp/sewing-research";
  fs.mkdirSync(folder,{recursive:true});
  for(const name of ["original","room"]) {
    const data=Buffer.from(report[name].encoded,"base64"),header=Buffer.alloc(44);
    delete report[name].encoded;
    header.write("RIFF");
    header.writeUInt32LE(data.length+36,4);
    header.write("WAVEfmt ",8);
    header.writeUInt32LE(16,16);
    header.writeUInt16LE(1,20);
    header.writeUInt16LE(2,22);
    header.writeUInt32LE(rate,24);
    header.writeUInt32LE(rate*4,28);
    header.writeUInt16LE(4,32);
    header.writeUInt16LE(16,34);
    header.write("data",36);
    header.writeUInt32LE(data.length,40);
    fs.writeFileSync(folder+"/"+name+".wav",Buffer.concat([header,data]));
  }
  fs.writeFileSync(folder+"/stereo.json",JSON.stringify(report,null,2)+"\n");
  expect(room.peak).toBeLessThan(.95);
  expect(room.centre/original.centre).toBeGreaterThan(.8);
  expect(room.centre/original.centre).toBeLessThan(1.2);
  expect(room.width).toBeGreaterThan(original.width);
});
