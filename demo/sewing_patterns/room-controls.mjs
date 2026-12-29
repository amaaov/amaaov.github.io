import { controls, loadField } from "./stereo.mjs";
import { slider } from "./music-controls.mjs";

const $=id=>document.getElementById(id);

export function roomControls() {
  const enabled=$("fieldEnabled"),hold=$("fieldHold"),status=$("fieldStatus");
  const knobs=Object.entries(controls).map(([key,[label,value]])=>{
    const id="field"+key[0].toUpperCase()+key.slice(1);
    return [key,slider("fieldLevels",id,label,value)];
  });
  let active,paused,busy=false,failed=false,holding=false;
  function refresh() {
    const off=failed || !enabled.checked || !$("fieldDepth").valueAsNumber;
    hold.disabled=busy || !active || off || (paused && !holding);
    hold.textContent=holding?"Release spectrum":"Hold spectrum";
    status.textContent=failed?"Deep stereo unavailable. The regular mix is playing.":
      holding?"Spectrum held":off?"Room off":"";
    for(const [,input] of knobs) input.disabled=failed || !enabled.checked;
  }
  function apply() {
    const settings=Object.fromEntries(knobs.map(([key,input])=>[key,input.valueAsNumber/100]));
    if(!enabled.checked) settings.depth=0;
    if(!settings.depth) {
      active?.release();
      holding=false;
    }
    active?.adjust(settings);
    refresh();
  }
  $("fieldOptions").oninput=apply;
  $("fieldReset").onclick=()=>{
    enabled.checked=true;
    for(const [key,input] of knobs) {
      input.value=controls[key][1];
      input.oninput();
    }
    active?.release();
    holding=false;
    apply();
  };
  hold.onclick=()=>{
    if(holding) {
      active.release();
      holding=false;
    } else {
      holding=active.hold();
      if(!holding) {
        status.textContent="Wait for a louder note and try again.";
        return;
      }
    }
    refresh();
  };
  function unavailable() {
    failed=true;
    holding=false;
    refresh();
  }
  return {
    busy() { busy=true; hold.disabled=true; },
    async load(ctx) {
      failed=false;
      try {
        await loadField(ctx);
        return unavailable;
      } catch {
        unavailable();
      }
    },
    attach(field) {
      active=field;
      holding=false;
      apply();
    },
    update(playing,suspended) {
      paused=suspended;
      busy=false;
      if(!playing) {
        active=undefined;
        holding=false;
        failed=false;
      }
      refresh();
    }
  };
}
