// Semitones above the tonic. These are pitch palettes, including approximate
// tunings, not rules for performing a maqam, raga or regional repertoire.
export const scales={
  Major:[0,2,4,5,7,9,11],Dorian:[0,2,3,5,7,9,10],Minor:[0,2,3,5,7,8,10],
  "Gong pentatonic":[0,2,4,7,9],Hirajoshi:[0,2,3,7,8],Insen:[0,1,5,7,10],
  Bhairav:[0,1,4,5,7,8,11],Todi:[0,1,3,6,7,8,11],Hijaz:[0,1,4,5,7,8,10],
  Rast:[0,2,3.5,5,7,9,10.5],Bayati:[0,1.5,3,5,7,8,10],
  "5 equal":[0,2.4,4.8,7.2,9.6],"7 equal":Array.from({length:7},(_,i)=>12*i/7),
  "Just major":[1,9/8,5/4,4/3,3/2,5/3,15/8].map(x=>12*Math.log2(x))
};
export const progressions=["Cadence","Drone","Fifths","Fourths","Coltrane","PLR","Quarter tones","Stepwise"];

// The three neo-Riemannian moves each retain two notes of the triad.
// Keep those notes on the same pad voices. Move the remaining voice by
// one or two semitones, then double the new root below the triad.
function transform(turns,index) {
  let root=0,minor=false;
  const voices=[0,4,7];
  for(let i=0;i<index;i++) {
    const move=turns[i%turns.length];
    const from={P:minor?3:4,L:minor?7:0,R:minor?0:7}[move];
    const j=voices.findIndex(n=>(n-root-from)%12===0);
    voices[j]+=(minor?-1:1)*({P:-1,L:-1,R:2})[move];
    root+=(minor?-1:1)*({P:0,L:4,R:-3})[move];
    minor=!minor;
  }
  return {root:(root%12+12)%12,third:minor?3:4,voices};
}

export function harmony({scale,progression,key,changes,turns},index) {
  const tones=scales[scale],size=tones.length;
  const degree=i=>12*Math.floor(i/size)+tones[i%size];
  let step=0,shift=0,third,voices;
  switch(progression) {
    case "Cadence": step=changes[index%changes.length]%size; break;
    case "Stepwise": step=index%size; break;
    case "Fifths": shift=7*index%12; break;
    case "Fourths": shift=5*index%12; break;
    // Visit major-third poles on one whole-tone ring, then cross by a fourth.
    case "Coltrane": shift=(4*(index%3)+5*Math.floor(index/3))%12; break;
    case "Quarter tones": shift=index*.5%12; break;
    case "PLR": ({root:shift,third,voices}=transform(turns,index)); break;
  }
  const pitch=i=>key+shift+degree(step+i);
  const root=pitch(0);
  let chord,pad;
  if(third) {
    chord=[root,root+third,root+7,root+12];
    pad=[...voices.map(n=>key+12+n),root];
  } else if(progression==="Drone") {
    chord=[key,pitch(Math.round(size*.58)),key+12,pitch(1)+12];
    pad=chord;
  } else {
    chord=(size===5?[0,1,3,4]:[0,2,4,6]).map(pitch);
    pad=chord.map(n=>n+12);
  }
  return {pitch,chord,pad,size,drone:progression==="Drone"};
}
