import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash,createDecipheriv,webcrypto} from 'node:crypto'
import {occupancyState} from '../../../holding.js'

const file = new URL('../contact_rhythm.txt',import.meta.url)
const cases = [[4,4,4,4],[2,2,4,8],[2,4,2,8]]

function record(gaps,phase) {
  const starts = [0]
  for (const g of gaps.slice(0,-1)) starts.push(starts.at(-1)+g)
  return Array.from({length:16},(_,i) =>
    [starts.includes(i),starts.includes((i-phase+16)%16)])
}

test('two fixed active labels distinguish simultaneous release from an empty task', () => {
  const lengths = []
  for (const g of cases) {
    const signs = record(g,5).map(flags => occupancyState(flags))
    assert.equal(signs.filter(s => s==='α').length,8)
    assert.equal(signs.filter(s => s==='ακ').length,8)
    const free = signs.map(s => s==='α' ? '1' : '0').join('')
    lengths.push(Math.max(...free.repeat(2).split('0').map(s => s.length)))
  }
  assert.deepEqual(lengths,[2,3,2])
  assert.equal(occupancyState([]),'∅')
})

test('each duration class has an exact ambiguity boundary', () => {
  // All endpoints in tenths of a calibrated tick.
  const possible = (obs,r) => [1,3,7].filter(n => n*(10-r)<=obs && obs<=n*(10+r))
  assert.deepEqual(possible(42,4),[3,7])
  for (let obs=0;obs<=100;obs++) assert.ok(possible(obs,3).length<=1)
  assert.deepEqual(possible(15,5),[1,3])
})

test('phase five separates the travel and single omission constraints', () => {
  const rows = readFileSync(file,'utf8').trim().split('\n').map(l => l.split(' ').map(Number))
  assert.equal(rows.length,16*7)
  const five = rows.filter(r => r[0]===5)
  assert.deepEqual(five.map(r=>r.slice(1,4)),[
    [1,59,8],[2,59,8],[3,36,10],[4,8,12],[5,0,0],[6,0,0],[7,0,0]])
  for (const [phase,rest,n,best,m,mbest] of rows) {
    assert.ok(phase>=0 && phase<16 && rest>=1 && rest<=7)
    assert.ok(n>=m && (m===0 || mbest>=best))
    assert.equal(n===0,best===0)
    assert.equal(m===0,mbest===0)
    if (n) assert.ok(best>=8)
  }
  assert.deepEqual(five.slice(1,4).map(r=>r.slice(4)),[[3,10],[2,12],[0,0]])
})

test('digest scope and authenticated transfer preserve distinct labelled traces', async () => {
  const {subtle} = webcrypto
  const sha = bytes => createHash('sha256').update(bytes).digest('hex')
  const bytes = readFileSync(file)
  assert.equal(sha(bytes),Buffer.from(await subtle.digest('SHA-256',bytes)).toString('hex'))
  const encode = obj => Buffer.from(JSON.stringify(obj),'utf8')
  const [a,b] = cases.slice(1).map(g => record(g,5))
  assert.notDeepEqual(a,b)
  const counts = r => r.map(row=>occupancyState(row)).sort()
  assert.deepEqual(counts(a),counts(b))
  assert.equal(sha(encode(counts(a))),sha(encode(counts(b))))
  assert.notEqual(sha(encode(a)),sha(encode(b)))
  const data = encode(a)
  const meta = encode(['grip-v1','fixed-pair',['left','right'],16,5])
  const key = await subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt'])
  const iv = webcrypto.getRandomValues(new Uint8Array(12))
  const packet = Buffer.from(await subtle.encrypt(
    {name:'AES-GCM',iv,additionalData:meta,tagLength:128},key,data))
  const raw = Buffer.from(await subtle.exportKey('raw',key))
  function read(packet,context) {
    const decoder = createDecipheriv('aes-256-gcm',raw,iv,{authTagLength:16})
    decoder.setAAD(context)
    decoder.setAuthTag(packet.subarray(-16))
    return Buffer.concat([decoder.update(packet.subarray(0,-16)),decoder.final()])
  }
  try {
    assert.deepEqual(read(packet,meta),data)
    assert.throws(()=>read(packet,encode(['grip-v1','episode',['left','right'],16,5])))
    const changed = Buffer.from(packet)
    changed[0] ^= 1
    assert.throws(()=>read(changed,meta))
  } finally { raw.fill(0) }
})

test('mark durations alone lose the letter boundaries', () => {
  const decode = gaps => {
    const letters = {'.':'E','..':'I','...':'S'}
    let text = '', prefix = ''
    for (const gap of gaps) {
      prefix += '.'
      if (gap === 2) continue
      assert.ok(gap === 4 || gap === 8)
      text += letters[prefix]
      if (gap === 8) text += ' '
      prefix = ''
    }
    return text
  }
  assert.equal(decode(cases[1]),'SE ')
  assert.equal(decode(cases[2]),'II ')
  assert.equal(decode([4,2,2,8]),'ES ')
})

test('the velocity envelope realizes the reach bound on an exact integer grid', () => {
  // Time step 1/(2a) puts T/2 and v/a on grid. Speed is in half units.
  for (let a=1; a<=6; a++) for (let v=1; v<=6; v++) for (let t=0; t<=8; t++) {
    const n = 2*a*t
    const speeds = Array.from({length:n+1},(_,i)=>Math.min(i,n-i,2*v))
    let area = 0
    for (let i=1;i<=n;i++) {
      assert.ok(Math.abs(speeds[i]-speeds[i-1])<=1)
      area += speeds[i]+speeds[i-1]
    }
    // Trapezoidal sum in units of 1/(8a).
    const bound = a*t<=2*v ? 2*a*a*t*t : 8*v*(a*t-v)
    assert.equal(area,bound)
    if (a===4 && v===4 && [2,3].includes(t)) assert.equal(area/(8*a),t===2?4:8)
  }
})

test('all cyclic spans in the floor construction stay within the two adjacent integers', () => {
  for (let n=1;n<=32;n++) for (let k=1;k<=n;k++) for (let j=1;j<=k;j++) {
    const spans = Array.from({length:k},(_,i)=>Math.floor((i+j)*n/k)-Math.floor(i*n/k))
    assert.equal(Math.max(...spans),Math.ceil(j*n/k))
    assert.equal(Math.min(...spans),Math.floor(j*n/k))
    assert.equal(spans.reduce((a,b)=>a+b),j*n)
  }
})

test('one phase change clears the travel requirement without moving either rhythm internally', () => {
  for (const [g,cost,rests] of [[cases[2],10,[2,3]], [[2,6,2,6],8,[2,4]]]) {
    const starts = record(g,0).flatMap(([held],t) => held ? [t] : [])
    const afterOmission = starts.map(exclude => {
      const remaining = starts.filter(t => t!==exclude)
      return Math.max(...remaining.map((t,i) => (remaining[(i+1)%3]-t+16)%16))
    })
    assert.equal(Math.max(...afterOmission),cost)
    for (const [i,phase] of [5,7].entries()) {
      const tape = record(g,phase)
      assert.ok(tape.every(([a,b]) => !(a && b)))
      const busy = tape.map(([a,b]) => Number(a||b)).join('')
      assert.equal(Math.max(...busy.repeat(2).split('1').map(part => part.length)),rests[i])
    }
  }
})
