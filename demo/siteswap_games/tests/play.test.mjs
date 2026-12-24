import test from 'node:test'
import assert from 'node:assert/strict'
import {generate} from '../levels.mjs'
import {choices,deduction} from '../sudoku.mjs'
import {booking,advance,trace,swap,paths} from '../states.mjs'
import {position} from '../play.mjs'
import {puzzleScore} from '../../gravilator/puzzle.mjs'
import {compile} from '../../gravilator/compiler.mjs'
import {siteswapIsValid} from '../../../pages/20260819100800_grip_algebra/siteswap.js'

test('old seeds, new phase locks and mixed gates',()=>{
  assert.deepEqual(generate('labyrinth',23).gates.map(g=>g.word),['645','642','753','55500'])
  assert.deepEqual(generate('sudoku',23).givens,[0,3,9,13,15,16,20,23,24,25,27,29,32,39,42,46,47,50,52,58,62,63,69,70,73,76,80])
  for(const mode of ['phase','mixed'])for(let seed=0;seed<100;seed++){
    const gates=generate('labyrinth',seed,mode).gates.filter(g=>g.state!=null)
    assert.equal(gates.length,mode==='phase'?4:2)
    for(const g of gates){
      assert.equal(new Set(g.words).size,3)
      assert.ok(g.words.every(w=>siteswapIsValid(w)&&(g.word+g.word).includes(w)))
      assert.deepEqual(g.words.filter(w=>!trace(g.state,w)),[g.word])
    }
  }
})

test('Sudoku hints justify forced moves and flag mistakes before reasoning',()=>{
  for(const mode of ['easy','classic','expert'])for(let seed=0;seed<20;seed++){
    const l=generate('sudoku',seed,mode)
    const a=l.cells.map((v,i)=>l.givens.includes(i)?v:null)
    if(mode!=='classic')assert.equal(l.givens.length,mode==='easy'?42:18)
    while(a.includes(null)){
      const {i,value,reason}=deduction(l,a,0)
      assert.deepEqual(choices(a,i),[value])
      assert.match(reason,/landing|row|column|box/i)
      a[i]=value
    }
    assert.deepEqual(a,l.cells)
    const i=a.findIndex((v,i)=>!l.givens.includes(i))
    a[i]=a[i]%9+1
    assert.equal(deduction(l,a,0).mistake,true)
  }
})

test('known transitions, legal ties, swaps, cuts and ambiguity',()=>{
  assert.equal(booking('531'),7)
  assert.equal(advance(advance(7,4),5),21)
  assert.equal(advance(7,1),null)
  assert.equal(swap(swap('333',1),2),'441')
  assert.equal(swap('033',1),null)
  assert.equal(swap('393',1),null)
  assert.equal(paths(7,5).size,10)
  const cut={kind:'orbit',word:'561',target:2}
  for(const moves of [[1,3],[2]])assert.ok(position(cut,moves).won)
  assert.ok(!position(cut,[1]).won)
  assert.equal(trace(booking('3377'),'33'),null)
  assert.match(trace(booking('3737'),'33'),/2/)
})

for(const kind of ['bridge','ladder','orbit','observer','passing','relay']){
  test(kind+' seeded challenges finish through legal steps and compile in Gravilator',()=>{
    const seen=new Set()
    for(let seed=0;seed<48;seed++){
      const mode=['passing','relay'].includes(kind)?String(2+seed%3):undefined
      const l=generate(kind,seed,mode)
      assert.deepEqual(l,generate(kind,seed,mode))
      seen.add(JSON.stringify(l))
      const moves=[]
      let p=position(l,moves)
      assert.ok(!p.won)
      while(!p.won){
        assert.ok(moves.length<30)
        assert.ok(p.actions.includes(p.hint),JSON.stringify({l,moves,p}))
        moves.push(p.hint)
        p=position(l,moves)
      }
      if(kind==='bridge'||kind==='ladder')assert.equal(moves.length,l.limit)
      if(kind==='observer')assert.equal(moves.at(-1),l.answer)
      const scene=compile(puzzleScore(p.score))
      if(mode){
        assert.equal(scene.props.length,3*Number(mode))
        assert.ok(scene.props.every(prop=>prop.flights.length))
      }else assert.ok(siteswapIsValid(p.score.split('=')[1]))
    }
    assert.ok(seen.size>=8)
  })
}

test('invalid game links cannot load arbitrary scenes',()=>{
  for(const hash of ['#passing=01.01.01.11','#passing=00','#siteswap=432','#siteswap=999','#siteswap=eval(1)'])
    assert.throws(()=>puzzleScore(hash))
  assert.equal(puzzleScore('#unrelated'),null)
})

test('transition gates have three legal routes with different destinations and one closed export',()=>{
  for(const mode of ['transition','mixed'])for(let seed=0;seed<40;seed++){
    const gates=generate('labyrinth',seed,mode).gates.filter(g=>g.target!=null)
    assert.equal(gates.length,mode==='mixed'?1:4)
    for(const g of gates){
      const ends=g.words.map(w=>{
        assert.equal(trace(g.start,w),null)
        return [...w].reduce((s,d)=>advance(s,Number(d)),g.start)
      })
      assert.equal(new Set(ends).size,3)
      assert.equal(ends[g.words.indexOf(g.word)],g.target)
      assert.ok(g.loop.startsWith(g.word))
      assert.ok(siteswapIsValid(g.loop))
    }
  }
})

test('height seven bridges include the whole graph and both shortest legs fit a link',()=>{
  for(const i of paths(7,7).keys())for(const [j,out] of paths(i,7)){
    if(out.length<2)continue
    const word=out.concat(paths(j,7).get(i)).join('')
    assert.equal(compile(puzzleScore('#siteswap='+word)).props.length,3)
  }
})

test('Observer recovers both Q40 and Q43 and checks the actual sample against each candidate',()=>{
  let found=false
  for(const mode of ['queue','grip','count'])for(let seed=0;seed<100;seed++){
    const l=generate('observer',seed,mode),p=position(l,[])
    const [a,b]=l.pair
    if(mode==='queue'){
      assert.notEqual(!!trace(booking(a.word),l.probe,3),!!trace(booking(b.word),l.probe,3))
      if([a.word,b.word].sort().join()==='3377,3737'){
        for(const candidate of [a,b]){
          assert.equal(trace(booking(candidate.word),'3',3),null)
          for(const d of '4567')assert.ok(trace(booking(candidate.word),d,3))
        }
        assert.equal(l.probe,'33')
        found=true
      }
    }
    if(mode==='count')assert.deepEqual(a.counts,[3,2,3,2,3,2])
    if(mode==='grip'){
      assert.notDeepEqual(a.counts,b.counts)
      const solved=position(l,[p.hint])
      const scene=compile(puzzleScore(solved.score))
      const beat=2*Math.round(50/3.5)
      const n=scene.props.flatMap(prop=>prop.flights).length
      assert.equal(n*beat*p.actual.word.length,scene.period*(p.actual.word.length-Number(p.actual.hold)))
    }else assert.equal(p.hint,3)
  }
  assert.ok(found)
})
