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
    await page.getByLabel("Clarinet technique").selectOption("Multiphonics");
    await field("musicPlay").click();
    await expect(field("musicPlay")).toHaveText("Pause");
    await expect(field("nowPlaying")).toContainText("Wistful");
    await expect(field("voices input")).toHaveCount(5);
    await field("musicVolume").fill("25");
    await page.getByLabel("Nature sounds").fill("20");
    await expect(field("natureValue")).toHaveText("20%");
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

test("the actual stereo graph produces soft phrases, decaying echoes, silence with nature muted and a return",async ({page})=>{
  // Rendering the entire seeded piece through the first rest takes over
  // 30 seconds on some hosts, even with no extra patch selected.
  test.setTimeout(90000);
  await page.goto("/demo/sewing_patterns/index.html");
  const result=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const next=score("water","Joyful"),bars=[];
    let time=.04;
    do {
      const bar=next({silence:1,rest:1,fadeOut:2});
      bars.push({bar,time});
      time+=bar.duration;
    } while(bars.at(-1).bar.phase!=="Rest");
    bars.push({bar:next(),time});
    const rate=22050;
    const context=new OfflineAudioContext(2,Math.ceil(rate*(time+3)),rate);
    const mix=ensemble(context,"water");
    mix.channels.at(-1).gain.value=0;
    mix.out.connect(context.destination);
    for(const {bar,time} of bars) mix.play(bar,time);
    const sound=await context.startRendering();
    const l=sound.getChannelData(0),r=sound.getChannelData(1);
    let peak=0,stereo=0,side=0,mid=0;
    for(let i=0;i<l.length;i++) {
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      stereo+=Math.abs(l[i]-r[i]);
      side+=(l[i]-r[i])**2;
      mid+=(l[i]+r[i])**2;
    }
    const rms=(start,end)=>{
      const part=l.subarray(Math.floor(start*rate),Math.floor(end*rate));
      return Math.sqrt(part.reduce((s,v)=>s+v*v,0)/part.length);
    };
    const echo=bars.find(x=>x.bar.phase==="Echoes").time;
    const silent=bars.at(-2).time;
    return {peak,width:Math.sqrt(side/mid),stereo:stereo/l.length,first:rms(.1,2),echo:rms(echo,echo+1),
      tail:rms(silent-1,silent),rest:rms(silent+.3,time-.1),back:rms(time+.1,time+2.9)};
  });
  console.log("Stereo side/mid RMS",result.width,"peak",result.peak);
  expect(result.width).toBeGreaterThan(.32);
  expect(result.width).toBeLessThan(.85);
  expect(result.peak).toBeLessThan(.95);
  expect(result.stereo).toBeGreaterThan(.0001);
  expect(result.first).toBeGreaterThan(.001);
  expect(result.echo).toBeGreaterThan(result.tail);
  expect(result.echo).toBeGreaterThan(.0001);
  expect(result.rest).toBeLessThan(.00001);
  expect(result.back).toBeGreaterThan(.001);
});

test("each instrument and nature sound on their own and the mixer can mute all six",async ({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const levels=await page.evaluate(async()=>{
    const {score,voices}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const next=score("reed","Sad");
    const intro=next();
    let song=next();
    while(song.phase!=="Theme") song=next();
    const results=[];
    for(let i=-1;i<=voices.length;i++) {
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
  expect(levels.shift()).toBeLessThan(.00001);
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
    let start=.1;
    for(let i=0;i<3;i++) {
      mix.play(bar,start);
      start+=bar.duration;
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

for(const extended of [false,true]) test("changing meters at maximum tempo with "+(extended?"all extensions":"the default blend"),async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const readings=await page.evaluate(async extended=>{
    const {score}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const next=score("exchange"),rate=24000;
    const blend=extended?{tempo:180,polytempo:.66,improvise:1,micro:1,noise:.4,chip:.7}:{tempo:180};
    const bars=[];
    let time=0,sections=0;
    for(let i=0;i<120;i++) {
      const bar=next({blend,silence:0,tranceChance:0});
      if(bar.phase!=="Free play") {
        if(sections===2) break;
        continue;
      }
      if(!bar.bar) sections++;
      bars.push({bar,time});
      time+=bar.duration;
    }
    const ctx=new OfflineAudioContext(2,Math.ceil(time*rate),rate);
    const mix=ensemble(ctx,"exchange");
    mix.channels.at(-1).gain.value=0;
    mix.out.connect(ctx.destination);
    for(const entry of bars) mix.play(entry.bar,entry.time);
    const audio=await ctx.startRendering();
    return bars.map(({time,bar})=>{
      let peak=0,power=0;
      for(const channel of [0,1]) {
        const samples=audio.getChannelData(channel).subarray(time*rate,(time+bar.duration)*rate);
        for(const v of samples) {
          peak=Math.max(peak,Math.abs(v));
          power+=v*v;
        }
      }
      return {peak,rms:Math.sqrt(power/(2*rate*bar.duration))};
    });
  },extended);
  expect(readings.length).toBeGreaterThanOrEqual(20);
  expect(readings.length).toBeLessThanOrEqual(28);
  for(const {peak,rms} of readings) {
    expect(peak).toBeLessThan(.95);
    expect(rms).toBeGreaterThan(.001);
  }
});

test("clarinet pressure changes tone colour with FM off and the tongue cuts the air early",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const result=await page.evaluate(async()=>{
    const {instruments}=await import("./instruments.mjs");
    const rate=48000;
    async function play(technique,touch) {
      const ctx=new OfflineAudioContext(1,rate*1.5,rate);
      const note=instruments(ctx,[null,null,null,null,ctx.destination],43);
      note({voice:4,pan:0,drift:0,note:69,length:1,level:1,technique,touch},0,1,{fm:0});
      const data=(await ctx.startRendering()).getChannelData(0);
      function bin(hz) {
        let c=0,s=0;
        for(let i=rate*.25;i<rate*.45;i++) {
          const phase=2*Math.PI*hz*i/rate;
          c+=data[i]*Math.cos(phase);
          s+=data[i]*Math.sin(phase);
        }
        return c*c+s*s;
      }
      // Include vibrato sidebands when comparing the partials.
      function amplitude(h) {
        let power=0;
        for(let hz=440*h-25;hz<=440*h+25;hz+=5) power+=bin(hz);
        return Math.sqrt(power)*10/rate;
      }
      const rms=(a,b)=>Math.sqrt(data.slice(a*rate,b*rate).reduce((s,v)=>s+v*v,0)/((b-a)*rate));
      return {fundamental:amplitude(1),third:amplitude(3)/amplitude(1),second:amplitude(2)/amplitude(1),
        attack:rms(.01,.05),late:rms(.8,.9)};
    }
    return {soft:await play("Legato",.25),firm:await play("Legato",1),
      airy:await play("Breathy",.6),tongue:await play("Tongued",.6)};
  });
  console.log("Clarinet third/fundamental RMS",result.soft.third,result.firm.third);
  for(const sound of Object.values(result)) {
    expect(sound.fundamental).toBeGreaterThan(.025);
    expect(sound.third).toBeGreaterThan(sound.second);
  }
  expect(Math.abs(result.soft.third-result.firm.third)).toBeGreaterThan(.025);
  expect(result.tongue.attack).toBeGreaterThan(result.airy.attack);
  expect(result.tongue.late).toBeLessThan(result.soft.late*.1);
});

test("quiet stereo nature sounds precede the music and continue across gaps until muted",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const levels=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {score}=await import("./music.mjs");
    const rate=24000,ctx=new OfflineAudioContext(2,rate*23,rate);
    const mix=ensemble(ctx,"steel"),next=score("steel","Wistful");
    mix.out.connect(ctx.destination);
    let time=1.2;
    while(time<23) {
      const bar=next();
      mix.play({...bar,events:[]},time);
      time+=bar.duration;
    }
    mix.channels.at(-1).gain.setValueAtTime(0,21);
    const audio=await ctx.startRendering();
    const l=audio.getChannelData(0),r=audio.getChannelData(1);
    let stereo=0,peak=0;
    const windows=Array.from({length:23},(_,j)=>{
      let sum=0;
      for(let i=rate*j;i<rate*(j+1);i++) {
        sum+=l[i]**2+r[i]**2;
        stereo+=(l[i]-r[i])**2;
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      }
      return Math.sqrt(sum/(2*rate));
    });
    return {windows,peak,side:Math.sqrt(stereo/audio.length)};
  });
  const active=levels.windows.slice(0,21);
  console.log("Nature RMS range",Math.min(...active),Math.max(...active),"peak",levels.peak);
  expect(Math.min(...active)).toBeGreaterThan(.0005);
  expect(Math.max(...active)).toBeLessThan(.015);
  expect(levels.peak).toBeLessThan(.09);
  expect(levels.side).toBeGreaterThan(.001);
  expect(levels.windows.at(-1)).toBeLessThan(.00001);
});

test("the radio shows the selected tuning, progression and pulse and keeps nature layers independent",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const field=id=>page.locator("#"+id);
  await field("musicOptions").locator(":scope > summary").click();
  await field("composition").locator("summary").click();
  await field("radioScale").selectOption("Rast");
  await field("progression").selectOption("Fourths");
  await field("radioRhythm").selectOption("Aksak");
  await field("silence").fill("0");
  await field("fadeIn").fill("0");
  await field("fadeOut").fill("3");
  await field("rest").fill("4.5");
  await page.getByLabel("Djembe entry").selectOption("Loop");
  await field("landscape").locator("summary").click();
  await page.getByLabel("Birds").fill("0");
  await field("musicPlay").click();
  await expect(field("effects")).toContainText("Rast · Fourths · Aksak");
  await expect(field("composition")).toContainText("4.5 beats");
  await expect(field("landscape")).toContainText("0%");
  await expect(field("musicPlay")).toHaveText("Pause");
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:900});
    expect(await field("music").evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await field("music").screenshot({path:"../tmp/sewing-research/composition-"+width+".png"});
  }
  await field("musicStop").click();
});

test("birds, surf, wind, foliage, rain and insects each produce a distinct seeded stereo signal",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const levels=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {score}=await import("./music.mjs");
    const reports=[];
    for(const layer of ["Birds","Waves","Wind","Forest","Rain","Insects","Birds"]) {
      const rate=24000,ctx=new OfflineAudioContext(2,rate*12,rate);
      const mix=ensemble(ctx,"canopy");
      mix.out.connect(ctx.destination);
      for(const [name,node] of Object.entries(mix.layers)) node.gain.value=Number(name===layer);
      mix.play({...score("canopy")(),events:[],duration:12},0);
      const buffer=await ctx.startRendering();
      const l=buffer.getChannelData(0),r=buffer.getChannelData(1);
      let energy=0,side=0,high=0,peak=0;
      for(let i=1;i<l.length;i++) {
        energy+=l[i]**2+r[i]**2;
        side+=(l[i]-r[i])**2;
        high+=(l[i]-l[i-1])**2+(r[i]-r[i-1])**2;
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      }
      reports.push({rms:Math.sqrt(energy/(2*l.length)),side:side/energy,high:high/energy,peak});
    }
    return reports;
  });
  expect(levels.pop()).toEqual(levels[0]);
  for(const {rms,side,peak} of levels) {
    expect(rms).toBeGreaterThan(.0005);
    expect(side).toBeGreaterThan(.01);
    expect(peak).toBeLessThan(.09);
  }
  expect(levels[0].high).toBeGreaterThan(levels[2].high);
  expect(levels[3].high).toBeGreaterThan(levels[1].high);
});

test("zero and gradual fades control the musical bus independently of nature",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const levels=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {score}=await import("./music.mjs");
    const rate=24000;
    async function render(fade) {
      const ctx=new OfflineAudioContext(2,rate*6,rate);
      const mix=ensemble(ctx,"gate");
      mix.channels.at(-1).gain.value=0;
      mix.out.connect(ctx.destination);
      const first=score("gate")({fadeIn:fade});
      const bar={...first,bpm:60,duration:4,events:[]};
      // A sustained reference makes the bus envelope directly measurable.
      const tone=ctx.createOscillator();
      tone.connect(mix.channels[1]);
      tone.start();
      mix.play(bar,0);
      mix.play({...bar,fadeIn:undefined,fadeOut:fade,duration:2},4);
      const data=(await ctx.startRendering()).getChannelData(0);
      return [.25,3,5.75].map(t=>data.slice(t*rate,(t+.05)*rate).reduce((s,v)=>s+v*v,0));
    }
    return {cut:await render(0),smooth:await render(2)};
  });
  const {cut,smooth}=levels;
  for(const n of cut) expect(n).toBeGreaterThan(.1);
  expect(smooth[1]).toBeCloseTo(cut[1],3);
  for(const i of [0,2]) {
    expect(smooth[i]).toBeGreaterThan(.005*cut[i]);
    expect(smooth[i]).toBeLessThan(.04*cut[i]);
  }
});

test("pan locks steer the dry instrument and larger spaces delay reflections and lengthen decay",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const result=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {score}=await import("./music.mjs");
    const rate=24000;
    async function render(pan,space,wet) {
      const ctx=new OfflineAudioContext(2,rate*3,rate);
      const mix=ensemble(ctx,"stage");
      mix.out.connect(ctx.destination);
      mix.channels.at(-1).gain.value=0;
      const bar=score("stage")({entries:{2:"Loop"},pans:{2:pan},space,fadeIn:0,
        techniques:{2:"Muted"},trims:{room:wet?2:0,echo:0}});
      const strike=bar.events.find(e=>e.voice===2);
      mix.play({...bar,events:[{...strike,beat:0}]},0);
      const audio=await ctx.startRendering();
      const energy=(side,start,end)=>audio.getChannelData(side).slice(start*rate,end*rate).reduce((s,v)=>s+v*v,0);
      return {left:energy(0,0,.4),right:energy(1,0,.4),late:energy(0,1.2,2.4),
        reflection:audio.getChannelData(1).findIndex(x=>Math.abs(x)>.0001)/rate};
    }
    return {left:await render(-1,0,false),right:await render(1,0,false),
      small:await render(-1,0,true),large:await render(-1,1,true)};
  });
  expect(result.left.left).toBeGreaterThan(.01);
  expect(result.right.right).toBeGreaterThan(.01);
  expect(result.left.right).toBeLessThan(.000001);
  expect(result.right.left).toBeLessThan(.000001);
  expect(result.small.reflection).toBeGreaterThan(0);
  expect(result.large.reflection-result.small.reflection).toBeGreaterThan(.015);
  expect(result.large.late).toBeGreaterThan(Math.max(.00001,10*result.small.late));
});

test("pan and space can follow the score or stay locked while the radio plays",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.locator("#musicOptions > summary").click();
  await page.locator("#stage > summary").click();
  const control=name=>page.getByLabel(name,{exact:true});
  const bass=control("Dub bass pan"),auto=control("Auto Dub bass pan");
  await expect(auto).toBeChecked();
  await bass.fill("-65");
  await expect(auto).not.toBeChecked();
  await expect(bass).toHaveAttribute("aria-valuetext","L 65");
  await control("Space size").fill("85");
  await expect(control("Auto space size")).not.toBeChecked();
  await control("Pan motion").fill("75");
  await control("Pan period").fill("4");
  await control("Stereo width").fill("80");
  await page.locator("#musicPlay").click();
  await expect(page.locator("#effects")).toContainText("Space 85%");
  await expect(bass).toHaveValue("-65");
  await control("Clarinet pan").fill("100");
  await expect(control("Auto Clarinet pan")).not.toBeChecked();
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:900});
    const panel=page.locator("#stage");
    expect(await panel.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await panel.screenshot({path:"../tmp/sewing-research/stage-"+width+".png"});
  }
  await auto.check();
  await control("Auto space size").check();
  await expect(auto).toBeChecked();
  await page.locator("#musicStop").click();
});

test("linking music reads the last valid stitch chart and preserves an independent seed",async({page})=>{
  const field=id=>page.locator("#"+id);
  await page.goto("/demo/sewing_patterns/index.html");
  await page.locator("#musicOptions > summary").click();
  const link=page.getByRole("checkbox",{name:"Link music to stitches"});
  const music=field("musicSeed"),pattern=await field("seed").inputValue(),url=page.url();
  await expect(link).not.toBeChecked();
  await music.fill("independent");
  await link.check();
  const original=await music.inputValue();
  expect(original).not.toBe(pattern);
  expect(original).not.toBe("independent");
  await expect(music).not.toBeEditable();
  await expect(field("newMusic")).toBeDisabled();
  expect(page.url()).toBe(url);
  await field("motif").selectOption("Diamonds");
  await expect(field("seed")).toHaveValue(pattern);
  await expect(music).not.toHaveValue(original);
  const diamonds=await music.inputValue();
  const opening=await page.evaluate(async seed=>{
    const {score}=await import("./music.mjs");
    const {mood,phase,bpm,genre}=score(seed)({blend:{}});
    return mood+" · "+phase+" · "+bpm+" bpm · "+genre;
  },diamonds);
  await field("larger").click();
  await field("seed").fill("");
  await expect(field("download")).toBeDisabled();
  await expect(music).toHaveValue(diamonds);
  await field("seed").fill(pattern);
  await field("musicPlay").click();
  await expect(field("musicPlay")).toHaveText("Pause");
  await expect(field("nowPlaying")).toHaveText(opening);
  await field("craft").selectOption("Embroidery");
  await expect(music).toHaveValue(diamonds);
  await expect(field("musicHint")).toContainText("Chart changed");
  await field("musicPlay").click();
  await expect(field("musicPlay")).toHaveText("Resume");
  await field("motif").selectOption("Checks");
  await expect(music).toHaveValue(diamonds);
  await field("musicStop").click();
  await expect(music).not.toHaveValue(diamonds);
  const embroidery=await music.inputValue();
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:900});
    expect(await field("music").evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await field("music").screenshot({path:"../tmp/sewing-research/chart-music-"+width+".png"});
  }
  await link.uncheck();
  await expect(music).toHaveValue("independent");
  await expect(music).toBeEditable();
  await field("useSeed").click();
  await link.check();
  await expect(music).toHaveValue(embroidery);
  await link.uncheck();
  await expect(music).toHaveValue(pattern);
  await page.reload();
  await page.locator("#musicOptions > summary").click();
  await link.check();
  await expect(music).toHaveValue(embroidery);
});

test("a sustained bass bridges the bar line and glides between written pitches",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const levels=await page.evaluate(async()=>{
    const {instruments}=await import("./instruments.mjs");
    const rate=24000,ctx=new OfflineAudioContext(1,rate*5,rate);
    const play=instruments(ctx,[null,ctx.destination],43);
    for(const [start,from,note] of [[0,33,45],[2,45,33]]) {
      play({voice:1,technique:"Glide",pan:0,drift:0,note,from,length:2,sustain:true,
        touch:.7,level:1},start,1,{fm:0});
    }
    const a=(await ctx.startRendering()).getChannelData(0);
    const rms=(t,len)=>Math.sqrt(a.slice(rate*t,rate*(t+len)).reduce((s,v)=>s+v*v,0)/(rate*len));
    const pitch=t=>{
      let n=0;
      for(let j=t*rate;j<(t+.2)*rate;j++) if(a[j]<0 && a[j+1]>=0) n++;
      return n*5;
    };
    return {start:pitch(.2),high:pitch(1.7),end:pitch(3.7),middle:rms(1.98,.04),tail:rms(4.5,.4)};
  });
  expect(levels.high).toBeGreaterThan(95);
  expect(levels.start).toBeLessThan(75);
  expect(levels.end).toBeLessThan(75);
  expect(levels.middle).toBeGreaterThan(.04);
  expect(levels.tail).toBeLessThan(.0001);
});

test("start a collective passage, cue the return and stop without resetting the chart",async({page})=>{
  const field=id=>page.locator("#"+id);
  await page.goto("/demo/sewing_patterns/index.html");
  const url=page.url();
  await page.locator("#musicOptions > summary").click();
  await page.locator("#trance > summary").click();
  await field("tranceGroup").selectOption("Group");
  await field("tranceStyle").selectOption("Techno");
  await field("tranceSeconds").selectOption("30");
  await field("tranceChance").fill("0");
  await field("tranceCue").click();
  await expect(field("nowPlaying")).toContainText("Trance");
  await expect(field("tranceStatus")).toContainText("Techno");
  await expect(field("voices")).toContainText("Loop");
  await expect(field("voices")).toContainText("Solo");
  await expect(field("tranceCue")).toHaveText("Return together");
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:900});
    expect(await field("music").evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await field("trance").screenshot({path:"../tmp/sewing-research/trance-"+width+".png"});
  }
  await field("tranceCue").click();
  await expect(field("nowPlaying")).toContainText("Reunion",{timeout:12000});
  await field("musicStop").click();
  await expect(field("tranceCue")).toHaveText("Play trance");
  await expect(field("tranceStatus")).toBeEmpty();
  expect(page.url()).toBe(url);
});

test("every collective texture renders across bar lines within the mix limits",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const results=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {textures}=await import("./trance.mjs");
    const {ensemble}=await import("./mix.mjs");
    const results=[];
    for(const style of textures) {
      const rate=24000,ctx=new OfflineAudioContext(2,rate*12,rate);
      const mix=ensemble(ctx,"choir");
      mix.out.connect(ctx.destination);
      mix.channels.at(-1).gain.value=0;
      const next=score("choir","Joyful");
      let time=0;
      while(time<12) {
        const bar=next({tranceGroup:"All",tranceStyle:style,tranceSeconds:30,
          rhythm:"Dub",cue:time===0?"enter":"",experiment:1});
        mix.play(bar,time);
        time+=bar.duration;
      }
      const audio=await ctx.startRendering();
      let peak=0,power=0,min=Infinity;
      for(let i=rate;i<audio.length;i+=rate) {
        let sum=0;
        for(const channel of [0,1]) {
          const data=audio.getChannelData(channel);
          for(let j=i;j<i+rate;j++) {
            sum+=data[j]**2;
            peak=Math.max(peak,Math.abs(data[j]));
          }
        }
        min=Math.min(min,Math.sqrt(sum/(2*rate)));
        power+=sum;
      }
      results.push({style,peak,min,rms:Math.sqrt(power/(2*11*rate))});
    }
    return results;
  });
  for(const {style,peak,rms,min} of results) {
    expect(min,style).toBeGreaterThan(.0001);
    expect(peak,style).toBeLessThan(.95);
    expect(rms,style).toBeLessThan(.22);
  }
});

test("generated faders shape a sounding voice and respect its manual volume",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const levels=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {score}=await import("./music.mjs");
    const rate=24000;
    // Compare matching instants so the compressor settles identically.
    async function render(points) {
      const ctx=new OfflineAudioContext(2,rate*3,rate);
      const mix=ensemble(ctx,"level");
      mix.channels.at(-1).gain.value=0;
      mix.out.connect(ctx.destination);
      const bar=score("level")({fadeIn:0,trims:{room:0,echo:0,drive:0,compression:0}});
      bar.fx.moves.level1={span:2,points};
      const tone=ctx.createOscillator();
      mix.channels[1].gain.value=.02;
      mix.channels[1].gain.setValueAtTime(0,2.5);
      tone.connect(mix.channels[1]);
      tone.start();
      mix.play({...bar,events:[]},0);
      const data=(await ctx.startRendering()).getChannelData(0);
      return [.1,1,2.1,2.8].map(t=>Math.sqrt(data.slice(t*rate,(t+.05)*rate).reduce((s,v)=>s+v*v,0)));
    }
    const flat=await render([1]),moving=await render([1,.8,.25]);
    return [moving[0],moving[1]/flat[1],moving[2]/flat[2],moving[3]];
  });
  expect(levels[0]).toBeGreaterThan(.1);
  expect(levels[1]).toBeCloseTo(.8,1);
  expect(levels[2]).toBeCloseTo(.25,1);
  expect(levels[3]).toBeLessThan(.0001);
});

test("fader readouts glide within a bar, freeze on pause and leave manual controls alone",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const field=id=>page.locator("#"+id);
  for(const id of ["musicOptions","stage","mixOptions"]) await page.locator("#"+id+" > summary").click();
  await field("musicSeed").fill("silk");
  await field("nature").fill("0");
  await field("faderSpeed").fill("155",{timeout:1500});
  await field("quickMoves").uncheck();
  await field("panPeriod").fill("2");
  await field("pan1").fill("-55");
  const volume=page.getByLabel("Dub bass volume",{exact:true});
  await volume.fill("32");
  await field("musicPlay").click();
  await expect(field("effects")).toContainText("Feedback");
  const samples=await page.evaluate(async()=>{
    const values=[];
    for(let i=0;i<12;i++) {
      values.push(document.querySelector("#pan0").value);
      await new Promise(resolve=>setTimeout(resolve,65));
    }
    return values;
  });
  expect(new Set(samples).size).toBeGreaterThan(3);
  await expect(field("pan1")).toHaveValue("-55");
  await expect(volume).toHaveValue("32");
  await expect(page.locator("#voices small").first()).toContainText("Auto");
  await field("musicPlay").click();
  await expect(field("musicPlay")).toHaveText("Resume");
  const frozen=await field("effects").textContent(),pan=await field("pan0").inputValue();
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:900});
    const panel=field("music");
    expect(await panel.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await panel.screenshot({path:"../tmp/sewing-research/faders-"+width+".png"});
  }
  await expect(field("effects")).toHaveText(frozen);
  await expect(field("pan0")).toHaveValue(pan);
  await field("musicPlay").click();
  await expect(field("pan0")).not.toHaveValue(pan);
  await field("musicStop").click();
  await expect(field("effects")).toBeEmpty();
  await expect(page.locator("#voices small").first()).toBeEmpty();
});

test("every pitch in a moving drone keeps its phase across the bar line",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const error=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {instruments}=await import("./instruments.mjs");
    const rate=24000;
    async function render(bars) {
      const next=score("drone"),ctx=new OfflineAudioContext(2,rate*2,rate);
      const play=instruments(ctx,[ctx.destination],43);
      for(let i=0;i<bars;i++) {
        const bar=next({cue:"enter",tranceStyle:"Drone",tranceGroup:"All"});
        for(const e of bar.events.filter(e=>e.voice===0)) {
          play({...e,pan:i-1,drift:2/bars,length:2/bars},i,1,{fm:0});
        }
      }
      return (await ctx.startRendering()).getChannelData(1);
    }
    const whole=await render(1),split=await render(2);
    // Compare the end of the pan, after the brief join between positions.
    return whole.slice(-rate/10).reduce((max,x,i)=>Math.max(max,Math.abs(x-split[i+rate*1.9])),0);
  });
  expect(error).toBeLessThan(.001);
});

test("genre blend previews the seeded mix and pins chosen parameters for playback",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const field=id=>page.locator("#"+id);
  await page.locator("#musicOptions > summary").click();
  await expect(field("nowPlaying")).toContainText(" × ");
  await field("musicSeed").fill("warp");
  await page.locator("#genreOptions > summary").click();
  await expect(field("blendEnabled")).toBeChecked();
  const tempo=page.getByRole("slider",{name:"Tempo",exact:true});
  await tempo.fill("168");
  await page.getByRole("slider",{name:"Breaks",exact:true}).fill("95");
  await expect(page.getByLabel("Auto Tempo",{exact:true})).not.toBeChecked();
  const preview=await field("genreName").textContent();
  expect(preview).toContain(" × ");
  await expect(field("nowPlaying")).toContainText(preview);
  await field("musicPlay").click();
  await expect(field("nowPlaying")).toContainText("168 bpm");
  await expect(field("genreName")).toHaveText(preview);
  await expect(field("nowPlaying")).toContainText(preview);
  await expect(tempo).toBeDisabled();
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:900});
    expect(await field("music").evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await field("genreOptions").screenshot({path:"../tmp/sewing-research/blend-"+width+".png"});
  }
  await field("musicStop").click();
  await expect(tempo).toBeEnabled();
  await expect(tempo).toHaveValue("168");
  await field("genreOptions").screenshot({path:"../tmp/sewing-research/blend-edit-375.png"});
  await page.getByRole("slider",{name:"Breaks",exact:true}).fill("0");
  await expect(field("genreName")).not.toHaveText(preview);
  await field("blendReset").click();
  await expect(page.getByLabel("Auto Tempo",{exact:true})).toBeChecked();
  await field("blendEnabled").uncheck();
  await expect(field("genreName")).toBeHidden();
  await expect(field("nowPlaying")).toContainText("Ambient dub");
  await field("musicPlay").click();
  const classic=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {mood,phase,bpm}=score("warp")();
    return mood+" · "+phase+" · "+bpm+" bpm";
  });
  await expect(field("nowPlaying")).toHaveText(classic);
  await field("musicStop").click();
});

test("blended ensemble renders distinct quiet and dense performances at the same tempo",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const levels=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const render=async x=>{
      const next=score("weft");
      const blend={tempo:180,breaks:x,syncopation:x,swing:x,runs:x,attack:x,repeat:1,color:x};
      let bar;
      do { bar=next({blend,tranceChance:0}); } while(bar.phase!=="Together");
      const ctx=new OfflineAudioContext(2,48000,24000);
      const mix=ensemble(ctx,"weft");
      mix.channels.at(-1).gain.value=0;
      mix.out.connect(ctx.destination);
      mix.play({...bar,fadeIn:0},0);
      return (await ctx.startRendering()).getChannelData(0);
    };
    const a=await render(0),b=await render(1);
    const rms=line=>Math.sqrt(line.reduce((sum,n)=>sum+n*n,0)/line.length);
    return {soft:rms(a),dense:rms(b),difference:rms(a.map((v,i)=>v-b[i])),
      peak:b.reduce((peak,v,i)=>Math.max(peak,Math.abs(v),Math.abs(a[i])),0)};
  });
  expect(levels.soft).toBeGreaterThan(.001);
  expect(levels.dense).toBeGreaterThan(.001);
  expect(levels.difference).toBeGreaterThan(.001);
  expect(levels.peak).toBeLessThan(.95);
});

test("clarinet colours can be auditioned, tuned and returned to Auto",async({page},info)=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.locator("#musicOptions > summary").click();
  const voice=page.getByLabel("Clarinet technique");
  await expect(voice.getByRole("option",{name:"Vargan"})).toHaveCount(0);
  await voice.selectOption("Legato");
  await page.locator("#reedOptions > summary").click();
  const focus=page.getByRole("slider",{name:"Harmonic focus"});
  const auto=page.getByLabel("Auto harmonic focus");
  await expect(auto).toBeChecked();
  await focus.fill("7.25");
  await expect(focus).toHaveValue("7.25");
  for(const name of ["Reed edge","Reed spread","Impact","Damping","Turbulence"]) {
    await page.getByRole("slider",{name,exact:true}).fill("45");
    await expect(page.getByLabel("Auto "+name.toLowerCase(),{exact:true})).not.toBeChecked();
  }
  await expect(auto).not.toBeChecked();
  await page.getByLabel("Colour depth").fill("85");
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:900});
    await page.locator("#reedOptions").screenshot({path:info.outputPath("reed-"+width+".png")});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  const preview=page.locator("#reedPreview");
  await preview.click();
  await expect(preview).toBeDisabled();
  await expect(preview).toBeEnabled();
  await expect(page.locator("#musicPlay")).toHaveText("Play");
  await auto.check();
  await expect(focus).toHaveAttribute("aria-valuetext","Auto");
  await page.getByRole("slider",{name:"Impact",exact:true}).fill("100");
  await page.locator("#musicPlay").click();
  await expect(preview).toBeDisabled();
  await expect(page.locator("#musicPlay")).toHaveText("Pause");
  await page.locator("#musicStop").click();
  await expect(preview).toBeEnabled();
  await expect(page.locator("#musicError")).toBeEmpty();
});

test("continuous clarinet controls reach the radio output, depth zero restores the dry reed",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const {levels,selected,unselected}=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const rate=24000;
    async function render(reed,reedDepth,solo=true,target) {
      const next=score("reed","Wistful");
      let bar;
      do {
        bar=next({reed,techniques:{4:"Legato"},entries:{4:"Unique"},reedDepth,experiment:1,
          tranceChance:0,blend:{tempo:120,sustain:.5,attack:.8,ambience:1}});
      } while(bar.phase!=="Together");
      if(target!==undefined) {
        const note=bar.events.find(e=>e.voice===4);
        bar.events=[note,{...note,level:0}];
        if(bar.fx.reed) bar.fx.reed.index=target;
      }
      const ctx=new OfflineAudioContext(2,rate*3,rate);
      const mix=ensemble(ctx,"reed");
      if(solo) mix.channels.forEach((g,i)=>g.gain.value=Number(i===4));
      mix.out.connect(ctx.destination);
      mix.play({...bar,fadeIn:0},0);
      return (await ctx.startRendering()).getChannelData(0);
    }
    const rms=data=>Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length);
    const dry=await render({},0);
    const distance=data=>rms(data.map((x,i)=>x-dry[i]));
    const results=[];
    for(const shape of [{},{edge:1},{spread:1},{air:1},{air:1,damping:1},{impact:1},{impact:1,damping:1},
      {impact:.32,damping:.73,spread:.49,air:.12,edge:.64,partial:3.75}]) {
      const controls={edge:0,spread:0,air:0,impact:0,damping:0,...shape};
      const wet=await render(controls,1),band=await render(controls,1,false);
      results.push({name:JSON.stringify(controls),level:rms(wet),change:distance(wet),dry:distance(await render(controls,0)),
        peak:band.reduce((p,x)=>Math.max(p,Math.abs(x)),0),power:rms(band)});
    }
    const reference=await render({},0,true,0);
    async function compare(index) {
      const pair=await render({edge:1},1,true,index);
      return rms(pair.map((x,i)=>x-reference[i]));
    }
    return {levels:results,selected:await compare(0),unselected:await compare(1)};
  });
  expect(selected).toBeGreaterThan(.0001);
  expect(unselected).toBeLessThan(.000001);
  for(const {name,level,change,dry,peak,power} of levels) {
    expect(level,name).toBeGreaterThan(.0001);
    expect(change,name).toBeGreaterThan(.001);
    expect(dry,name).toBeLessThan(.000001);
    expect(peak,name).toBeLessThan(.95);
    expect(power,name).toBeLessThan(.22);
  }
});

test("performance controls can be pinned, auditioned in the radio and released",async({page},info)=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.locator("#musicOptions > summary").click();
  await page.locator("#performanceOptions > summary").click();
  for(const name of ["Evolution","Listening","Strike position","Material damping","Stiffness"])
    await page.getByRole("slider",{name,exact:true}).fill("75");
  const pin=page.getByLabel("Auto strike position");
  await expect(pin).not.toBeChecked();
  await page.locator("#musicPlay").click();
  await expect(page.locator("#ensembleState")).toContainText("Energy");
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:900});
    await page.locator("#performanceOptions").screenshot({path:info.outputPath("performance-"+width+".png")});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await pin.check();
  await expect(pin).toBeChecked();
  await page.locator("#musicStop").click();
  await expect(page.locator("#ensembleState")).toBeEmpty();
});

test("the actual audio path responds to material settings and yields to a competing solo",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const result=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {score}=await import("./music.mjs");
    const rate=24000;
    async function render(voice,position,listening=0) {
      const ctx=new OfflineAudioContext(1,rate,rate);
      const mix=ensemble(ctx,"grain");
      const b=score("grain")({experiment:1,material:{position,damping:.3,stiffness:.7},listening,
        trims:{echo:0,room:0,drive:0,compression:0}});
      const note={voice,technique:["Cloud","Pluck","Open","Tone"][voice],note:55,beat:0,
        length:1.6,level:.78,pan:0,drift:0,touch:.65};
      b.events=[note,{...note,voice:4,technique:"Legato"}];
      b.roles=["Support","Support","Support","Support","Solo"];
      b.fx.moves["level"+voice]={points:[1],span:1};
      mix.channels.forEach((g,i)=>g.gain.value=Number(i===voice));
      mix.out.connect(ctx.destination);
      mix.play({...b,fadeIn:0},0);
      return (await ctx.startRendering()).getChannelData(0);
    }
    const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
    const changes=[];
    for(const voice of [1,2,3]) {
      const a=await render(voice,.1),b=await render(voice,.8);
      changes.push(rms(a.map((x,i)=>x-b[i]))/rms(a));
    }
    return {changes,ratio:rms(await render(0,.1,1))/rms(await render(0,.1))};
  });
  for(const change of result.changes) expect(change).toBeGreaterThan(.01);
  expect(result.ratio).toBeLessThan(.95);
});

test("the style browser separates historical scores from distance and keeps manual pins",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.locator("#musicOptions > summary").click();
  await page.locator("#genreOptions > summary").click();
  const order=page.getByLabel("Browse by"),style=page.getByLabel("Starting style");
  const detail=page.locator("#styleDetail");
  await order.selectOption("distance");
  await expect(style.locator("option").nth(1)).toContainText("Harsh noise");
  await style.selectOption("Harsh noise");
  await expect(detail).toContainText("Popularity —");
  await order.selectOption("rarity");
  await expect(style.locator("option").nth(1)).toContainText("Synthwave");
  await style.selectOption("Jungle");
  await expect(detail).toContainText("Popularity 56/100");
  await expect(detail).toContainText("Rarity 53/100");
  await order.selectOption("confidence");
  await expect(style.locator("option").nth(1)).toContainText("Rock");
  await style.selectOption("Dark jazz");
  await expect(detail).toContainText("Confidence —");
  await order.selectOption("isolation");
  await expect(style.locator("option").nth(1)).toContainText("Synthwave");
  await style.selectOption("Harsh noise");
  await order.selectOption("popularity");
  await expect(style).toHaveValue("Harsh noise");
  await style.selectOption("Musique concrète");
  await expect(detail).toContainText("Popularity 0/100");
  await page.locator("#blendTempo").fill("112");
  await style.selectOption("Free jazz");
  await expect(page.locator("#blendTempo")).toHaveValue("112");
  await expect(page.locator("#blendimprovise")).toHaveValue("100");
  for(const width of [375,1280]) {
    await page.setViewportSize({width,height:900});
    const panel=page.locator("#genreOptions");
    expect(await panel.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
    await panel.screenshot({path:"../tmp/sewing-research/styles-"+width+".png"});
  }
  await page.locator("#musicPlay").click();
  await expect(style).toBeDisabled();
  await expect(page.locator("#nowPlaying")).toContainText("112 bpm · Free jazz");
  await page.locator("#musicStop").click();
  await page.locator("#blendReset").click();
  await expect(style).toHaveValue("");
  await expect(page.locator("#blendimprovise")).toHaveValue("0");
  await page.locator("#styleTour").check();
  await expect(page.locator("#genreName")).toHaveText("Musique concrète");
  await order.selectOption("distance");
  await expect(page.locator("#genreName")).toHaveText("Harsh noise");
  await page.locator("#blendReset").click();
  await expect(page.locator("#styleTour")).not.toBeChecked();
});

for(const phase of ["Together","Free play"]) test("noise and chip wave change the rendered pad in "+phase,async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const result=await page.evaluate(async phase=>{
    const {score}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    async function render(extra) {
      const next=score("loom");
      let bar;
      do {bar=next({blend:{style:"Jazz",tempo:120,sustain:0,attack:.9,...extra},tranceChance:0});}
      while(bar.phase!==phase);
      const ctx=new OfflineAudioContext(2,48000,24000);
      const mix=ensemble(ctx,"loom");
      mix.channels.forEach((c,i)=>c.gain.value=i?0:1);
      mix.out.connect(ctx.destination);
      mix.play({...bar,fadeIn:0},0);
      return (await ctx.startRendering()).getChannelData(0);
    }
    const a=await render({}),b=await render({noise:1}),c=await render({chip:1});
    const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
    return {levels:[a,b,c].map(rms),differences:[[a,b],[a,c],[b,c]].map(([x,y])=>rms(x.map((v,i)=>v-y[i]))),
      peaks:[a,b,c].map(x=>x.reduce((s,v)=>Math.max(s,Math.abs(v)),0))};
  },phase);
  for(const difference of result.differences) expect(difference).toBeGreaterThan(.001);
  for(const level of result.levels) expect(level).toBeGreaterThan(.001);
  for(const peak of result.peaks) expect(peak).toBeLessThan(.95);
});

test("every starting style produces a distinct stereo render at 120 bpm",async({page})=>{
  test.setTimeout(90000);
  await page.goto("/demo/sewing_patterns/index.html");
  const readings=await page.evaluate(async()=>{
    const {score}=await import("./music.mjs");
    const {ensemble}=await import("./mix.mjs");
    const {palette}=await import("./styles.mjs");
    const samples=[];
    for(const style of Object.keys(palette)) {
      const next=score("weft");
      let bar;
      do {bar=next({blend:{style,tempo:120},tranceChance:0,silence:0});}
      while(bar.phase!=="Together");
      const ctx=new OfflineAudioContext(2,48000,24000);
      const mix=ensemble(ctx,"weft");
      mix.channels.at(-1).gain.value=0;
      mix.out.connect(ctx.destination);
      mix.play({...bar,fadeIn:0},0);
      const audio=await ctx.startRendering();
      samples.push([audio.getChannelData(0),audio.getChannelData(1)]);
    }
    const rms=(a,b)=>Math.sqrt(a.reduce((sum,x,c)=>{
      for(let i=0;i<x.length;i++) sum+=(x[i]-(b?b[c][i]:0))**2;
      return sum;
    },0)/(2*a[0].length));
    let closest=Infinity;
    for(const [i,a] of samples.entries())
      for(let j=0;j<i;j++) closest=Math.min(closest,rms(a,samples[j]));
    return {closest,quietest:Math.min(...samples.map(a=>rms(a))),
      peak:Math.max(...samples.flat().map(x=>x.reduce((p,v)=>Math.max(p,Math.abs(v)),0)))};
  });
  expect(readings.quietest).toBeGreaterThan(.001);
  expect(readings.closest).toBeGreaterThan(.001);
  expect(readings.peak).toBeLessThan(.95);
});

test("radio credits identify each data licence without opening third-party pages",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  await page.locator("#musicOptions > summary").click();
  await page.locator("#genreOptions > summary").click();
  await expect(page.locator("#genreOptions")).toContainText("noncommercial use only");
  const opening=page.waitForEvent("popup");
  await page.getByRole("link",{name:/Data credits and licences/}).click();
  const credits=await opening;
  await expect(credits.getByRole("main")).toContainText("CC BY-NC-SA 4.0");
  await expect(credits.getByRole("main")).toContainText("CC BY 4.0");
  for(const width of [375,1280]) {
    await credits.setViewportSize({width,height:900});
    expect(await credits.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    await credits.screenshot({fullPage:true,path:"../tmp/sewing-research/credits-"+width+".png"});
  }
  await credits.getByRole("link",{name:"Back to Sewing radio"}).click();
  await expect(credits.locator("#music")).toBeInViewport();
  await expect(credits.locator("#message")).not.toContainText("invalid settings");
  await expect(page.locator("#genreOptions")).toHaveAttribute("open","");
});

test("radio clock and four-bar jumps work during playback and pause",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const field=id=>page.locator("#"+id);
  await expect(field("musicTime")).toHaveText("00:00");
  await expect(field("musicForward")).toBeDisabled();
  await field("musicOptions").locator(":scope > summary").click();
  await field("musicSeed").fill("shuttle");
  await field("musicMood").selectOption("Wistful");
  await field("musicPlay").click();
  await expect(field("musicTime")).toHaveText("00:01");
  await field("musicPlay").click();
  await expect(field("musicPlay")).toHaveText("Resume");
  await field("musicForward").click();
  await expect(field("musicTime")).not.toHaveText(/00:0[01]/);
  await expect(field("musicBar")).toHaveText("Bar 5");
  const target=await field("musicTime").textContent();
  await page.waitForTimeout(1100);
  await expect(field("musicTime")).toHaveText(target);
  await field("musicBack").click();
  await expect(field("musicTime")).toHaveText("00:00");
  await expect(field("musicBar")).toHaveText("Bar 1");
  await expect(field("musicPlay")).toHaveText("Resume");
  await field("musicPlay").click();
  await field("musicForward").click();
  await expect(field("musicTime")).toHaveText(target);
  await expect(field("musicPlay")).toHaveText("Pause");
  await field("musicBack").click();
  await expect(field("musicTime")).toHaveText("00:00");
  await expect(field("musicTime")).toHaveText("00:01");
  await field("musicStop").click();
  await expect(field("musicTime")).toHaveText("00:00");
  await expect(field("musicBack")).toBeDisabled();
  await expect(field("musicError")).toBeEmpty();
});

test("patch returns have distinct timing and a fresh mid-piece start opens the gate",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const results=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {score}=await import("./music.mjs");
    const rate=24000;
    async function render(patch,low=0,mid=0,high=0) {
      const ctx=new OfflineAudioContext(2,rate*6,rate),mix=ensemble(ctx,"loom");
      mix.out.connect(ctx.destination);
      mix.channels.at(-1).gain.value=0;
      mix.tone({patch,amount:1,low,mid,high,focus:900});
      const bar=score("loom")({trims:{room:0,echo:0,drive:0,compression:0,cutoff:2}});
      mix.play({...bar,events:[],fadeIn:undefined},0);
      for(const frequency of [65,900,5200]) {
        const osc=ctx.createOscillator(),level=ctx.createGain();
        osc.frequency.value=frequency;
        level.gain.value=.008;
        osc.connect(level).connect(mix.channels[2]);
        osc.start(.04);
        osc.stop(.12);
      }
      const audio=await ctx.startRendering();
      const left=audio.getChannelData(0),right=audio.getChannelData(1);
      const power=(a,b)=>left.slice(a*rate,b*rate).reduce((sum,v,i)=>sum+v*v+right[Math.floor(a*rate)+i]**2,0);
      const bands=[65,900,5200].map(hz=>{
        let x=0,y=0;
        for(let i=.055*rate;i<.115*rate;i++) {
          const phase=i*2*Math.PI*hz/rate;
          x+=left[i]*Math.cos(phase);
          y+=left[i]*Math.sin(phase);
        }
        return Math.hypot(x,y);
      });
      return {bands,dry:power(.05,.12),slap:power(.14,.29),cross:power(.33,.64),drift:power(1.3,1.65),tail:power(5,6)};
    }
    return Promise.all([render("Off"),render("Tape slap"),render("Cross stitch"),render("Drift"),
      render("Off",-6,-6,-6),render("Off",6,6,6)]);
  });
  const [off,tape,cross,drift,cut,boost]=results;
  expect(off.dry).toBeGreaterThan(.001);
  for(const [key,patch] of [["slap",tape],["cross",cross],["drift",drift]]) {
    expect(patch[key]).toBeGreaterThan(off[key]+.0001);
    expect(patch.tail).toBeLessThan(patch[key]);
  }
  expect(drift.cross).toBeLessThan(cross.cross*.01);
  expect(cross.slap).toBeLessThan(tape.slap*.01);
  off.bands.forEach((v,i)=>{
    expect(cut.bands[i]).toBeLessThan(.8*v);
    expect(boost.bands[i]).toBeGreaterThan(1.2*v);
  });
});

test("live patch and EQ controls survive a jump, reset and fit small screens",async({page})=>{
  const errors=await withConsoleGuard(page,async()=>{
    await page.goto("/demo/sewing_patterns/index.html");
    const field=id=>page.locator("#"+id);
    await page.locator("#musicOptions > summary").click();
    await page.locator("#patchOptions > summary").click();
    await expect(field("patchAmount")).toBeDisabled();
    await field("musicPlay").click();
    for(const name of ["Tape slap","Cross stitch","Drift"]) {
      await field("echoPatch").selectOption(name);
      await expect(field("patchAmount")).toBeEnabled();
      await field("patchAmount").fill("75");
    }
    await field("eqLow").fill("-3.5");
    await field("eqFocus").fill("2100");
    await field("eqMid").fill("2");
    await field("eqHigh").fill("6");
    await field("musicForward").click();
    await expect(field("musicPlay")).toBeEnabled();
    await expect(field("musicPlay")).toHaveText("Pause");
    await expect(field("echoPatch")).toHaveValue("Drift");
    await expect(field("eqLow")).toHaveAttribute("aria-valuetext","-3.5 dB");
    for(const width of [1280,375]) {
      await page.setViewportSize({width,height:960});
      await field("music").evaluate(el=>el.scrollIntoView());
      await page.screenshot({path:"../tmp/sewing-research/patches-"+width+".png"});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await field("resetTone").click();
    await expect(field("patchAmount")).toBeDisabled();
    await expect(field("eqFocus")).toHaveValue("900");
    for(const id of ["eqLow","eqMid","eqHigh"]) await expect(field(id)).toHaveValue("0");
    await field("musicStop").click();
    await expect(field("musicError")).toBeEmpty();
  });
  expect(errors).toEqual([]);
});

test("maximum patch return and EQ boosts stay within the ensemble peak limit",async({page})=>{
  await page.goto("/demo/sewing_patterns/index.html");
  const peaks=await page.evaluate(async()=>{
    const {ensemble}=await import("./mix.mjs");
    const {score}=await import("./music.mjs");
    const {patches}=await import("./patches.mjs");
    const peaks=[];
    for(const patch of Object.keys(patches)) {
      const rate=24000,ctx=new OfflineAudioContext(2,rate*12,rate);
      const mix=ensemble(ctx,"steel"),next=score("steel","Wistful");
      mix.out.connect(ctx.destination);
      mix.tone({patch,amount:1,low:6,mid:6,high:6,focus:200});
      const trims={drive:2,resonance:2,compression:2,echo:2,room:2,cutoff:2};
      for(let t=0;t<12;) {
        const bar=next({experiment:1,trims,blend:{tempo:120,gaps:0,attack:1,ambience:1}});
        mix.play(bar,t);
        t+=bar.duration;
      }
      const audio=await ctx.startRendering();
      let peak=0;
      for(const side of [0,1]) for(const x of audio.getChannelData(side)) peak=Math.max(peak,Math.abs(x));
      peaks.push(peak);
    }
    return peaks;
  });
  for(const peak of peaks) {
    expect(peak).toBeGreaterThan(.01);
    expect(peak).toBeLessThan(.95);
  }
});
