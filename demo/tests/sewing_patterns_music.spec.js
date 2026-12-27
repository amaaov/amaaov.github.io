const { test, expect } = require("@playwright/test");
const { withConsoleGuard } = require("./helpers");

test("sewing radio plays independently of chart edits, pauses, resumes and stops",async ({page})=>{
  const field=id=>page.locator("#"+id);
  const errors=await withConsoleGuard(page,async()=>{
    await page.goto("/demo/sewing_patterns/index.html");
    const recipe=page.url();
    await expect(field("musicPlay")).toHaveText("Play");
    await field("musicOptions").locator(":scope > summary").click();
    await field("musicSeed").fill("pond");
    await field("musicMood").selectOption("Wistful");
    await field("musicPlay").click();
    await expect(field("musicPlay")).toHaveText("Pause");
    await expect(field("nowPlaying")).toContainText("Wistful");
    await expect(field("voices input")).toHaveCount(5);
    await field("musicVolume").fill("25");
    await field("voices").locator("input").last().fill("0");
    expect(page.url()===recipe).toBe(true);
    await field("generate").click();
    await expect(field("musicSeed")).toHaveValue("pond");
    await expect(field("musicPlay")).toHaveText("Pause");
    for(const width of [1280,375]) {
      await page.setViewportSize({width,height:900});
      await field("music").scrollIntoViewIfNeeded();
      await field("music").screenshot({path:"../tmp/sewing-research/radio-"+width+".png"});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await field("musicPlay").click();
    await expect(field("musicPlay")).toHaveText("Resume");
    await field("musicPlay").click();
    await expect(field("musicPlay")).toHaveText("Pause");
    await field("musicStop").click();
    await expect(field("musicPlay")).toHaveText("Play");
    await expect(field("musicStop")).toBeDisabled();
  });
  expect(errors).toEqual([]);
});

test("the actual stereo graph produces soft phrases, decaying echoes, silence and a return",async ({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const result=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const next=score("water","Joyful"),bars=[];
    let time=.04;
    do {
      const bar=next();
      bars.push({bar,time});
      time+=240/bar.bpm;
    } while(bars.at(-1).bar.phase!=="Silence");
    bars.push({bar:next(),time});
    const rate=22050;
    const context=new OfflineAudioContext(2,Math.ceil(rate*(time+3)),rate);
    const mix=ensemble(context,"water");
    mix.out.connect(context.destination);
    for(const {bar,time} of bars) mix.play(bar,time);
    const sound=await context.startRendering();
    const l=sound.getChannelData(0),r=sound.getChannelData(1);
    let peak=0,stereo=0;
    for(let i=0;i<l.length;i++) {
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      stereo+=Math.abs(l[i]-r[i]);
    }
    const rms=(start,end)=>{
      const part=l.subarray(Math.floor(start*rate),Math.floor(end*rate));
      return Math.sqrt(part.reduce((s,v)=>s+v*v,0)/part.length);
    };
    const echo=bars.find(x=>x.bar.phase==="Echoes").time;
    const silent=bars.at(-2).time;
    return {peak,stereo:stereo/l.length,first:rms(.1,2),echo:rms(echo,echo+1),
      tail:rms(silent-1,silent),rest:rms(silent+.3,time-.1),back:rms(time+.1,time+2.9)};
  });
  expect(result.peak).toBeLessThan(.95);
  expect(result.stereo).toBeGreaterThan(.0001);
  expect(result.first).toBeGreaterThan(.001);
  expect(result.echo).toBeGreaterThan(result.tail);
  expect(result.echo).toBeGreaterThan(.0001);
  expect(result.rest).toBeLessThan(.00001);
  expect(result.back).toBeGreaterThan(.001);
});

test("every instrument sounds on its own and the mixer can silence all voices",async ({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const levels=await page.evaluate(async()=>{
    const {score,voices}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const next=score("reed","Sad");
    const intro=next();
    let song=next();
    while(song.phase!=="Theme") song=next();
    const results=[];
    for(let i=0;i<=voices.length;i++) {
      const rate=24000;
      const ctx=new OfflineAudioContext(2,rate*4,rate);
      const mix=ensemble(ctx,"reed");
      mix.out.connect(ctx.destination);
      mix.channels.forEach((g,j)=>g.gain.value=Number(j===i));
      mix.play({...intro,events:[]},0);
      mix.play(song,.02);
      const buffer=await ctx.startRendering();
      const energy=[0,1].map(ch=>buffer.getChannelData(ch).reduce((s,v)=>s+v*v,0));
      results.push(Math.sqrt((energy[0]+energy[1])/(2*buffer.length)));
    }
    return results;
  });
  expect(levels.pop()).toBeLessThan(.00001);
  for(const rms of levels) {
    expect(rms).toBeGreaterThan(.001);
    expect(rms).toBeLessThan(.22);
  }
});

test("audio failure leaves the pattern usable and can be retried",async ({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.evaluate(()=>{window.originalAudio=window.AudioContext;window.AudioContext=undefined;});
  await page.locator("#musicPlay").click();
  await expect(page.locator("#musicError")).toContainText("Audio unavailable");
  await page.locator("#generate").click();
  await expect(page.locator("#download")).toBeEnabled();
  await page.evaluate(()=>{window.AudioContext=window.originalAudio;});
  await page.locator("#musicPlay").click();
  await expect(page.locator("#musicPlay")).toHaveText("Pause");
  await page.locator("#musicStop").click();
});

test("radio can follow an edited pattern seed until the musician sets one, with live timbre controls",async({page})=>{
  const field=id=>page.locator("#"+id);
  await page.goto("/demo/sewing_patterns/index.html");
  await field("musicOptions").locator(":scope > summary").click();
  await field("seed").fill("ocean");
  await expect(field("musicSeed")).toHaveValue("ocean",{timeout:1200});
  await field("musicSeed").fill("cedar");
  await field("seed").fill("wind");
  await expect(field("musicSeed")).toHaveValue("cedar");
  await field("voices").getByLabel("Handpan technique").selectOption("Harmonics");
  await field("musicPlay").click();
  await field("skin").fill("90");
  await field("experiment").fill("100");
  await field("mixOptions").locator("summary").click();
  await field("trims").getByLabel("Resonance").fill("175");
  await expect(field("trims")).toContainText("175%");
  await expect(field("skinValue")).toHaveText("90%");
  await expect(field("effects")).toContainText("FM");
  await page.setViewportSize({width:375,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await field("mixOptions").screenshot({path:"../tmp/sewing-research/radio-effects.png"});
  await field("musicStop").click();
  await field("useSeed").click();
  await expect(field("musicSeed")).toHaveValue("wind");
});

test("a wet skin lowers the drum resonance and the tone stroke keeps a distinct midrange",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const result=await page.evaluate(async()=>{
    const {instruments}=await import("./instruments.mjs");
    const {score}=await import("./music.mjs");
    const rate=24000;
    async function stroke(technique,skin) {
      const ctx=new OfflineAudioContext(1,rate,rate);
      const note=instruments(ctx,[null,null,null,ctx.destination],43);
      const {fx}=score("earth")({skin,experiment:0});
      note({voice:3,beat:0,pan:0,drift:0,note:40,length:.5,level:.9,technique,touch:.6},0,.8,fx);
      const samples=(await ctx.startRendering()).getChannelData(0);
      let peak=0,power=0,mid=0;
      for(let f=40;f<=550;f+=2) {
        let c=0,s=0;
        for(let i=600;i<6000;i++) {
          const t=2*Math.PI*f*i/rate;
          c+=samples[i]*Math.cos(t);
          s+=samples[i]*Math.sin(t);
        }
        const energy=c*c+s*s;
        if(f>=150) mid+=energy;
        if(energy>power) {peak=f;power=energy;}
      }
      return {peak,mid};
    }
    return {dry:await stroke("Bass",0),wet:await stroke("Bass",1),tone:await stroke("Tone",0)};
  });
  expect(result.dry.peak).toBeGreaterThan(65);
  expect(result.dry.peak).toBeLessThan(110);
  expect(result.wet.peak).toBeLessThan(result.dry.peak*.85);
  expect(result.tone.mid).toBeGreaterThan(result.dry.mid);
  console.log("Djembe resonances (Hz)",result.dry.peak,result.wet.peak,result.tone.peak);
});

test("the open handpan keeps the Grip Algebra strike and beating tail",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const similarity=await page.evaluate(async()=>{
    const {generate,rate}=await import("../grip_game/timbre.mjs");
    const {instruments}=await import("./instruments.mjs");
    const {score}=await import("./music.mjs");
    const reference=generate(1,52);
    const ctx=new OfflineAudioContext(1,reference.length,rate);
    const note=instruments(ctx,[null,null,ctx.destination],43);
    note({voice:2,pan:0,drift:0,note:52,length:2,level:.9,technique:"Open",touch:.5},0,.8,score("earth")({experiment:0}).fx);
    const samples=(await ctx.startRendering()).getChannelData(0);
    function correlation(a,b) {
      let x=0,y=0,xy=0;
      for(let i=a;i<b;i++) {
        x+=samples[i]**2;
        y+=reference[i]**2;
        xy+=samples[i]*reference[i];
      }
      return xy/Math.sqrt(x*y);
    }
    return [correlation(0,rate/4),correlation(rate,rate*2)];
  });
  for(const part of similarity) expect(part).toBeGreaterThan(.99);
});

test("the full ensemble stays bounded during an experimental free passage",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const {peak,rms}=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const rate=24000;
    const ctx=new OfflineAudioContext(2,rate*14,rate);
    const mix=ensemble(ctx,"steel");
    mix.out.connect(ctx.destination);
    const next=score("steel","Wistful");
    const options={experiment:1,skin:1,trims:{fm:2,drive:2,resonance:2,compression:2,echo:2,room:2,cutoff:2}};
    let bar=next(options);
    mix.play({...bar,events:[]},0);
    while(bar.phase!=="Free play") bar=next(options);
    for(let i=0;i<3;i++) {
      mix.play(bar,.1+i*240/bar.bpm);
      bar=next(options);
    }
    const audio=await ctx.startRendering();
    let peak=0,power=0;
    for(const channel of [0,1]) for(const v of audio.getChannelData(channel)) {
      peak=Math.max(peak,Math.abs(v));
      power+=v*v;
    }
    return {peak,rms:Math.sqrt(power/(2*audio.length))};
  });
  expect(peak).toBeLessThan(.95);
  expect(rms).toBeGreaterThan(.001);
  expect(rms).toBeLessThan(.22);
});
