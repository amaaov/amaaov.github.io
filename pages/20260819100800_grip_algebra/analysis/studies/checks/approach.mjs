import {prove,count} from './prove.mjs'
import assert from 'node:assert/strict'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {handAt,pose} from '../../../../../demo/gravilator/model.mjs'
import {bodyTurns} from '../../../../../demo/gravilator/turn-examples.mjs'
import {gestures,handStudy} from '../../../../../demo/gravilator/hand-examples.mjs'

// Scalar normalized bases. For width T the velocity term is T f(d/T),
// and the acceleration correction is T² g(d/T). Differentiate coefficients
// to check joins, including at the boundary between the last and first key.
const polynomial=c=>c.reduceRight((s,k)=>'(+ '+(k<0?'(- '+(-k)+')':k)+' (* x '+s+'))','0')
const derivative=c=>c.slice(1).map((v,i)=>v*(i+1))
const f=[0,1,0,-6,8,-3],g=[0,0,1,-3,3,-1]
for(const [basis,expression,jet] of [
  [f,'(* x (^ (- 1 x) 3) (+ 1 (* 3 x)))',[0,1,0]],
  [g,'(* (^ x 2) (^ (- 1 x) 3))',[0,0,2]]
]){
  let p=basis
  prove('basis expansion','x','true','(= '+polynomial(p)+' '+expression+')')
  for(const initial of jet){
    prove('jet at contact','x','(= x 0)','(= '+polynomial(p)+' '+initial+')')
    prove('jet at support boundary','x','(= x 1)','(= '+polynomial(p)+' 0)')
    p=derivative(p)
  }
}
prove('common acceleration across adjacent keys','a b t l r',
  '(and (= l (/ (- t a) 2)) (= r (/ (- t b) 2)))',
  '(= (+ a (* 2 l)) (+ b (* 2 r)))')
// For either signed span h, constrain the second interior control.
// Normalize the two control offsets by reflecting a descending span.
prove('harmonic slope respects both secants','a b v',
  '(and (> a 0) (> b 0) (= (* (+ a b) v) (* 2 a b)))',
  '(and (> v 0) (< v (* 2 a)) (< v (* 2 b)))')
prove('zero acceleration feasible on each side','d u',
  '(and (>= d 0) (>= u 0) (<= u (* 2 d)))',
  '(and (<= 0 (/ u 5)) (<= (/ u 5) d) (<= 0 (/ (* 2 u) 5)) (<= (/ (* 2 u) 5) d))')
prove('bounded second control','lo hi h v a',
  '(and (<= (* 20 lo) (+ (* 8 h v) (* h h a))) (<= (+ (* 8 h v) (* h h a)) (* 20 hi)))',
  '(and (<= lo (+ (* 0.4 h v) (* 0.05 h h a))) (<= (+ (* 0.4 h v) (* 0.05 h h a)) hi))')
prove('convex hull under one de Casteljau step','a b x lo hi',
  '(and (<= 0 x) (<= x 1) (<= lo a) (<= a hi) (<= lo b) (<= b hi))',
  '(and (<= lo (+ (* (- 1 x) a) (* x b))) (<= (+ (* (- 1 x) a) (* x b)) hi))')
prove('contact slope includes the incoming speed','v w s','(= (* s s) 1)',
  '(= (+ v (* s s (- w v))) w)')
prove('bounded reach search terminates','w','(> w 9)',
  '(and (< (ite (< (- w 2) 9) 9 (- w 2)) w) (>= (ite (< (- w 2) 9) 9 (- w 2)) 9))')

// The isolated correction has integrated squared jerk C Δv² / T³.
// This statement does not extend to an arbitrary sum of overlapping motions.
const third=derivative(derivative(derivative(f)))
const integral=third.flatMap((x,i)=>third.map((y,j)=>'(/ '+polynomial([x*y])+' '+(1+i+j)+')'))
prove('jerk integral constant','x','true','(= (+ '+integral.join(' ')+') 192)')
prove('longer support decreases correction energy','u v d','(and (> u 0) (> v u) (distinct d 0))',
  '(< (* 192 d d (^ u 3)) (* 192 d d (^ v 3)))')
console.log(count+' exact approach properties')

// Enumerate the two modes on each built-in score. Every throw and catch
// anchor must stay fixed when the preparation time changes.
let cases=0
function compare(a,b){
  const before=compile(a),after=compile(b)
  assert.equal(before.period,after.period)
  const same=(x,y)=>assert.ok(x.every((v,i)=>Math.abs(v-y[i])<1e-8))
  for(const [i,p] of before.props.entries())for(const f of p.flights){
    for(const [id,t] of [[f.from,f.at],[f.to,(f.at+f.duration)%before.period]])
      same(handAt(before,id,t),handAt(after,id,t))
    const t=(f.at+f.duration/2)%before.period
    same(pose(before,p,t).position,pose(after,after.props[i],t).position)
  }
  cases++
}
for(const name of gestures.keys())if(name!=='Three-beat poi weave')
  for(const beat of [38,40,42,44,46])for(const mirror of [true,false])
    compare(handStudy(name,beat,mirror).code,handStudy(name,beat,mirror,'late').code)
for(const {code} of bodyTurns)compare(code,code.replace('duration:', 'approach: "late", duration:'))
console.log(cases+' paired scores checked at contact and mid-flight')
