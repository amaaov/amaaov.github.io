import test from "node:test";
import assert from "node:assert/strict";
import { templates } from "../garments.mjs";
import { garment } from "../models.mjs";
import { scene, projectGarment } from "../surface-render.mjs";

test("each form has depth, a continuous back seam and outward normals",()=>{
  for(const name of templates.slice(1)) {
    const model=scene(garment(name));
    assert.ok(model.width>0 && model.height>0);
    for(const {vertices,stride,girth,length} of model.parts) {
      assert.ok(girth>0 && length>0);
      for(let j=0;j<vertices.length;j+=stride) {
        const a=vertices[j],b=vertices[j+stride-1];
        for(const k of ["x","y","z","nx","ny","nz"]) assert.ok(Math.abs(a[k]-b[k])<1e-6,name);
        assert.equal(b.u-a.u,1);
      }
    }
  }
});

function render({yaw=0,across=0,area="All",placement="Repeat"}={}) {
  const size=220;
  const ctx={canvas:{width:size,height:size},
    createImageData:()=>({data:new Uint8ClampedArray(size*size*4)}),putImageData:frame=>ctx.frame=frame};
  const image=new Uint8ClampedArray(128*4);
  for(let i=0;i<128;i++) image[i*4]=i+100;
  projectGarment(ctx,scene(garment("Shirt")),{image,tw:128,th:1,width:70,height:25,fill:[0,0,180]},
    {yaw,pitch:0,zoom:1,placement,size:1,across,down:0,area});
  return (x,y)=>ctx.frame.data.slice((y*size+x)*4,(y*size+x)*4+4);
}

test("sliding a repeat keeps the panel seam on the back of the shirt",()=>{
  const front=render({across:.5});
  const difference=Math.abs(front(109,110)[0]-front(111,110)[0]);
  assert.ok(difference<12, String(difference));
});

test("print placement can isolate one part and move a single print to the back",()=>{
  assert.ok(render({area:"Sleeves"})(110,110)[2]>100);
  assert.ok(render({area:"Body"})(110,110)[0]>100);
  assert.ok(render({placement:"Single",yaw:Math.PI})(110,110)[2]>100);
  assert.ok(render({placement:"Single",yaw:Math.PI,across:.5})(110,110)[0]>100);
});
