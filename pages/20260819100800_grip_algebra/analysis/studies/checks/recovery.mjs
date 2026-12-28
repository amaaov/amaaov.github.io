import {prove,count} from './prove.mjs'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {recoveries,recoveryScore} from '../../../../../demo/gravilator/recovery-examples.mjs'
import {pose,observe,flightPoint} from '../../../../../demo/gravilator/model.mjs'
import {choices} from '../../../../../demo/gravilator/space/properties.mjs'
import assert from 'node:assert/strict'

// Universal over real-valued positions and times. The flight velocity is
// the chord velocity plus half the gravitational loss in the vertical axis.
const flight='(and (> T 0) (> g 0) (= (* v T) (+ (- b a) (* 0.5 g T T))))'
prove('ballistic landing','a b v T g',flight,'(= (+ a (* v T) (* (- 0.5) g T T)) b)')
prove('incoming velocity','a b v T g',flight,'(= (* (- v (* g T)) T) (- b a (* 0.5 g T T)))')
prove('spring bounce above base','s t g','(and (> g 0) (> s 0) (>= t 0) (< (* g t) (* 2 s)))',
  '(>= (* t (- s (* 0.5 g t))) 0)')
prove('strict energy loss on rebound','s','(> s 0)','(< (* 0.36 s 0.36 s) (* s s))')
prove('viscous layer entry','g h v w t',
  '(and (> g 0) (> w 0) (> v w) (= (* w w) (- (* v v) (* 2 g h))) (= (* t (+ v w)) (* 2 h)))',
  '(= (- (* v t) (* 0.5 g t t)) h)')
prove('viscous downward speed stays positive','g k w e',
  '(and (> k 0) (> g 0) (> w 0) (<= 0 e 1))','(> (+ (* g (- 1 e)) (* k w e)) 0)')
prove('two-ball hand offsets stay separated','u','(<= 0 u 1)',
  '(> (- (* 0.12 u) (* (- 0.12) (- 1 u))) 0.112)')

// Until 187 ms after A launches, depth separates it from the foot toss.
// Over the rest of the overlap, A lies above C. Catch edits are independent.
const domain='(and (<= 9 g 10) (<= 1.15 ly 1.21) (<= 1.15 ry 1.21) (<= (- 0.48) lz (- 0.42)) (<= (- 0.48) rz (- 0.42)))'
const chord=(a,b,u)=>'(+ '+a+' (* (- '+b+' '+a+') 1.25 '+u+'))'
const az=chord('(- 0.38)','rz','t'),cz=chord('(- 0.78)','lz','(+ t 0.4)')
const ay=chord('1.18','ry','t'),cy=chord('0.45','ly','(+ t 0.4)')
prove('early separation in depth','t g ly ry lz rz','(and '+domain+' (<= 0 t 0.187))','(> (- '+az+' '+cz+') 0.112)')
prove('late separation in height','t g ly ry lz rz','(and '+domain+' (<= 0.187 t 0.4))',
  '(> (+ (- '+ay+' '+cy+') (* 0.5 g (- (* t (- 0.8 t)) (* (+ t 0.4) (- 0.4 t))))) 0.112)')
console.log(count+' exact recovery properties')

let cases=0
for(const [mode] of recoveries)for(const floor of choices.floor)for(const g of [9,9.81,10]){
  const s=compile(recoveryScore(mode,floor).code.replace('duration:', 'gravity: '+g+', duration:'))
  const trace=observe(s)
  for(const [i,p] of s.props.entries()){
    const pick=[580,600,mode==='foot'?775:665][i]
    for(let t=240+i*40;t<pick;t++)assert.equal(pose(s,p,t).held,null)
    assert.equal(pose(s,p,495).support,'floor')
    assert.equal(pose(s,p,pick).held,mode==='foot'&&i===2?'R foot':'LRL'[i])
    for(const f of p.flights)for(let k=0;k<f.duration;k++){
      const tick=(f.at+k)%s.period
      const position=flightPoint(s,f,k/f.duration,tick)
      assert.ok(position[1]>=p.options.radius-1e-10)
      assert.ok(position.every((x,j)=>Math.abs(x-pose(s,p,tick).position[j])<1e-9))
    }
  }
  assert.equal(trace.signs[495],'α')
  assert.equal(trace.signs[790],'κ')
  cases++
}
console.log(cases+' recovery schedules checked')
