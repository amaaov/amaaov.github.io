import { piece } from "./garment-mesh.mjs";

// Approximate display forms. No sizing or cutting instructions are derived
// from these proportions. Each independently sewn part has its own UV seam.
export function garment(name) {
  const parts=[];
  const add=(profile,material,options={})=>{
    const mesh=piece(profile,material,options);
    mesh.area=options.area??"Body";
    parts.push(mesh);
  };
  const trim=rows=>add(rows,"rib",{fold:.01});
  const lining=rows=>add(rows,"lining",{fold:0});
  const sides=[-1,1];
  if(name==="Hat") {
    add([[0,.3,.3],[.6,4,3.8],[2,7,6.6],[5,9.5,9],[9,10.5,10],[14,11,10.5],[21,11,10.5]],"fabric",{print:true});
    trim([[15.7,10.9,10.5],[16,11.6,11.2],[21.5,11.7,11.2],[22,11.3,10.9],[22,10.6,10.2]]);
    add([[-5.7,.1,.1],[-5.4,1.3,1.3],[-4.8,2.2,2.2],[-3.9,2.8,2.8],[-3,3,3],[-2,2.9,2.9],[-1,2.4,2.4],[-.3,1.7,1.7],[.4,.4,.4]],"rib",{fold:.1});
  } else if(name==="Socks") {
    for(const s of sides) {
      const x=s*8;
      trim([[0,4.7,4.2,x],[.4,5.1,4.6,x],[4.4,5,4.5,x],[5,4.8,4.3,x]]);
      add([[4.8,4.8,4.3,x],[11,4.8,4.1,x],[18,4,4,x],[21,4.1,4.6,x],
        [23,4.2,5.1,x,.7,24],[25,4.5,5,x,2.2,52],[26,4.6,4.5,x,5,77],
        [26.1,4.5,3.8,x,9,90],[26,4.7,3.4,x,15,90],[26,4.6,3.2,x,18,90]],"fabric",{print:true,area:s===1?"Left sock":"Right sock"});
      trim([[26,4.65,3.24,x,17.8,90],[26,4.5,3.1,x,19.5,90],[26,3.4,2.5,x,21,90],[26,.1,.1,x,22,90]]);
    }
  } else if(name==="Pants") {
    trim([[0,17,11],[.6,17.4,11.5],[5,18.7,12.5]]);
    add([[4.8,18.5,12.4],[13,21.5,14],[21,21.6,13],[25,20,11],[28,14,7],[30,.1,.1]],"fabric",{print:true,area:"Hips"});
    for(const s of sides) {
      add([[17,8,9,s*10],[24,11.1,12,s*10.4],[35,10.4,11.3,s*11.7],
        [57,8.6,8.6,s*13,1],[62,8.9,8.5,s*13.4,1.3],[68,8.2,8.1,s*14],
        [88,7,7.3,s*15],[96,6.6,6.8,s*15.3]],"fabric",{print:true,area:"Legs"});
      trim([[95.6,6.7,7,s*15.3],[100,6.4,6.6,s*15.3],[100,5.8,6,s*15.3]]);
    }
  } else {
    const shirt=name==="Shirt",hood=name==="Hoodie",jacket=name==="Jacket";
    add([[0,10,8],[2,17,10],[5,23,11],[11,25,13],[18,25,14],[33,23,13.3],
      [46,22.4,12.6],[56,23,13],[62,23.5,13.5],[65,22.8,13]],"fabric",{print:true});
    trim([[64.7,23,13.2],[65.4,23.1,13.3],[shirt?66.5:70,22.2,12.8],[shirt?66.6:70.3,21.6,12.2]]);
    for(const s of sides) {
      const arm=(y,r,x,tilt,z=0)=>[y,r,r*1.1,s*x,z,0,s*tilt];
      const shoulder=[arm(5,2,20,24),arm(7,6,22,25),arm(11,8.5,24,25),arm(18,9,27,24)];
      if(shirt) {
        add([...shoulder,arm(26,8.8,31,24)],"fabric",{area:"Sleeves"});
        trim([arm(25.7,8.94,30.9,24),arm(27.5,9,31.7,24),arm(27.6,8.3,31.7,24)]);
      } else {
        add([...shoulder,arm(28,8,31,18),arm(36,7.8,33,12,-.6),arm(40,8.1,34,11),
          arm(43,7.4,34.4,10,.5),arm(57,6.6,36,6,2),arm(63,6.3,36.5,4,3)],"fabric",{area:"Sleeves"});
        trim([arm(62.6,6.4,36.5,4,3),arm(63.6,5.7,36.6,4,3),arm(69,5.4,37,4,4),arm(69,4.8,37,4,4)]);
      }
    }
    const collar=jacket?-5:-1;
    trim([[collar,9,7],[collar,10,8],[1,11,8.7],[2.5,17.8,10.5]]);
    lining([[collar,9,7],[5,8,6],[8,.1,.1]]);
    if(hood) {
      const h=(z,w,d,y=-8)=>[y,w,d,0,z,90];
      add([h(-16,.1,.1),h(-15,7,10),h(-10,12,16),h(-3,14,18),h(4,14,17),h(10,12.4,15,-7)],"fabric",{area:"Hood"});
      trim([h(9.7,12.6,15.2,-7),h(11,12.1,14.9,-7),h(11,10.6,13.4,-7)]);
      lining([h(11,10.6,13.4,-7),h(3,10,12),h(-9,6,8),h(-10,.1,.1)]);
      for(const s of sides) add([[5,.36,.36,s*6,12],[13,.38,.38,s*5,14.3],
        [s===1?22:25,.4,.4,s*4.4,15]],"cord",{slices:10,fold:0});
    }
    if(jacket) {
      const seam=[[collar,8],[1,8.8],[3,11],[11,13.4],[18,14.4],[33,13.7],[46,13],[62,14],[70,13.2]];
      add(seam.map(([y,z])=>[y,.9,.8,0,z+.31]),"zip",{slices:12,fold:0});
      add([[0,.8,.6,0,10],[6,.8,1,0,12.8]],"cord",{slices:12,fold:0});
    }
  }
  return parts;
}
