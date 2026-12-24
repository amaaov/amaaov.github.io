import test from 'node:test'
import assert from 'node:assert/strict'
import {generate} from '../levels.mjs'
import {move,position,validMoves} from '../play.mjs'
import {paths,advance,range} from '../states.mjs'
import {puzzleScore} from '../../gravilator/puzzle.mjs'
import {compile} from '../../gravilator/compiler.mjs'

test('all shortest starts work, a legal detour needs undo and an invalid move changes nothing',()=>{
  let ties=0
  for(const [target,route] of paths(7,5))if(route.length>1){
    const l={kind:'bridge',start:7,width:5,target,limit:route.length}
    const moves=[]
    assert.ok(move(l,moves,1))
    assert.deepEqual(moves,[])
    const fits=[]
    for(const k of [3,4,5]){
      const next=advance(7,k)
      const steps=paths(next,5).get(target)
      if(steps.length+1>l.limit){
        assert.match(position(l,[k]).help,/Undo/)
        assert.ok(!validMoves(l,[k,...steps]))
      }else{
        fits.push(k)
        assert.ok(validMoves(l,[k,...steps]))
        assert.ok(position(l,[k,...steps]).won)
      }
    }
    if(fits.length>1)ties++
  }
  assert.ok(ties>0)
})

test('different feasible passing orders close exactly on the chosen routes, hands and labels',()=>{
  for(const n of [2,3,4])for(let seed=0;seed<12;seed++){
    const l=generate('passing',seed,String(n))
    const moves=[]
    for(let i=0;i<4*n;i++){
      const p=position(l,moves)
      if(i%n){
        const copy=moves.slice()
        assert.ok(move(l,copy,moves.at(-1)))
        assert.deepEqual(copy,moves)
      }
      assert.equal(move(l,moves,p.actions.at(-1)),undefined)
    }
    assert.ok(validMoves(l,moves))
    const p=position(l,moves),scene=compile(puzzleScore(p.score))
    assert.ok(p.won)
    for(const counts of p.left)assert.deepEqual(counts,Array(n).fill(0))
    const flights=scene.props.flatMap(prop=>prop.flights)
    const hand=(i,t)=>'ABCD'[i]+(t%2?'R':'L')
    for(const t of range(scene.period/36)){
      const row=flights.filter(f=>f.at===36*t)
      assert.equal(row.length,n)
      for(const i of range(n)){
        const flight=row.find(f=>f.from===hand(i,t))
        assert.equal(flight.to,hand(moves[t%4*n+i]-1,t+3))
        assert.equal(flight.duration,90)
      }
    }
  }
})

test('every Sudoku line in a batch can be imported as five balls',()=>{
  for(const seed of range(25)){
    const {cells}=generate('sudoku',seed)
    for(let i=0;i<81;i+=9){
      const scene=compile(puzzleScore('#siteswap='+cells.slice(i,i+9).join('')))
      assert.equal(scene.props.length,5)
    }
  }
})

test('passing imports provide concise editable coordinates',()=>{
  const text=puzzleScore('#passing=0123.1302.1302.3102')
  assert.doesNotMatch(text,/\.\d{4,}/)
})
