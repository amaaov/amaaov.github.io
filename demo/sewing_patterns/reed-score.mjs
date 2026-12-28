import { colours } from "./reed-colour.mjs";

// Reserve changes of instrument for the end of an exposed phrase. Read
// existing accents and room settings without advancing the score's clocks.
export function reedPlayer() {
  let rest=false;
  return (bar,options)=>{
    const {events,phase,roles,mood,fx,blend}=bar;
    const {experiment=.5,reedDepth=1,partial,wind=0}=options;
    const last=events.findLast(e=>e.voice===4);
    const wait=rest;
    rest=false;
    if(!last) return bar;
    if(colours.includes(last.technique) || partial)
      fx.reed={depth:reedDepth,partial};
    if(wait || !experiment || !reedDepth || options.entries?.[4] || options.techniques?.[4]
      || roles[4]!=="Solo" || !["Free play","Solo","Improvisation","Drift"].includes(phase)
      || events.some(e=>e.voice===4 && !["Legato","Breathy","Tongued"].includes(e.technique))) return bar;

    const {attack=last.touch,breaks=0,swing=0,repeat=0,sustain=0,ambience=fx.space}=blend??{};
    const space=(ambience+fx.space)/2;
    // A fast run often ends on a pickup too short for a sustained colour.
    // Let the preceding held note carry it. Keep impacts off drum attacks.
    const occupied=e=>events.some(d=>d.voice===3 && Math.abs(e.beat-d.beat)*60/bar.bpm<.11);
    const brief=e=>e.length*60/bar.bpm<(blend ? .29 : .43);
    const strike=phase!=="Drift" && attack>.64 && sustain<.64;
    const target=events.findLast(e=>e.voice===4 && brief(e)===strike && (!strike || !occupied(e)))??last;
    const {touch,beat}=target;
    const crowded=events.filter(e=>e.voice!==4 && e.beat<=beat+.12 && e.beat+e.length>beat).length;
    const short=brief(target);
    if(touch<.64-.42*experiment || (short && occupied(target))) return bar;

    let name;
    if(short && strike) name=breaks>.55 || space>.67?"Noise":"Reed slap";
    else if(short || repeat>.7 && attack>.55 && !occupied(target)) name="Vargan";
    else if(sustain>.64) name="Accordion";
    else if(swing>.55 || attack>.72 && (mood!=="Sad" || space<.35)) name="Saxophone";
    else if(space>.58 && wind<.72 && mood!=="Joyful") name="Wind";
    else name=mood==="Joyful" && space<.55?"Accordion":"Flute";

    // Keep a trace of the written tone in a busy or reverberant passage.
    const room=1-.18*space-.07*Math.min(4,crowded)-.12*wind;
    const depth=reedDepth*(.36+.64*experiment)*room;
    fx.reed={at:beat,name,depth,partial};
    rest=true;
    return bar;
  };
}
