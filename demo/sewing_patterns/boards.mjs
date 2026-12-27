import { rectangle } from "./rectangles.mjs";
import { crossword } from "../siteswap_games/crossword.mjs";
import { sudoku } from "../siteswap_games/sudoku.mjs";
import { siteswaps } from "../siteswaps.mjs";
import { seededRandom } from "../../pages/20260819100800_grip_algebra/siteswap_generator.js";

export const boardTypes = ["Crossword","Sudoku","Sum grid"];
export const sumPresets = [[5,5,15],[7,7,21],[7,7,42]];
const catalog = siteswaps.filter(([,word])=>/^\d{3,5}$/.test(word));

export function sumError({width,height,sum}) {
  if (![width,height].every(n=>Number.isInteger(n) && n>=2 && n<=9))
    return "Choose 2–9 rows and columns.";
  if (!Number.isInteger(sum) || sum<width || sum>9*width || sum%width)
    return "For "+width+" columns, use a row sum of "+Array.from({length:9},(_,i)=>(i+1)*width).join(", ")+".";
  return "";
}

function sums(w,random) {
  const error=sumError(w);
  if(error) throw RangeError(error);
  const {width,height,sum}=w;
  const mean=sum/width;
  let a=width,b=height;
  while(b) [a,b]=[b,a%b];
  if(a===1 && mean<9) {
    const varied=rectangle(width,height,mean,random);
    if(varied) return varied;
  }
  // Rotations of a periodic word are valid on both axes when its period
  // divides both lengths. Swap landing slots without changing the mean.
  const word=Array(a).fill(sum/width);
  for(let k=0;k<a*5;k++) {
    const i=Math.floor(random()*a), j=Math.floor(random()*a);
    const diff=j+word[j]-i-word[i];
    if(word[i]+diff>=0 && word[i]+diff<=9 && word[j]-diff>=0 && word[j]-diff<=9) {
      word[i]+=diff;
      word[j]-=diff;
    }
  }
  if(a>1 && word[0]<9 && word.every(n=>n===word[0])) {
    word[0]++; word[1]--;
  }
  const phase=Math.floor(random()*a);
  return Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>word[(x+y+phase)%a]));
}

export function boardFor(w,seed) {
  const random=seededRandom(seed);
  if(w.rhythm==="Sum grid") return sums(w,random);
  const pick=values=>values[Math.floor(random()*values.length)];
  function shuffle(values) {
    const copy=values.slice();
    for(let i=copy.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  const {size,cells}=w.rhythm==="Crossword" ? crossword({pick,shuffle},catalog) : sudoku({pick,shuffle},catalog,"easy");
  return Array.from({length:size},(_,i)=>cells.slice(size*i,size*(i+1)));
}

export function dimensions(w) {
  if(w.rhythm==="Sum grid") return [w.width,w.height];
  return w.rhythm==="Crossword" ? [7,7] : [9,9];
}
