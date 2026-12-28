import { chartSeed } from "./chart-music.mjs";
import { mixerControls } from "./music-controls.mjs";
import { score, moods } from "./music.mjs";
import { ensemble } from "./mix.mjs";

const $=id=>document.getElementById(id);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

export function musicPlayer() {
  const button=$("musicPlay"),stop=$("musicStop"),volume=$("musicVolume");
  const mood=$("musicMood"),key=$("musicSeed"),status=$("nowPlaying");
  let ctx,mix,timer,compose,next,queue,paused=false;
  const link=$("linkMusic");
  for(const name of moods) mood.add(new Option(name,name));
  let design,grid,manual,linked;
  const panel=mixerControls();
  const {channels}=panel;
  const faders=[...channels.map(c=>c.slider),$("nature")];
  faders.forEach((slider,i)=>{
    slider.oninput=()=>{
      if(slider.id==="nature") $("natureValue").textContent=slider.value+"%";
      if(mix) ramp(mix.channels[i],slider.valueAsNumber/100);
    };
  });
  for(const [name,slider] of panel.nature) {
    slider.oninput=()=>{ if(mix) ramp(mix.layers[name],slider.valueAsNumber/100); };
  }
  key.oninput=()=>{ manual=key.value; };
  $("useSeed").onclick=()=>{ manual=undefined; syncSeed(); };
  $("newMusic").onclick=()=>{
    manual=String(crypto.getRandomValues(new Uint32Array(1))[0]);
    syncSeed();
  };
  link.onchange=syncSeed;
  function syncSeed() {
    link.disabled=!!ctx || !grid;
    key.readOnly=link.checked;
    $("newMusic").disabled=$("useSeed").disabled=!!ctx || link.checked;
    if(link.checked && grid) linked??=chartSeed(design.stitch,grid);
    if(!ctx) key.value=link.checked?linked:manual??design?.seed??"";
    const hint=$("musicHint");
    if(link.checked && ctx && key.value!==linked)
      hint.textContent="Chart changed. Stop and play again to hear the new stitches.";
    else if(ctx) hint.textContent="Volume responds immediately. Other changes apply to upcoming bars. Stop to change seed or mood.";
    else if(link.checked) hint.textContent="The finished chart sets the seed. In Theme, four bands from left to right shape the melody. Lighter bands select higher scale degrees.";
    else hint.textContent="Music follows the pattern seed until you enter your own. Link music to stitches to hear the finished chart.";
  }
  const master=()=>volume.valueAsNumber/100;
  const ramp=(node,level)=>node.gain.setTargetAtTime(level,ctx.currentTime,.018);
  volume.oninput=()=>{ if(mix && !paused) ramp(mix.out,master()); };

  function update() {
    button.textContent=!ctx?"Play":paused?"Resume":"Pause";
    button.setAttribute("aria-label",button.textContent+" music");
    stop.disabled=!ctx;
    key.disabled=mood.disabled=!!ctx;
    syncSeed();
    if(!ctx) {
      status.textContent="Ambient dub · Generative music";
      for(const {role} of channels) role.textContent="";
      $("effects").textContent="";
    }
  }

  function display(bar) {
    const {mood,phase,bpm,fx,tonic,scale,progression,rhythm}=bar;
    const key=["C","C♯","D","D♯","E","F","F♯","G"][tonic-36];
    status.textContent=mood+" · "+phase+" · "+bpm+" bpm";
    panel.display(bar);
    $("effects").textContent=key+" "+scale+" · "+progression+" · "+rhythm+
      " · Space "+Math.round(fx.space*100)+"% · Delay "+Math.round(fx.delay*1000)+" ms · Reverb "+Math.round(fx.room*100)+
      "% · Drive "+Math.round(fx.drive*100)+"% · FM "+fx.fm.toFixed(2)+
      " · Filter "+Math.round(fx.cutoff)+" Hz · Resonance "+fx.resonance.toFixed(1)+
      " dB · Compression "+fx.compression.toFixed(1)+"∶1";
  }

  // AudioContext time freezes on pause. Queue complete bars ahead of the UI
  // so chart redraws and timer jitter don't move individual note attacks.
  function schedule() {
    const now=ctx.currentTime;
    if(next<now) next=now+.06;
    while(next<now+2.5) {
      const bar=compose(panel.settings());
      mix.play(bar,next);
      queue.push({bar,at:next});
      next+=bar.duration;
    }
    while(queue.length && queue[0].at<=now+.075) display(queue.shift().bar);
  }
  function tick() {
    try { schedule(); }
    catch { reset(); $("musicError").textContent="Playback stopped. Press Play to start again."; }
  }
  function reset() {
    clearInterval(timer);
    ctx?.close().catch(()=>{});
    ctx=mix=null;
    paused=false;
    update();
  }
  async function transport(action) {
    button.disabled=stop.disabled=true;
    $("musicError").textContent="";
    try {
      if(!ctx) {
        if(!key.value.trim()) {key.focus(); throw Error("seed");}
        ctx=new AudioContext();
        await ctx.resume();
        mix=ensemble(ctx,key.value);
        mix.out.gain.value=master();
        faders.forEach((slider,i)=>mix.channels[i].gain.value=slider.valueAsNumber/100);
        for(const [name,slider] of panel.nature) mix.layers[name].gain.value=slider.valueAsNumber/100;
        mix.out.connect(ctx.destination);
        compose=score(key.value,mood.value);
        queue=[];
        next=ctx.currentTime+($("nature").valueAsNumber?1.2:.06);
        schedule();
        timer=setInterval(tick,180);
      } else if(action==="stop" || !paused) {
        clearInterval(timer);
        if(!paused) {ramp(mix.out,0);await wait(88);}
        if(action==="stop") reset();
        else {await ctx.suspend();paused=true;}
      } else {
        await ctx.resume();
        paused=false;
        ramp(mix.out,master());
        schedule();
        timer=setInterval(tick,180);
      }
    } catch {
      reset();
      $("musicError").textContent=key.value.trim()?"Audio unavailable. Check your browser’s sound settings and try again.":"Enter a music seed.";
    } finally {
      button.disabled=false;
      update();
    }
  }
  button.onclick=()=>transport("toggle");
  stop.onclick=()=>transport("stop");
  update();
  return (rendered,chart)=>{
    design=rendered;
    grid=chart;
    linked=undefined;
    syncSeed();
  };
}
