// Normalized controls. See usr/reports/audio_mix/ensemble.rb.
export const follow=(x,y)=>(3*x+y)/4;
export const motionCost=(m,t,r,c)=>m*m+2*t*t+r+(1-c);
export const pressure=(e,t,d)=>0.5*e+0.3*t+0.2*(1-d);
export const notch=(d,s,v)=>6*d*s*v;
export const stringRatio=(b,n)=>(1+b*n*n)/(1+b);
export const dampingRate=(d,n)=>1+5*d+n*n*(0.012+0.15*d);
export const rolloff=(e,d)=>0.6+1.5*(1-e)+0.8*d;
export const wallTime=(s,d)=>0.009+0.039*s+0.008*d;
export const shiftBeat=(t,h,r)=>t+(h-t)*r;
export const warp=(t,b,a)=>t+a*t*(1-t/b);
export const climate=(x,y)=>0.5+0.3*x+0.2*y;
export const transfer=(x,y,k)=>(1-k)*x+k*y;
export const barBeats=(n,d)=>4*n/d;
export const attackAt=(i,b,n)=>i*b/n;
export const phraseBars=(x,m)=>x<m ? m : x;
export const pulseTicks=(k,p,q)=>100*k+p-q;
export const beatFloor=(s,r)=>13.5-s-5*r;
