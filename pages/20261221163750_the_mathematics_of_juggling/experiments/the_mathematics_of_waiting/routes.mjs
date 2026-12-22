import {ninePath} from "../a_turn_of_nine/sweep.mjs";
import {walks} from "../the_geometry_of_return/walks.mjs";

// HoldingTopology.Seven.full and rapid. Bit zero denotes ball 1.
export const routes = {
  5: walks,
  9: [ninePath,ninePath],
  7: [
    [7,15,11,27,19,23,21,53,37,101,69,77,13,29,28,
     30,14,46,38,39,35,99,67,83,81,85,84,92,88,89,
     25,57,56,58,26,90,82,86,22,54,50,51,49,113,97,
     105,73,75,74,78,76,108,100,116,52,60,44,45,41,43,
     42,106,104,120,112,114,98,102,70,71],
    [112,113,112,114,98,102,100,108,76,77,13,29,25,27,19,
     51,50,114,98,102,70,78,74,75,67,83,81,113,97,101,
     37,45,44,46,14,30,28,92,88,89,73,105,104,106,104,
     108,100,116,84,85,69,71,7,15,11,43,42,58,26,90,
     82,86,22,23,21,53,49,57,41,105,97,99,35,39,38,
     54,52,60,56,120],
  ],
};

export function nextCatches(path,step,count) {
  const balls=[];
  for (let offset=0;offset<path.length && balls.length<count;offset++) {
    const now=path[(step+offset)%path.length];
    const next=path[(step+offset+1)%path.length];
    const gained=next & ~now;
    if (gained) balls.push(32-Math.clz32(gained));
  }
  return balls;
}
