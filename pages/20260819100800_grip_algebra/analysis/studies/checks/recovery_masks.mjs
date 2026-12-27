import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// Sample only at decisions. Repeated phase and accumulated wait count
// distinguish a transient delay from an endlessly repeated one.
export function orbit(mask,s,phase) {
  const seen = new Map()
  let waits = 0
  while (!seen.has(phase)) {
    seen.set(phase,waits)
    if (mask[phase]) {
      waits++
      phase = (phase+1)%mask.length
    } else {
      phase = (phase+s)%mask.length
    }
  }
  return seen.get(phase) === waits ? waits : Infinity
}

function predicted(mask,s,start) {
  let g = mask.length, b = s
  while (b) [g,b] = [b,g%b]
  for (let i=0; i<g; i++) {
    const residue = (start+i)%g
    if (!mask.some((blocked,t) => blocked && t%g===residue)) return i
  }
  return Infinity
}

export function census() {
  let out = ''
  for (let p=1; p<=8; p++) {
    let zero = 0, finite = 0, recurrent = 0
    for (let code=0; code<2**p; code++) {
      const mask = Array.from({length:p}, (_,i) => Boolean(code & (1<<i)))
      for (let s=1; s<=2*p; s++) for (let start=0; start<p; start++) {
        const waits = orbit(mask,s,start)
        assert.equal(waits,predicted(mask,s,start))
        if (waits===Infinity) recurrent++
        else if (waits) finite++
        else zero++
      }
    }
    out += [p,zero,finite,recurrent].join(' ')+'\n'
  }
  return out
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(census())
}
