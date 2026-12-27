import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {applyObjectEvent, objectRelation} from '../../../object_relation.js'
import {occupancyState} from '../../../holding.js'

// Construct every plan for a tiny board, allowing the hand to wait.
function plans(slots, pending) {
  if (!slots.length) return [[]]
  const [now,...later] = slots
  const result = plans(later,pending)
  for (const x of pending) {
    if (now.includes(x)) {
      for (const rest of plans(later,pending.filter(y => y !== x))) result.push([x,...rest])
    }
  }
  return result
}

function observe(slots, moves) {
  const props = Object.fromEntries([...new Set(slots.flat())].map(x =>
    [x,{retained:false,returnDue:true}]))
  function read() {
    const active = Object.values(props).filter(p => objectRelation(p) !== 'abandoned')
    const free = Object.keys(props).filter(x => props[x].returnDue)
    const best = Math.max(...plans(slots,free).map(a => a.length))
    const dropped = Object.keys(props).length - active.length
    return [occupancyState(active.map(p => p.retained)),dropped,free.length-best]
  }
  const history = [read()]
  for (const x of moves) {
    const now = slots.shift()
    if (x !== null) {
      assert.ok(now.includes(x))
      props[x] = applyObjectEvent(props[x],'catch')
    }
    for (const y of now) {
      if (props[y].returnDue && !slots.some(slot => slot.includes(y))) {
        props[y] = applyObjectEvent(props[y],'drop')
      }
    }
    history.push(read())
  }
  return history
}

test('two catches can agree in signs and leave different joint rescue options', () => {
  const board = () => [['A','B'],['B','C'],['A']]
  assert.deepEqual(observe(board(), ['B','C','A']),
    [['α',0,0],['ακ',0,0],['ακ',0,0],['κ',0,0]])
  assert.deepEqual(observe(board(), ['A','B',null]),
    [['α',0,0],['ακ',0,1],['κ',1,0],['κ',1,0]])
  assert.deepEqual(observe(board(), ['A','C',null]),
    [['α',0,0],['ακ',0,1],['κ',1,0],['κ',1,0]])
})

test('waiting can cost one save before two individual losses enter zero together', () => {
  assert.deepEqual(observe([['A'],['A','B']],[null,null]),
    [['α',0,0],['α',0,1],['∅',2,0]])
})

test('a hidden loss from catching needs three props and three slots', () => {
  const rows = readFileSync(new URL('../rescue_clock.txt',import.meta.url),'utf8')
    .trim().split('\n').map(line => line.split(' ').map(Number))
  assert.equal(rows.length,25)
  for (const [i,[n,m,boards,full,catches,harmful,hidden,waits]] of rows.entries()) {
    assert.equal(i,5*n+m)
    assert.equal(boards,2**(n*m))
    assert.ok(full <= boards && catches <= full*n && harmful <= catches && hidden <= harmful)
    assert.equal(full>0,m>=n)
    assert.equal(hidden>0,n>=3 && m>=n)
    assert.equal(waits>0,n>=2 && m>=n)
  }
})

test('first and last chances and all marginal counts can agree across a loss', () => {
  const games = [
    ['ABCDE','AB','E','E','ABCDE'],
    ['ABCDE','BE','A','E','ABCDE']
  ].map(rows => rows.map(s => [...s]))
  const labels = [...'ABCDE']
  function summary(game) {
    return [game.map(s => s.length), labels.map(x => {
      const times = game.flatMap((s,i) => s.includes(x) ? [i] : [])
      return [times[0], times.at(-1), times.length]
    })]
  }
  assert.deepEqual(summary(games[0]),summary(games[1]))
  assert.deepEqual(games.map(game => Math.max(...plans(game,labels).map(p => p.length))),[4,5])
  for (const [i,game] of games.entries()) {
    assert.deepEqual(observe([['C'],...game],[null]),[['α',0,0],['α',0,1-i]])
  }
})
