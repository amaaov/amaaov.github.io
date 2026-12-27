import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// Check one denominator at a time by actual cell occupancy. For each
// simple-cycle denominator d, flooring after scaling by d suffices.
function grid(n,a,b,q,d) {
  const k = a.length, size = n*d
  const cells = new Uint8Array(size)
  const x = [0]
  const best = Array(n+1).fill(Infinity)
  const gap = a.map((v,i)=>d*(1+Math.max(v,b[i])))
  const latest = Array(k)
  for (let i=k-1;i>=0;i--) latest[i]=(latest[i+1]??size)-gap[i]
  function paint(i,t,value) {
    for (let j=0;j<a[i]*d;j++) cells[t+j]=value
    for (let j=0;j<b[i]*d;j++) cells[(t+q*d+j)%size]=value
  }
  function place(i) {
    if (i===k) {
      let cost = 0, rest = 0, run = 0
      for (let j=0;j<k;j++) {
        const next = x[(j+2)%k] + (j+2>=k ? size : 0)
        cost = Math.max(cost,next-x[j])
      }
      // Cell zero is occupied, so no free run crosses the cut.
      for (const cell of cells) {
        run = cell ? 0 : run+1
        rest = Math.max(rest,run)
      }
      for (let r=0;r*d<=rest;r++) best[r]=Math.min(best[r],cost)
      return
    }
    const first = i ? x[i-1]+gap[i-1] : 0
    candidate: for (let t=first;t<=(i ? latest[i] : Math.min(latest[i],0));t++) {
      for (let j=0;j<a[i]*d;j++) if (cells[t+j]) continue candidate
      for (let j=0;j<b[i]*d;j++) if (cells[(t+q*d+j)%size]) continue candidate
      x[i]=t
      paint(i,t,1)
      place(i+1)
      paint(i,t,0)
    }
  }
  // Reject overlap inside a single translated pair before painting it.
  if (a.every((v,i)=>v<=q && b[i]<=n-q)) place(0)
  return best
}

test('direct occupancy on each grid recovers every fractional optimum', () => {
  const rows = readFileSync(new URL('../rest_fraction.txt',import.meta.url),'utf8')
  for (const line of rows.trim().split('\n')) {
    const [n,a,b,q,...scores] = line.split(' ')
    const grids = Array.from({length:a.length},(_,i)=>
      grid(+n,[...a].map(Number),[...b].map(Number),+q,i+1))
    for (const [r,value] of scores.entries()) {
      if (value==='-1') {
        assert.ok(grids.every(costs=>costs[r]===Infinity))
      } else {
        const [num,den] = value.split('/').map(Number)
        assert.equal(grids[den-1][r],num)
        assert.ok(grids.every((costs,i)=>costs[r]*den>=num*(i+1)))
      }
    }
  }
})
