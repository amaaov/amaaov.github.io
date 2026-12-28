// Orthographic projection and a depth buffer allow the same view to run
// on devices with hardware acceleration disabled. Redraw only on changes.
export function scene(parts) {
  let low=Infinity,high=-Infinity,width=0;
  for(const {vertices} of parts) for(const {x,y,z} of vertices) {
    low=Math.min(low,y);
    high=Math.max(high,y);
    width=Math.max(width,2*Math.hypot(x,z));
  }
  return {parts,center:(low+high)/2,width,height:high-low};
}

function project(p,camera) {
  const {c,s,t,b,center,scale}=camera;
  const x=p.x*c+p.z*s,z=p.z*c-p.x*s,y=p.y-center;
  p.X=camera.x+scale*x;
  p.Y=camera.y+scale*(y*t-z*b);
  p.Z=y*b+z*t;
  const nx=p.nx*c+p.nz*s,nz=p.nz*c-p.nx*s;
  const ny=p.ny*t-nz*b,front=p.ny*b+nz*t;
  const light=Math.max(0,-.46*nx-.57*ny+.68*front);
  p.light=front<0?.29:.56+.57*light;
  p.rim=front<0?0:12*(1-front)**3;
}

function triangle(a,b,c,material,frame) {
  const {w,h,data,depth}=frame;
  const x0=Math.max(0,Math.ceil(Math.min(a.X,b.X,c.X))),x1=Math.min(w-1,Math.floor(Math.max(a.X,b.X,c.X)));
  const y0=Math.max(0,Math.ceil(Math.min(a.Y,b.Y,c.Y))),y1=Math.min(h-1,Math.floor(Math.max(a.Y,b.Y,c.Y)));
  if(x0>x1 || y0>y1) return;
  const ex=b.X-a.X,ey=b.Y-a.Y,fx=c.X-a.X,fy=c.Y-a.Y;
  const det=ex*fy-ey*fx;
  if(Math.abs(det)<1e-8) return;
  const {image,tw,th,fill,single,du,dv,offsetX,offsetY,material:kind,girth}=material;
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
    const i=((x-a.X)*fy-(y-a.Y)*fx)/det,j=((y-a.Y)*ex-(x-a.X)*ey)/det;
    const k=1-i-j;
    if(i<-.00001 || j<-.00001 || k<-.00001) continue;
    const index=y*w+x,z=k*a.Z+i*b.Z+j*c.Z;
    if(z<=depth[index]) continue;
    depth[index]=z;
    const u=k*a.u+i*b.u+j*c.u,v=k*a.v+i*b.v+j*c.v;
    let light=k*a.light+i*b.light+j*c.light;
    const rim=k*a.rim+i*b.rim+j*c.rim;
    let rgb=fill,pixel=0;
    if(kind==="fabric" && material.enabled) {
      const turn=u-offsetX;
      // Only a single print can straddle the back seam. Sliding a tiled
      // texture moves its origin but keeps the cut at the back of the piece.
      const tx=.5+(single?turn-Math.floor(turn+.5):turn)*du,ty=.5+(v-offsetY)*dv;
      if(!single || (tx>=0 && tx<1 && ty>=0 && ty<1)) {
        const col=Math.floor((tx-Math.floor(tx))*tw),row=Math.floor((ty-Math.floor(ty))*th);
        rgb=image;
        pixel=4*(row*tw+col);
      }
    } else if(kind==="rib") light*=.9+.105*Math.cos(u*Math.round(girth*1.6)*2*Math.PI);
    else if(kind==="lining") light=.24;
    else if(kind==="zip") light*=.8+.28*Math.sin(v*10);
    const n=index*4;
    for(let ch=0;ch<3;ch++) data[n+ch]=rgb[pixel+ch]*light+rim;
    data[n+3]=255;
  }
}

export function projectGarment(ctx,model,texture,settings) {
  const {width:w,height:h}=ctx.canvas;
  const {yaw,pitch,zoom,placement,size,across,down,area,panX=0,panY=0}=settings;
  const scale=.87*zoom*Math.min(w/model.width,h/model.height);
  const camera={x:w*(.5+panX),y:h*(.5+panY),scale,center:model.center,c:Math.cos(yaw),s:Math.sin(yaw),t:Math.cos(pitch),b:Math.sin(pitch)};
  const output=ctx.createImageData(w,h);
  const frame={w,h,data:output.data,depth:new Float32Array(w*h).fill(-Infinity)};
  const wrap=placement==="Wrap";
  for(const part of model.parts) {
    const {vertices,stride,girth,length,material}=part;
    const single=placement==="Single";
    const enabled=area==="All"?(!single || part.print):area===part.area;
    const surface={...texture,material,girth,single,enabled,
      fill:material==="cord"?[240,221,179]:material==="zip"?[185,166,124]:texture.fill,
      du:(wrap?1:girth/texture.width)/size,dv:1/((wrap?length:texture.height)*size),
      offsetX:across,offsetY:down*length};
    for(const p of vertices) project(p,camera);
    for(let k=stride+1;k<vertices.length;k++) {
      if(k%stride===0) continue;
      const a=vertices[k-stride-1],b=vertices[k-stride],c=vertices[k-1],d=vertices[k];
      triangle(a,b,c,surface,frame);
      triangle(b,c,d,surface,frame);
    }
  }
  ctx.putImageData(output,0,0);
}
