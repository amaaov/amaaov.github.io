import { merges } from "./ink.mjs";
import { boardTypes, dimensions, sumError } from "./boards.mjs";
import { faces, pitch, numeralField } from "./numerals.mjs";
import { carveLabyrinth } from "../siteswap_games/labyrinth.mjs";
import { completeSiteswapMask, seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";
import { siteswapIsValid, scheduleEvents } from "../../pages/20260819100800_grip_algebra/siteswap.js";
import { holdingFlagsAtTime } from "../../pages/20260819100800_grip_algebra/schedule.js";

export const rhythmHints = {
  Crossword:"Each across and down entry is a valid siteswap. Blank cells show the underlying motif.",
  Sudoku:"Each row and column is a siteswap. Each 3 × 3 box contains the digits 1–9.",
  "Sum grid":"Every row and column repeats a valid rhythm. Choose the grid size and the exact sum of each row.",
  Digits:"Read the stitched digits from left to right. A thin dark frame separates each repeat.",
  Throws:"Read left to right. Light arcs cross hands, dark arcs return to the same hand. Twos stay low and zeros leave a gap.",
  "Holding topology":"Each row pair tracks one ball. Light means held, dark means airborne. Time runs left to right in quarter beats."
};

export const mazes = ["Off","Walls","Route","Solved"];
export const rhythms = ["Off",...boardTypes,"Digits","Throws","Holding topology"];
export const defaultWeave = () => ({maze:"Off",rooms:8,strength:100,rhythm:"Off",word:"531",span:1,
  width:5,height:5,sum:15,face:"Pixel",merge:"Normal",transparent:false,wall:"",route:"",foreground:"",background:"",balls:3,beats:3});
export const validWord = word => typeof word === "string" && /^[0-9]{1,16}$/.test(word) && siteswapIsValid(word);

export function validWeave(w) {
  const within = (value,min,max) => Number.isInteger(value) && value>=min && value<=max;
  if(!w) return false;
  w={...defaultWeave(),...w};
  return merges.includes(w.merge) && faces.includes(w.face) && typeof w.transparent==="boolean" &&
    [w.wall,w.route,w.foreground,w.background].every(c=>typeof c==="string" && (!c || /^#[\da-f]{6}$/.test(c))) &&
    within(w.balls,2,7) && within(w.beats,2,5) && within(w.width,2,9) && within(w.height,2,9) &&
    within(w.sum,1,81) && mazes.includes(w.maze) && rhythms.includes(w.rhythm) && validWord(w.word) &&
    within(w.rooms,2,16) && within(w.strength,0,100) && within(w.span,1,4);
}

export function roomCount(rooms,cols,rows) {
  return Math.min(rooms,Math.floor((Math.min(cols,rows)-1)/2));
}

export function fitError(w,cols,rows) {
  const {maze,rooms,rhythm,span,word}=w;
  if (maze!=="Off" && roomCount(rooms,cols,rows)<2) return "A maze needs at least 5 cells in each direction.";
  if(rhythm==="Sum grid" && sumError(w)) return sumError(w);
  if(boardTypes.includes(rhythm)) {
    const [width,height]=dimensions(w);
    const minW=(pitch(w)*width+1)*span, minH=(height*6+1)*span;
    if(cols<minW || rows<minH) return "This grid needs "+minW+" × "+minH+" cells. Reduce the scale or enlarge this layer.";
  }
  if (rhythm==="Digits" && (cols<(pitch(w)*word.length+1)*span || rows<7*span))
    return "The digits need more room. Reduce scale or enlarge the fabric.";
  return "";
}

export function wordChoices(seed,objectCount,period) {
  const key = Array.from(seed).reduce((a,c)=>Math.imul(a,31)+c.codePointAt(0),0);
  const {patterns} = completeSiteswapMask({
    mask:"?".repeat(period), objectCount, maximumThrow:9, random:seededRandom(key), limit:12
  });
  return patterns.filter(word => new Set(word).size>1);
}

export function nextWord(seed,objectCount,period,previous) {
  const choices=wordChoices(seed,objectCount,period);
  return choices[(choices.indexOf(previous)+1)%choices.length];
}

export function mazeGrid(seed,rooms) {
  const random = seededRandom(seed);
  const {cells,path} = carveLabyrinth(items => items[Math.floor(random()*items.length)],rooms);
  const size = 2*rooms+1, marks = new Uint8Array(size*size);
  const at = i => (Math.floor(i/rooms)*2+1)*size + (i%rooms)*2+1;
  // Zero is a wall. The two other values distinguish passages from the solution.
  cells.forEach((neighbors,i) => {
    marks[at(i)] = 1;
    for (const j of neighbors) marks[(at(i)+at(j))/2] = 1;
  });
  path.forEach((i,k) => {
    marks[at(i)] = 2;
    if (k) marks[(at(i)+at(path[k-1]))/2] = 2;
  });
  return {size,marks};
}

export function holdColumns(word,count) {
  const schedule = scheduleEvents(word,true,Math.ceil(count/4)+10);
  return Array.from({length:count},(_,x) => holdingFlagsAtTime(schedule,(x+.5)/4,.5));
}

function rhythmField(w,cols,rows,seed) {
  const {word,rhythm,span}=w;
  if (rhythm==="Digits" || boardTypes.includes(rhythm)) return numeralField(w,seed,cols,rows);
  if (rhythm==="Holding topology") {
    const columns = holdColumns(word,Math.ceil(cols/span));
    return (x,y) => {
      const flags = columns[x];
      const lane = y%(flags.length*3+2);
      if (lane>=flags.length*3 || lane%3===2) return;
      return flags[Math.floor(lane/3)];
    };
  }
  // Draw each throw between its launch beat and its landing beat, including
  // throws already in flight at the left edge. Twos stay on the baseline.
  const height = 2*Math.max(...word)+4;
  return (x,y) => {
    const t = x/4, row = height-2-y%height;
    for (let b=Math.floor(t);b>t-9;b--) {
      const h = Number(word[(b%word.length+word.length)%word.length]);
      const age = t-b;
      if (age>=h) continue;
      const arc = h===2 ? 0 : 8*age*(h-age)/h;
      if (Math.abs(row-arc)<.8) return h%2===1;
    }
  };
}

export function weave({weave:w,colors},seed,{cols,rows,cells,weights,marks},external) {
  if (w.maze==="Off" && w.rhythm==="Off") return;
  const [dark,light]=inkPair(colors);
  const rooms = roomCount(w.rooms,cols,rows);
  const maze = w.maze==="Off" ? null : mazeGrid(seed,rooms);
  const rhythm = w.rhythm==="Off" ? null : rhythmField(w,cols,rows,seed);
  const wall=w.wall?external(w.wall):dark, path=w.route?external(w.route):light;
  const fg=w.foreground?external(w.foreground):light, bg=w.background?external(w.background):dark;
  cells.forEach((base,i) => {
    const x = i%cols, y = Math.floor(i/cols);
    if (maze) {
      const m = maze.marks[Math.floor(y*maze.size/rows)*maze.size+Math.floor(x*maze.size/cols)];
      if(w.strength) {
        cells[i] = m===0 && w.maze!=="Route" ? wall : m===2 && w.maze!=="Walls" ? path : base;
        weights[i] = w.strength;
      }
    }
    const ink = rhythm?.(Math.floor(x/w.span),Math.floor(y/w.span));
    if (ink!==undefined) {
      cells[i] = ink ? fg : bg;
      weights[i]=100;
      if(marks) marks[i]=1;
    }
  });
}

export function inkPair(colors) {
  const brightness = c => parseInt(c.slice(1,3),16)*3 + parseInt(c.slice(3,5),16)*6 + parseInt(c.slice(5),16);
  const palette = colors.map((c,i)=>[brightness(c),i]).sort((a,b)=>a[0]-b[0]);
  return [palette[0][1],palette.at(-1)[1]];
}
