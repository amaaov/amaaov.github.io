// Sweep elliptical sections along a garment piece. Section measures are in cm:
// height from the shoulder, half width, half depth, lateral and forward offsets,
// bend toward the viewer, then outward tilt. The texture seam is at the back.
const tau=2*Math.PI;
function section(row) {
  const [y,w,d,x=0,z=0,bend=0,tilt=0]=row;
  return [y,w,d,x,z,bend*Math.PI/180,tilt*Math.PI/180];
}
export function piece(profile,material="fabric",options={}) {
  const {slices=56,fold=.022,print=false}=options;
  const rows=profile.map(section),rings=[{row:rows[0],distance:0}];
  let length=0;
  for(let i=1;i<rows.length;i++) {
    const a=rows[i-1],b=rows[i];
    const distance=Math.hypot(...b.slice(0,5).map((v,j)=>v-a[j]));
    const count=Math.max(1,Math.ceil(distance/2.5));
    for(let k=1;k<=count;k++) rings.push({
      row:b.map((v,j)=>a[j]+(v-a[j])*k/count),distance:length+distance*k/count
    });
    length+=distance;
  }
  const girth=tau*Math.max(...rows.map(([,w,d])=>Math.sqrt((w*w+d*d)/2)));
  const vertices=[];
  for(const {row:[y,w,d,x,z,b,t],distance} of rings) {
    for(let i=0;i<=slices;i++) {
      const u=i/slices-.5,a=u*tau;
      const ripple=1+fold*(Math.sin(7*a+.08*y)+.55*Math.cos(11*a-.11*y)+.4*Math.sin(4*a+.36*y));
      const side=Math.sin(a)*w*ripple,front=Math.cos(a)*d*ripple;
      vertices.push({
        x:x+side*Math.cos(t),y:y-side*Math.sin(t)-front*Math.sin(b),
        z:z+front*Math.cos(b),u,v:distance-length/2
      });
    }
  }
  // Share the normals at both copies of the back seam, retaining distinct UVs.
  const stride=slices+1;
  for(let j=0;j<rings.length;j++) for(let i=0;i<=slices;i++) {
    const k=j*stride+i,p=vertices[k];
    const left=vertices[i?k-1:k+slices-1],right=vertices[i<slices?k+1:k-slices+1];
    const up=vertices[j?k-stride:k],down=vertices[j<rings.length-1?k+stride:k];
    const a=right.x-left.x,b=right.y-left.y,c=right.z-left.z;
    const d=down.x-up.x,e=down.y-up.y,f=down.z-up.z;
    const nx=b*f-c*e,ny=c*d-a*f,nz=a*e-b*d;
    const norm=Math.hypot(nx,ny,nz)||1;
    Object.assign(p,{nx:nx/norm,ny:ny/norm,nz:nz/norm});
  }
  return {vertices,stride,girth,length,material,print};
}
