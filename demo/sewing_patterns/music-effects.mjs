// A trim scales a generated value above its minimum. Feedback stays independent.
const bounds={fm:[0,2],echo:[0,.75],room:[0,.84],drive:[0,.85],compression:[1,10],
  cutoff:[600,9600],resonance:[0,10]};

export function effects(random,brightness,character,tap,skin,surge,{experiment=.5,trims={}},blend) {
  // Keep effect choices on the same random clock even when a knob is pinned.
  const heat=experiment*(surge?1:.13+.48*character+.32*random());
  const fx={
    delay:tap,feedback:surge?.54+.23*experiment:.21+random()*.21+.21*heat,
    cutoff:Math.min(9400,brightness*(.52+.46*character+.35*random()+heat*.68)),
    bass:1+random()*2.5,room:.13+.15*random()+.47*heat,
    drive:.02+heat*.66,width:surge?.95:.33+random()*.4,
    fm:2*heat**2,ratio:1+character*1.98,resonance:.25+heat*8.6,
    compression:1.6+1.6*random()+5*heat,skin,
    echo:.16+random()*.16+heat*.31,repeat:1050+character*2600+heat*1300
  };
  if(blend) {
    const depth=.35+1.3*blend.ambience;
    fx.room*=depth;
    fx.echo*=depth;
  }
  for(const [k,[min,max]] of Object.entries(bounds))
    fx[k]=Math.min(max,min+(fx[k]-min)*(trims[k]??1));
  return fx;
}
