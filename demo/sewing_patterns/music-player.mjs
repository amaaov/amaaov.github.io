import { read } from "./faders.mjs";
import { chartSeed, musicClock } from "./chart-music.mjs";
import { genreControls, mixerControls } from "./music-controls.mjs";
import { score, moods } from "./music.mjs";
import { ensemble } from "./mix.mjs";
import { reedShape } from "./reed-score.mjs";
import { reedSource } from "./instruments.mjs";
import { seedNumber } from "./layout.mjs";

const $=id=>document.getElementById(id);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

export function musicPlayer() {
  const button=$("musicPlay"),stop=$("musicStop"),volume=$("musicVolume");
  const mood=$("musicMood"),key=$("musicSeed"),status=$("nowPlaying");
  let ctx,mix,timer,compose,next,queue,paused=false;
  const link=$("linkMusic");
  for(const name of moods) mood.add(new Option(name,name));
  let design,grid,manual,linked;
  const cue=$("tranceCue"),progress=$("tranceStatus");
  let request,current,began,frame,lastUpdate,heading;
  const meters=$("effects");
  function showCue() {
    const returning=current?.phase==="Reunion";
    const queued=request || (!current?.trance && queue?.some(x=>x.bar.trance));
    cue.disabled=button.disabled || paused || !!queued || returning;
    cue.textContent=queued?"Queued…":!ctx?"Play trance":returning?"Rejoining…":
      current?.trance?"Return together":"Enter trance";
    const trip=current?.trance;
    const group=trip?.group==="All"?"Ensemble":"Small group";
    progress.textContent=!trip?"":group+" · "+trip.style+" · "+(current.phase==="Trance"?
      Math.ceil(trip.remaining)+" s left":current.phase);
  }
  const panel=mixerControls(),genres=genreControls(key,status);
  const {channels}=panel;
  const preview=$("reedPreview"),reading=$("reedStatus");
  let audition;
  function stopPreview() {
    audition?.close().catch(()=>{});
    audition=null;
    preview.disabled=!!ctx;
    reading.textContent="";
  }
  preview.onclick=async()=>{
    preview.disabled=true;
    let audio;
    const {techniques,reedDepth,reed,wind}=panel.settings();
    const technique=techniques[4]||"Legato";
    reading.textContent=technique;
    try {
      audio=audition=new AudioContext();
      await audio.resume();
      if(audio!==audition) return;
      const tone=reedSource(audio,220,1,{technique,touch:.65,level:1},seedNumber(musicClock(key.value)),
        {fm:0,reed:{...reedShape({touch:.65,seconds:1},{},genres.settings(),wind,reed),depth:reedDepth}});
      const gain=audio.createGain();
      gain.gain.value=master()*channels[4].slider.valueAsNumber/100;
      tone.connect(gain).connect(audio.destination);
      tone.onended=()=>{ if(audio===audition) stopPreview(); };
      tone.start();
    } catch {
      if(audio && audio!==audition) return;
      stopPreview();
      reading.textContent="Audio unavailable. Check your sound settings and try again.";
    }
  };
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
  key.oninput=()=>{ manual=key.value; genres.preview(); };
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
    genres.preview();
    const hint=$("musicHint");
    if(link.checked && ctx && key.value!==linked)
      hint.textContent="Chart changed. Stop and play again to hear the new stitches.";
    else if(ctx) hint.textContent="Volume responds immediately. Stop to change seed or mood.";
    else if(link.checked) hint.textContent="The finished chart sets the seed. In Theme, four bands from left to right shape the melody. Lightness shapes pitch. Edges and repeated stitches shape attack and duration.";
    else hint.textContent="Music follows the pattern seed until you enter your own. Link music to stitches to hear the finished chart.";
  }
  const master=()=>volume.valueAsNumber/100;
  const ramp=(node,level)=>node.gain.setTargetAtTime(level,ctx.currentTime,.018);
  volume.oninput=()=>{ if(mix && !paused) ramp(mix.out,master()); };

  function update() {
    button.textContent=!ctx?"Play":paused?"Resume":"Pause";
    button.setAttribute("aria-label",button.textContent+" music");
    stop.disabled=!ctx;
    preview.disabled=!!ctx || !!audition;
    key.disabled=mood.disabled=!!ctx;
    genres.lock(!!ctx);
    syncSeed();
    showCue();
    if(!ctx) {
      for(const {role,level} of channels) role.textContent=level.textContent="";
      meters.replaceChildren();
      $("ensembleState").textContent="";
    }
  }

  function display({bar,at}) {
    current=bar;
    began=at;
    lastUpdate=-Infinity;
    showCue();
    const {mood,phase,bpm,tonic,scale,progression,rhythm}=bar;
    const key=["C","C♯","D","D♯","E","F","F♯","G"][tonic-36];
    status.textContent=[mood,phase,bpm+" bpm",bar.genre].filter(Boolean).join(" · ");
    genres.display(bar);
    panel.display(bar);
    heading=key+" "+scale+" · "+progression+" · "+rhythm;
  }

  function monitor() {
    const now=ctx.currentTime;
    while(queue.length && queue[0].at<=now) display(queue.shift());
    if(!current || now-lastUpdate<1/30) return;
    lastUpdate=now;
    const fx={};
    for(const [name,line] of Object.entries(current.fx.moves)) fx[name]=read(line,now-began);
    panel.monitor(fx);
    const values=[heading,"Space "+Math.round(fx.space*100)+"%","Delay "+Math.round(fx.delay*1000)+" ms",
      "Feedback "+Math.round(fx.feedback*100)+"%","Delay return "+Math.round(fx.echo*100)+"%",
      "Reverb "+Math.round(fx.room*100)+"%",
      "Drive "+Math.round(fx.drive*100)+"%","FM "+fx.fm.toFixed(2),"Filter "+Math.round(fx.cutoff)+" Hz",
      "Resonance "+fx.resonance.toFixed(1)+" dB","Compression "+fx.compression.toFixed(1)+"∶1"];
    values.forEach((value,i)=>{
      const meter=meters.children[i]??meters.appendChild(document.createElement("span"));
      if(meter.textContent!==value) meter.textContent=value;
    });
  }
  function animate() {
    monitor();
    frame=requestAnimationFrame(animate);
  }

  // AudioContext time freezes on pause. Queue complete bars ahead of the UI
  // so chart redraws and timer jitter don't move individual note attacks.
  function schedule() {
    const now=ctx.currentTime;
    if(next<now) next=now+.06;
    while(next<now+2.5) {
      const bar=compose({...panel.settings(),blend:genres.settings(),cue:request});
      request=undefined;
      mix.play(bar,next);
      queue.push({bar,at:next});
      next+=bar.duration;
    }
    monitor();
  }
  function tick() {
    try { schedule(); }
    catch { reset(); $("musicError").textContent="Playback stopped. Press Play to start again."; }
  }
  function run() {
    schedule();
    timer=setInterval(tick,180);
    animate();
  }
  function reset() {
    clearInterval(timer);
    cancelAnimationFrame(frame);
    ctx?.close().catch(()=>{});
    ctx=mix=queue=null;
    current=request=undefined;
    paused=false;
    update();
  }
  async function transport(action) {
    button.disabled=stop.disabled=cue.disabled=true;
    $("musicError").textContent="";
    try {
      if(!ctx) {
        stopPreview();
        preview.disabled=true;
        if(!key.value.trim()) {key.focus(); throw Error("seed");}
        genres.lock(true);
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
        run();
      } else if(action==="stop" || !paused) {
        clearInterval(timer);
        if(!paused) {ramp(mix.out,0);await wait(88);}
        cancelAnimationFrame(frame);
        if(action==="stop") reset();
        else {await ctx.suspend();paused=true;}
      } else {
        await ctx.resume();
        paused=false;
        ramp(mix.out,master());
        run();
      }
    } catch {
      reset();
      $("musicError").textContent=key.value.trim()?"Audio unavailable. Check your browser’s sound settings and try again.":"Enter a music seed.";
    } finally {
      button.disabled=false;
      update();
    }
  }
  cue.onclick=()=>{
    request=current?.trance?"return":"enter";
    showCue();
    if(!ctx) transport("toggle");
  };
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
