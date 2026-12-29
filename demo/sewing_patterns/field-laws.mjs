// The solver reads these same scalar operations. See usr/reports/audio_mix/field.rb.
export const scatter=(a,b,c,d)=>0.43*(a+b+c+d);
export const blend=(x,y,w)=>x+w*(y-x);
export const breathe=(e,b,m)=>1+b*(0.2*m-0.58*e);
export const spread=(x,y,w)=>(x+y+w*(x-y))/2;
export const travelTime=(s,m)=>0.022+s*0.004*m;
export const modalStep=(x,y,r)=>r*x+(1-r)*y;
export const peakScale=s=>0.12/(s>0.12 ? s : 0.12);
