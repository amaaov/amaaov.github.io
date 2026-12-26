// One common prop permutation per window. Each column follows one prop.
import assert from 'node:assert/strict'
import {catalogue} from './retention_probes.mjs'

function columns(row) {
  return Array.from({length:row[0].length}, (_,i) => row.map(r => {
    // All values here are single bits or individual holder names, encoded
    // using the shared alphabet below before calling this function.
    assert.equal(r[i].length,1)
    return r[i]
  }).join('')).map(s => s+s)
}

function key(cols,start,width) {
  return cols.map(s => s.slice(start,start+width)).sort().join('')
}

function study(rows) {
  const n = rows[0].length
  const cols = rows.map(columns)
  const owners = new Map()
  const ids = cols.map((c,i) => {
    const keys = Array.from({length:n}, (_,s) => key(c,s,n))
    const id = owners.get(keys[0]) ?? i
    if (id === i) for (const k of keys) owners.set(k,id)
    return id
  })
  function separates(width) {
    const seen = new Map()
    for (const [i,c] of cols.entries()) for (let s=0; s<n; s++) {
      const k = key(c,s,width)
      if (seen.has(k) && seen.get(k) !== ids[i]) return false
      seen.set(k,ids[i])
    }
    return true
  }
  let lo = -1, hi = n
  while (hi-lo>1) {
    const mid = Math.floor((lo+hi)/2)
    if (separates(mid)) hi=mid
    else lo=mid
  }
  assert.ok(separates(hi) && (!hi || !separates(hi-1)))
  return {classes:new Set(ids).size, ticks:hi}
}

assert.deepEqual(study([['01','01'],['10','10'],['10','01']]),{classes:2,ticks:2})
const group = catalogue().groups.get('600/6')
const alphabet = new Map()
function encode(x) {
  if (!alphabet.has(x)) alphabet.set(x,String.fromCharCode(alphabet.size))
  return alphabet.get(x)
}
console.log(JSON.stringify({
  held:study(group.map(r=>r.held)),
  holder:study(group.map(r=>r.holder.map(t=>JSON.parse(t).map(encode))))
},null,2))
