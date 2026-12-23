import assert from 'node:assert/strict'

// Given the positions of 0 and 2, count assignments of 3..9 to remaining
// rows and landing slots. Distinct digits may hit the same residue.
export function profiles(n) {
  assert(Number.isInteger(n) && n>=1 && n<=15)
  const memo = new Map(), result = new Map(), s = []
  function completions(rows,cols) {
    if (!rows) return 1
    const key = rows*2**n+cols
    if (memo.has(key)) return memo.get(key)
    const i = 31-Math.clz32(rows&-rows)
    let count = 0
    for (let h=3; h<=9; h++) {
      const bit = 1<<((i+h)%n)
      if (cols&bit) count += completions(rows^(1<<i),cols^bit)
    }
    memo.set(key,count)
    return count
  }
  function visit(i,rows,cols) {
    if (i===n) {
      const ways = completions(rows,cols)
      if (!ways || s.every(x=>x===0)) return
      let t=0,z=0,a=0,b=0,c=0
      for (let j=0; j<n; j++) {
        const x=s[j], y=s[(j+1)%n]
        if (x===2) { t++; a+=y===2; b+=y===0 }
        if (x===0) { z++; c+=y===0 }
      }
      const counts=[t,z,a,b,c], key=counts.join()
      if (!result.has(key)) result.set(key,{counts,words:0})
      result.get(key).words += ways
      return
    }
    for (const h of [0,2]) {
      const bit = 1<<((i+h)%n)
      if (!(cols&bit)) continue
      s[i] = h
      visit(i+1,rows,cols^bit)
    }
    s[i] = null
    visit(i+1,rows|(1<<i),cols)
  }
  visit(0,0,(1<<n)-1)
  return [...result.values()]
}

// Independent permanent, processing all slots in order without classifying digits.
function total(n) {
  let prev = new Float64Array(1<<n)
  prev[0] = 1
  for (let i=0; i<n; i++) {
    const next = new Float64Array(1<<n)
    for (let mask=0; mask<prev.length; mask++) {
      if (!prev[mask]) continue
      for (let h=0; h<=9; h++) {
        const bit = 1<<((i+h)%n)
        if (h!==1 && !(mask&bit)) next[mask|bit] += prev[mask]
      }
    }
    prev = next
  }
  return prev.at(-1)-1
}

// Units of 1/50 beat. Linearity allows n=0 for same-length differences.
export function reading(n,[t,z,a,b,c],d) {
  const p = Math.abs(d-50), q = 50-p
  const empty = p*(d<50?n-2*t+a:c) + q*(z-b)
  const two = p*(d<50?a:n-2*z+c) + q*(t-b)
  return [empty,50*n-empty-two,two]
}

function gaps(differences) {
  const grid = Array.from({length:50},()=>Array(50).fill(Infinity))
  for (const delta of differences.values()) {
    const norm = d => Math.max(...reading(0,delta,d).map(Math.abs))
    const high = grid.map((_,j)=>norm(51+j))
    for (const [i,row] of grid.entries()) {
      const low = norm(i)
      if (low>=Math.max(...row)) continue
      for (let j=0; j<50; j++) row[j] = Math.min(row[j],Math.max(low,high[j]))
    }
  }
  const best = Math.max(...grid.flat()), optimal = [], collisions = []
  for (const [i,row] of grid.entries()) for (const [j,d] of row.entries()) {
    if (d===best) optimal.push([i,51+j])
    if (d===0) collisions.push([i,51+j])
  }
  return {best,optimal,collisions,grid}
}

function rounded(groups,low,high) {
  const lost = {tenth:0,quarter:0,half:0,whole:0,percent:0}
  for (const [n,rows] of groups) {
    const vectors = rows.map(({counts})=>[...reading(n,counts,low),...reading(n,counts,high)])
    for (const [key,steps] of Object.entries({tenth:10,quarter:4,half:2,whole:1,percent:100})) {
      const unit = key==='percent' ? 50*n : 50
      const round = x => Math.floor((2*x*steps+unit)/(2*unit))
      lost[key] += vectors.length-new Set(vectors.map(v=>v.map(round).join())).size
    }
  }
  return {low,high,lost}
}

export function study(limit) {
  const differences = new Map(), groups = new Map(), lengths = []
  for (let n=1; n<=limit; n++) {
    const rows = profiles(n), words = rows.reduce((s,r)=>s+r.words,0)
    assert.equal(words,total(n))
    groups.set(n,rows)
    lengths.push({n,words,profiles:rows.length})
    for (let i=0; i<rows.length; i++) {
      for (let j=0; j<i; j++) {
        const delta = rows[i].counts.map((v,k)=>v-rows[j].counts[k])
        differences.set(delta.join(),delta)
      }
    }
  }
  const rounding = [[49,51],[40,60],[25,75],[17,83],[16,84],[16,92],[17,93]].map(pair=>rounded(groups,...pair))
  return {lengths,rounding,...gaps(differences)}
}
