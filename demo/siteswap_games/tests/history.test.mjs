import test from 'node:test'
import assert from 'node:assert/strict'
import {library} from '../history.mjs'

test('undo stops at 120 edits and a new branch survives a fresh session',t=>{
  const storage=new Map()
  t.after(()=>delete globalThis.localStorage)
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
  const game=library('sudoku',assert.fail)
  const {seed}=game.record
  for(let i=0;i<130;i++)game.edit(s=>{s.values[s.at]=1+i%9})
  const resumed=library('sudoku',assert.fail)
  assert.deepEqual(resumed.record,game.record)
  for(let i=0;i<131;i++)resumed.step(false)
  assert.equal(resumed.record.future.length,120)
  assert.equal(resumed.record.now.values[resumed.record.now.at],1)
  resumed.edit(s=>{s.values[s.at]=7})
  resumed.step(true)
  assert.equal(resumed.record.future.length,0)
  assert.equal(resumed.record.seed,seed)
  assert.deepEqual(library('sudoku',assert.fail).record,resumed.record)
})

test('a damaged move restores its seed without discarding other levels',t=>{
  let stored
  t.after(()=>delete globalThis.localStorage)
  globalThis.localStorage={getItem:()=>stored,setItem:(k,v)=>stored=v}
  const book=library('crossword',assert.fail)
  book.edit(s=>{s.values[s.at]=2})
  const first=structuredClone(book.record)
  book.fresh()
  const second=structuredClone(book.record)
  const damaged=JSON.parse(stored)
  damaged.levels[0].now.at=-1
  stored=JSON.stringify(damaged)
  const warnings=[]
  const restored=library('crossword',w=>warnings.push(w))
  assert.match(warnings[0],/seed/)
  assert.deepEqual(restored.record,second)
  restored.select(first.seed)
  assert.deepEqual(restored.record,first)
  stored='{'
  const replacement=library('labyrinth',w=>warnings.push(w))
  assert.equal(replacement.record.now.at,replacement.level.start)
  assert.match(warnings.at(-1),/history/)
})

test('a refused save keeps the exact position in memory',t=>{
  t.after(()=>delete globalThis.localStorage)
  globalThis.localStorage={getItem:()=>null,setItem:()=>{throw Error('quota')}}
  const warnings=[]
  const book=library('labyrinth',w=>warnings.push(w))
  const {seed}=book.record
  const to=book.level.cells[book.level.start][0]
  book.edit(s=>{s.at=to;s.steps++})
  book.fresh()
  book.select(seed)
  assert.equal(book.record.now.at,to)
  assert.match(warnings.at(-1),/tab/)
})
