import { palette, ranked } from "./palette.mjs";
import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
import { musicClock } from "./chart-music.mjs";
import { seedNumber } from "./layout.mjs";

export const axes={
  tempo:"Tempo",syncopation:"Syncopation",swing:"Swing",breaks:"Breaks",half:"Half-time",
  color:"Chord color",pace:"Chord pace",runs:"Melodic runs",repeat:"Repetition",attack:"Attack",
  cross:"Cross-rhythm",interlock:"Interlock",shift:"Phase shift",gaps:"Gaps",sustain:"Sustain",ambience:"Ambience"
};

export const extensions={
  improvise:"Improvisation",micro:"Quarter tones",polytempo:"Polytempo",noise:"Noise",chip:"Chip wave"
};

// Draw every axis even when pinned so one edit leaves the other draws alone.
export function blendFor(seed,piece,pins) {
  const random=seededRandom(seedNumber("blend/"+piece+"/"+musicClock(seed)));
  let name=pins.style;
  if(pins.tour) {
    const list=ranked(pins.tour);
    name=list[(Math.max(0,list.indexOf(name))+piece)%list.length];
  }
  const style=palette[name];
  const blend=Object.fromEntries(Object.keys(axes).map(key=>{
    const x=random();
    // Slow the slope around 120, keeping both tails and the same random clock.
    const value=key==="tempo"?Math.round(60+120*x+12*Math.sin(2*Math.PI*x)):Math.round(100*x)/100;
    return [key,pins[key]??style?.pins[key]??value];
  }));
  if(style) blend.style=name;
  for(const key of Object.keys(extensions)) {
    const value=pins[key]??style?.pins[key];
    if(value) blend[key]=value;
  }
  return blend;
}

// Without a selected arrangement, describe the seeded blend with two hints.
export function genre({style,tempo,syncopation,swing,breaks,half,color,pace,runs,repeat,attack,
  cross,interlock,shift,gaps,sustain,ambience}) {
  if(style) return style;
  const fast=(tempo-60)/120,soft=1-attack,straight=1-swing,steady=1-breaks;
  const hints={
    Funk:syncopation+attack+repeat+(1-half)+steady,
    "Bossa nova":syncopation+color+pace+soft+straight,
    Jazz:swing+color+pace+(1-repeat)+soft,
    "Dub reggae":syncopation+half+repeat+(1-fast)+(1-pace),
    "Hard bop":swing+color+attack+pace+(1-half),
    Bebop:fast+swing+runs+pace+color,
    "Post-punk":repeat+attack+syncopation+(1-color)+straight,
    Dreamcore:soft+(1-fast)+(1-pace)+color+steady,
    Punk:fast+attack+(1-color)+straight+(1-half),
    Rock:attack+(1-syncopation)+(1-color)+steady+(1-half),
    Folk:soft+(1-color)+steady+runs+(1-syncopation),
    Techno:repeat+straight+(1-syncopation)+steady+(1-pace),
    Dubstep:half+attack+repeat+breaks+(1-pace),
    Jungle:fast+breaks+syncopation+(1-half)+straight,
    Footwork:fast+cross+breaks+straight+half,
    Gqom:gaps+repeat+attack+syncopation+(1-color),
    "Gong kebyar":interlock+fast+attack+runs+(1-sustain),
    "Shona mbira":interlock+syncopation+repeat+cross+shift,
    Highlife:interlock+color+syncopation+runs+steady,
    Minimalism:shift+repeat+steady+(1-pace)+(1-syncopation),
    "Dub techno":ambience+repeat+straight+(1-pace)+(1-sustain),
    "Drone ambient":sustain+ambience+soft+(1-pace)+gaps,
    Shoegaze:sustain+ambience+attack+color+(1-breaks),
    Breakcore:breaks+attack+fast+(1-repeat)+(1-sustain)
  };
  // A 40 bpm gap costs one full trait. A strong match can still cross tempos.
  for(const name in hints) hints[name]-=Math.abs(tempo-palette[name].pins.tempo)/40;
  return Object.keys(hints).sort((a,b)=>hints[b]-hints[a]).slice(0,2).join(" × ");
}

export function arrange(form,{repeat,runs}) {
  const together=form.find(s=>s.phase==="Together");
  const solo=form.find(s=>s.phase==="Solo");
  solo.count+=Math.round(4*runs);
  together.count+=Math.round(2*repeat);
  // Return to the ensemble from the opposite end of the piece.
  if(repeat>.6) form.splice(form.indexOf(together)<2?form.length:0,0,{...together});
}

export function pattern(seed,piece,index,{repeat}) {
  // Reuse rhythmic decisions, not recorded pitches. A returning figure
  // follows the current chord even when the harmony moves every bar.
  const cycle=repeat===0?Infinity:2**Math.round(3*(1-repeat));
  const slot=index%cycle;
  return voice=>seededRandom(seedNumber([piece,slot,voice,seed].join("/")));
}
