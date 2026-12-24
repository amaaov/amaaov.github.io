import test from 'node:test'
import assert from 'node:assert/strict'
import {siteswapIsValid, siteswapBallCount} from '../../../pages/20260819100800_grip_algebra/siteswap.js'
import {generate} from '../levels.mjs'
import {choices} from '../sudoku.mjs'
import {route} from '../labyrinth.mjs'

const range = n => Array.from({length:n}, (_,i)=>i)

for(const name of ['crossword','sudoku','labyrinth']){
  test(name+' replays a seed and varies between levels',()=>{
    const first = generate(name,0)
    assert.deepEqual(generate(name,0),first)
    const layouts = range(40).map(seed=>JSON.stringify(generate(name,seed).cells))
    assert.ok(new Set(layouts).size >= 38)
  })
}

test('interlocking clues cover every run and have the stated ball count',()=>{
  for(const seed of range(150)){
    const {size,cells,clues} = generate('crossword',seed)
    assert.ok(clues.length>=6)
    assert.equal(new Set(clues.map(c=>c.word)).size,clues.length)
    const runs=[]
    for(const step of [1,size]) for(let i=0;i<cells.length;i++){
      if(cells[i]===null || (i%size!==0||step!==1)&&cells[i-step]!=null)continue
      const run=[]
      for(let j=i;cells[j]!=null;j+=step){
        run.push(j)
        if(step===1 && j%size===size-1)break
      }
      if(run.length>1)runs.push(run.join())
    }
    assert.deepEqual(runs.sort(),clues.map(c=>c.ids.join()).sort())
    const connected=new Set(clues[0].ids)
    for(const _ of clues)for(const {ids} of clues){
      if(ids.some(i=>connected.has(i)))ids.forEach(i=>connected.add(i))
    }
    assert.equal(connected.size,cells.filter(v=>v!==null).length)
    for(const {ids,word,balls} of clues){
      assert.equal(ids.map(i=>cells[i]).join(''),word)
      assert.ok(siteswapIsValid(word))
      assert.equal(siteswapBallCount(word),balls)
    }
  }
})

test('Sudoku is uniquely solvable by forced moves with valid five-ball rows and columns',()=>{
  for(const seed of range(100)){
    const {cells,givens}=generate('sudoku',seed)
    assert.ok(givens.length<=39 && givens.length>=18)
    const a=cells.map((v,i)=>givens.includes(i)?v:null)
    while(a.includes(null)){
      const i=a.findIndex((v,i)=>v===null&&choices(a,i).length===1)
      assert.ok(i>=0)
      a[i]=choices(a,i)[0]
    }
    assert.deepEqual(cells,a)
    for(const i of range(9)){
      const box=range(9).map(j=>a[Math.floor(i/3)*27+i%3*3+Math.floor(j/3)*9+j%3])
      assert.equal(box.sort().join(''),'123456789')
      for(const word of [range(9).map(j=>a[i*9+j]).join(''),range(9).map(j=>a[j*9+i]).join('')]){
        assert.equal([...word].sort().join(''),'123456789')
        assert.ok(siteswapIsValid(word))
        assert.equal(siteswapBallCount(word),5)
      }
    }
  }
})

test('maze is a tree with reachable gates and exactly one collision-free pair at each',()=>{
  for(const seed of range(100)){
    const {size,cells,start,exit,gates}=generate('labyrinth',seed)
    assert.equal(cells.flat().length,2*(size*size-1))
    for(const [i,links] of cells.entries()){
      assert.equal(route(cells,start,i).at(-1),i)
      for(const j of links){
        assert.ok(cells[j].includes(i))
        assert.equal(Math.abs(i%size-j%size)+Math.abs(Math.floor(i/size)-Math.floor(j/size)),1)
      }
    }
    const path=route(cells,start,exit)
    assert.ok(path.length>=15)
    assert.equal(gates.length,4)
    for(const {at,words,balls} of gates){
      assert.ok(path.slice(1,-1).includes(at))
      assert.equal(new Set(words).size,3)
      assert.equal(words.filter(w=>siteswapIsValid(w)).length,1)
      for(const w of words)assert.equal([...w].reduce((s,c)=>s+Number(c),0),w.length*balls)
    }
  }
})

test('crossword order follows from the optional throw lists, crossings and givens alone',()=>{
  function permutations(s){
    if(!s)return ['']
    return [...new Set([...s].flatMap((v,i)=>permutations(s.slice(0,i)+s.slice(i+1)).map(t=>v+t)))]
  }
  const bank=new Map()
  for(const seed of range(150)){
    const {cells,clues,givens=[]}=generate('crossword',seed)
    const a=cells.map((v,i)=>givens.includes(i)?v:null)
    assert.ok(givens.length<cells.filter(v=>v!==null).length/2)
    for(const c of clues)if(!bank.has(c.word))bank.set(c.word,permutations(c.word).filter(siteswapIsValid))
    let changed
    do{
      changed=false
      for(const {word,ids} of clues){
        const valid=bank.get(word).filter(w=>ids.every((i,k)=>a[i]===null||a[i]===Number(w[k])))
        assert.ok(valid.length)
        ids.forEach((i,k)=>{
          if(a[i]===null&&valid.every(w=>w[k]===valid[0][k])){
            a[i]=Number(valid[0][k])
            changed=true
          }
        })
      }
    }while(changed)
    assert.deepEqual(a,cells)
  }
})
