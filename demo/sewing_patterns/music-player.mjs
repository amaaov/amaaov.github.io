import { roomControls } from "./room-controls.mjs";
import { radioSession } from "./radio-session.mjs";
import { timeline, clock } from "./timeline.mjs";
import { read } from "./faders.mjs";
import { chartSeed, musicClock } from "./chart-music.mjs";
import { genreControls, mixerControls, patchControls } from "./music-controls.mjs";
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
  const time=$("musicTime"),back=$("musicBack"),forward=$("musicForward");
  let ctx,mix,timer,line,position,next,queue,session,paused=false;
  const interrupted=()=>!!ctx && !paused && ctx.state!=="running";
  const room=roomControls();
  const tone=patchControls(settings=>mix?.tone(settings));
  const link=$("linkMusic");
  for(const name of moods) mood.add(new Option(name,name));
  let design,grid,manual,linked;
  const cue=$("tranceCue"),progress=$("tranceStatus");
  let request,current,began,frame,lastUpdate,heading;
  const meters=$("effects");
  function showCue() {
    const returning=current?.phase==="Reunion";
    const queued=request || (!current?.trance && queue?.some(x=>x.bar.trance));
    cue.disabled=button.disabled || paused || interrupted() || !!queued || returning || !!line?.replaying;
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
    const silent=paused || interrupted();
    session?.update(silent);
    button.textContent=!ctx?"Play":silent?"Resume":"Pause";
    button.setAttribute("aria-label",button.textContent+" music");
    room.update(!!ctx,silent);
    stop.disabled=!ctx;
    forward.disabled=!ctx || interrupted();
    back.disabled=!position || interrupted() || position.index===line.first;
    preview.disabled=!!ctx || !!audition;
    key.disabled=mood.disabled=!!ctx;
    genres.lock(!!ctx);
    syncSeed();
    showCue();
    if(!ctx) {
      for(const {role,level} of channels) role.textContent=level.textContent="";
      time.textContent=clock(0);
      $("musicBar").textContent="";
      meters.replaceChildren();
      $("ensembleState").textContent="";
    }
  }

  function display(entry) {
    const seek=position && entry.index!==position.index+1;
    position=entry;
    $("musicBar").textContent="Bar "+(entry.index+1);
    const {bar,at}=entry;
    back.disabled=button.disabled || interrupted() || entry.index===line.first;
    current=bar;
    began=at;
    lastUpdate=-Infinity;
    showCue();
    const {mood,phase,bpm,tonic,scale,progression,rhythm}=bar;
    const key=["C","C♯","D","D♯","E","F","F♯","G"][tonic-36];
    status.textContent=[mood,phase,bpm+" bpm",bar.genre].filter(Boolean).join(" · ");
    genres.display(bar,seek);
    panel.display(bar);
    heading=key+" "+scale+" · "+progression+" · "+rhythm;
  }

  function monitor() {
    const now=ctx.currentTime;
    while(queue.length && queue[0].at<=now) display(queue.shift());
    if(!current || now-lastUpdate<1/30) return;
    lastUpdate=now;
    const stamp=clock(position.seconds+Math.min(current.duration,Math.max(0,now-began)));
    if(time.textContent!==stamp) time.textContent=stamp;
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
    // Cover short timer stalls while hidden. Keep edits responsive in the foreground.
    const ahead=document.hidden?12:2.5;
    while(next<now+ahead) {
      const entry=line.take();
      mix.play(entry.bar,next);
      queue.push({...entry,at:next});
      next+=entry.bar.duration;
    }
    monitor();
  }
  function tick() {
    if(!ctx || paused || interrupted() || button.disabled) return;
    try { schedule(); }
    catch { reset(); $("musicError").textContent="Playback stopped. Press Play to start again."; }
  }
  function syncPlayback() {
    if(!ctx || button.disabled) return;
    if(ctx.state==="closed") {
      reset();
      $("musicError").textContent="Playback stopped. Press Play to start again.";
      return;
    }
    if(!interrupted()) $("musicError").textContent="";
    update();
    tick();
  }
  document.addEventListener("visibilitychange",syncPlayback);
  function run() {
    schedule();
    timer=setInterval(tick,180);
    animate();
  }
  function reset() {
    clearInterval(timer);
    cancelAnimationFrame(frame);
    session?.close();
    session=null;
    if(ctx) ctx.onstatechange=null;
    ctx?.close().catch(()=>{});
    ctx=mix=queue=line=position=null;
    current=request=undefined;
    paused=false;
    update();
  }
  function levels() {
    room.attach(mix.field);
    mix.tone(tone());
    faders.forEach((slider,i)=>mix.channels[i].gain.value=slider.valueAsNumber/100);
  }
  async function resume() {
    await ctx.resume();
    paused=false;
    ramp(mix.out,master());
    run();
  }
  async function transport(action) {
    if(button.disabled) return;
    if(action==="toggle" && interrupted()) {
      // The OS may keep resume pending. Leave Stop available during the interruption.
      const audio=ctx;
      audio.resume().catch(()=>{
        if(ctx===audio) $("musicError").textContent="Audio interrupted. Press Resume to try again.";
      });
      return;
    }
    const index=position?.index??0;
    button.disabled=stop.disabled=cue.disabled=forward.disabled=back.disabled=true;
    $("musicError").textContent="";
    room.busy();
    try {
      if(!ctx) {
        stopPreview();
        preview.disabled=true;
        if(!key.value.trim()) {key.focus(); throw Error("seed");}
        genres.lock(true);
        session=radioSession({
          play:()=>{ if(paused || interrupted()) return transport("toggle"); },
          pause:()=>{ if(ctx && !paused && !interrupted()) return transport("toggle"); },
          stop:()=>{ if(ctx) return transport("stop"); }
        });
        ctx=new AudioContext();
        await ctx.resume();
        ctx.onstatechange=syncPlayback;
        mix=ensemble(ctx,key.value,await room.load(ctx));
        mix.out.gain.value=master();
        levels();
        for(const [name,slider] of panel.nature) mix.layers[name].gain.value=slider.valueAsNumber/100;
        mix.out.connect(ctx.destination);
        const compose=score(key.value,mood.value);
        line=timeline(()=>{
          const bar=compose({...panel.settings(),blend:genres.settings(),cue:request});
          request=undefined;
          return bar;
        });
        queue=[];
        next=ctx.currentTime+($("nature").valueAsNumber?1.2:.06);
        run();
      } else if(action==="toggle" && paused) {
        await resume();
      } else {
        clearInterval(timer);
        if(!paused && !interrupted()) {
          ramp(mix.out,0);
          if(!document.hidden) await wait(88);
        }
        cancelAnimationFrame(frame);
        if(action==="stop") return reset();
        if(!paused) await ctx.suspend();
        if(action==="toggle") {
          monitor();
          paused=true;
          return;
        }
        // Discard scheduled notes and tails together. The nature bus keeps
        // its own clock and doesn't replay the introduction after a jump.
        line.jump(index,action);
        mix.restart();
        levels();
        queue=[];
        next=ctx.currentTime;
        schedule();
        if(!paused) await resume();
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
  back.onclick=()=>transport(-4);
  forward.onclick=()=>transport(4);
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
