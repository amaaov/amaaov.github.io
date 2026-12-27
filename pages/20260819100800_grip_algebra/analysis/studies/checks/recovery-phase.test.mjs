import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('one blocked tick per period, including held-out period 37', () => {
  const rows = readFileSync(new URL('../recovery_phase.txt',import.meta.url),'utf8')
    .trim().split('\n').map(line => line.split(' ').map(Number))
  let index = 0
  for (const p of [...Array.from({length:15},(_,i) => i+2),30,31,37]) {
    for (let s=1; s<=2*p; s++) {
      const [period,spacing,never,once,repeating,catches,ticks] = rows[index++]
      assert.deepEqual([period,spacing],[p,s])
      assert.equal(never+once+repeating,p)
      const cycle = Array.from({length:p}, (_,i) => (i*s)%p)
      const firstReturn = cycle.indexOf(p-1)
      if (firstReturn < 0) {
        assert.equal(once,new Set(cycle).size)
        assert.deepEqual([repeating,catches,ticks],[0,1,s])
      } else {
        assert.equal(repeating,p)
        assert.equal(catches,firstReturn)
        assert.equal(ticks,s*catches+1)
        assert.equal(ticks%p,0)
        assert.equal(ticks===p,(p-1)%s===0)
      }
    }
  }
  assert.equal(rows.length,index)
  const at = (p,s) => rows.find(r => r[0]===p && r[1]===s).slice(2)
  assert.deepEqual(at(31,30),[0,0,31,1,31])
  assert.deepEqual(at(31,31),[30,1,0,1,31])
  assert.deepEqual(at(31,32),[0,0,31,30,961])
  assert.deepEqual(at(37,36),[0,0,37,1,37])
  assert.deepEqual(at(37,38),[0,0,37,36,1369])
})

test('moving one hole changes persistence at unchanged density', async () => {
  const {orbit, census} = await import('./recovery_masks.mjs')
  const rows = readFileSync(new URL('../recovery_masks.txt',import.meta.url),'utf8')
  assert.equal(census(),rows)
  function setup(offset) {
    return Array.from({length:62}, (_,t) => t===0 || t===offset)
  }
  for (let start=0; start<62; start++) {
    for (const s of [30,32]) {
      assert.equal(orbit(setup(31),s,start),Infinity)
      assert.equal(orbit(setup(32),s,start),1-start%2)
    }
  }
})
