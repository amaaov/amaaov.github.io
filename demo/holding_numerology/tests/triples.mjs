import assert from 'node:assert/strict'

const gcd = (x,y) => y ? gcd(y,x%y) : x
function count(n,[a,b,c]) {
  const f = [gcd(n,b-a),gcd(n,c-a),gcd(n,c-b)]
  const g = gcd(f[0],f[1])
  const choices = f.reduce((s,x)=>s+2**(x/g),0)-3
  return choices**g - f.reduce((s,x)=>s+2**x,0)+3
}

// Through 14 enumerate all closed three-height words. For longer lengths
// and the full catalogue reject prefixes with conflicts at any scale.
function direct(n,alphabet,requireAll) {
  const w = [], slots = Array(n).fill(0)
  const levels = requireAll && n<=14 ? 1 : n
  let closed = 0, universal = 0, primitive = 0
  const rotations = new Set()
  function visit(i,seen) {
    if (i===n) {
      if (requireAll ? seen!==(1<<alphabet.length)-1 : seen===1) return
      closed++
      for (let k=levels+1; k<=n; k++) {
        const targets = new Set(w.map((h,j)=>(j+k*h)%n))
        if (targets.size!==n) return
      }
      universal++
      const s = w.join('')
      if ((s+s).indexOf(s,1)!==n) return
      primitive++
      rotations.add(w.map((_,j)=>s.slice(j)+s.slice(0,j)).sort()[0])
      return
    }
    for (let j=0; j<alphabet.length; j++) {
      const h = alphabet[j]
      let k = 0
      while (k<levels) {
        const bit = 1<<((i+(k+1)*h)%n)
        if (slots[k]&bit) break
        slots[k++] |= bit
      }
      if (k===levels) {
        w[i] = h
        visit(i+1,seen | (1<<j))
      }
      while (k>0) {
        slots[k-1] ^= 1<<((i+k*h)%n)
        k--
      }
    }
  }
  visit(0,0)
  return {closed,universal,primitive,rotations:[...rotations]}
}

export function triples() {
  const lengths = Array.from({length:24},(_,i)=>({
    n:i+1,...(i<14 && {closed:0}),universal:0,primitive:0,classes:0
  }))
  const representatives = []
  for (let a=0; a<8; a++) for (let b=a+1; b<9; b++) for (let c=b+1; c<=9; c++) {
    const alphabet = [a,b,c], primitive = []
    for (const row of lengths) {
      const {n} = row
      const found = direct(n,alphabet,true)
      const total = count(n,alphabet)
      primitive[n] = total - primitive.reduce((s,v,d)=>s+(n%d===0?v:0),0)
      assert.equal(found.universal,total,alphabet+' at '+n)
      assert.equal(found.primitive,primitive[n])
      assert.equal(found.rotations.length*n,primitive[n])
      if (n<=14) row.closed += found.closed
      row.universal += total
      row.primitive += primitive[n]
      row.classes += found.rotations.length
      representatives.push(...found.rotations)
    }
  }
  representatives.sort(byLength)
  return {lengths,representatives}
}

const byLength = (x,y) => x.length-y.length || (x<y?-1:x>y?1:0)

export function catalogue() {
  const digits = Array.from({length:10},(_,i)=>i)
  const words = []
  for (let n=1; n<=24; n++) words.push(...direct(n,digits,false).rotations)
  return words.sort(byLength)
}
