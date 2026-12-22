import {sweep} from "../a_turn_of_nine/sweep.mjs";

export const representatives={
  5:["1231425312345"],
  7:[
    "1234152631745327465132741267341675246357",
    "1234152643724165723174563147623517245376",
    "1234152643724536271325763147351674217546",
    "1234152671427516372135764317453624732546",
    "1234152671427534612376425317456137423657",
    "1234152673415634257162351246573164723547",
    "1234152673417536241725463172351647234576",
    "1234156241532746135741253672543261734657",
    "1234156241735427635124731647321675236457",
    "1234156241735427635124731647321754632576",
    "1234156273465714352713524163754263512476",
    "1234156723462517346135274612453761236547",
    "1234516274365714263152764137542167325647",
    "1234516372546715326413765214753162743657",
  ],
  9:[sweep(1).word],
};

export function reference(n) {
  return representatives[n][0];
}

export function schedules(word) {
  const traces=[];
  for (let i=0;i<word.length;i++) (traces[Number(word[i])-1]??=[]).push(i+1);
  return traces.map(trace=>trace.join(","));
}

const families=new Map();
export function catalogue(n) {
  if (!families.has(n)) {
    const words=new Set();
    for (const base of representatives[n]) {
      for (const sequence of [base,[...base].reverse().join("")]) {
        for (let i=0;i<base.length;i++) {
          const word=sequence.slice(i)+sequence.slice(0,i);
          const order=[...new Set(word)];
          words.add(word.replace(/./g,c=>order.indexOf(c)+1));
        }
      }
    }
    families.set(n,[...words]);
  }
  return families.get(n);
}

export function compatible(n,observed) {
  const original=reference(n);
  const target=schedules(original);
  const names=[...new Set(original)];
  const hidden=names.filter(c=>!observed.includes(c));
  const result=[];
  for (const word of catalogue(n)) {
    const traces=schedules(word);
    const assignment=traces.map(trace=>String(target.indexOf(trace)+1));
    if (![...observed].every(c=>assignment.includes(c))) continue;
    let next=0;
    const renamed=assignment.map(c=>observed.includes(c)?c:hidden[next++]);
    result.push(word.replace(/./g,c=>renamed[Number(c)-1]));
  }
  return result;
}

// For the displayed nine-ball word. False means no uniqueness claim.
export function unrestrictedUnique(observed) {
  if (observed.length>=3) return true;
  if (observed.length!==2 || /[89]/.test(observed)) return false;
  const distance=Math.abs(Number(observed[0])-Number(observed[1]));
  return [1,2,5,6].includes(distance);
}
