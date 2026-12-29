// The reed clock uses integer hundredths of a pulse, then converts to beats.
export const clockBeat=(t,r)=>t/r;
export const inflect=(p,s,m)=>p+s*m/2;
export const gesture=(t,u,a)=>t+0.2*u*a;
export const texture=(p,c,n,x,y)=>(1-x)*((1-y)*p+y*c)+x*n;
