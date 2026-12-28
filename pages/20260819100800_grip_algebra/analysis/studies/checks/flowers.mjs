import assert from 'node:assert/strict'
import {prove,count} from './prove.mjs'
import {separate} from '../../../../../demo/gravilator/clearance.mjs'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {flower} from '../../../../../demo/gravilator/generate/petals.mjs'

// The original 600 grid-unit test admitted an overspeed after rounding.
// The distance error is at most the sum of the two rounding errors.
prove('original speed guard','a b','(and (>= a (- 0.5)) (< a 0.5) (>= b 599.5) (< b 600.5))',
  '(<= (- b a) 600)','sat')
prove('rounding to the nearest grid point','x y z',
  '(and (<= (* x x) 0.25) (<= (* y y) 0.25) (<= (* z z) 0.25))',
  '(< (+ (* x x) (* y y) (* z z)) 1)')
prove('padded speed limit','a b d','(and (< a 1) (< b 1) (<= d 598))','(< (+ d a b) 600)')
prove('padded radius in grid units','r rounded e','(and (>= rounded r) (< e 1))','(< (+ r e) (+ rounded 1))')

// Linear interpolation preserves every supporting half-space. Apply
// twice (along the link, then in time) to its four endpoint projections.
prove('convex projection bound','a b k t','(and (<= a k) (<= b k) (<= 0 t) (<= t 1))',
  '(<= (+ (* (- 1 t) a) (* t b)) k)')
prove('opposite projections exclude overlap','lo hi x y a b k',
  '(and (> (- lo hi) (* (+ a b) k)) (>= x (- lo (* a k))) (<= y (+ hi (* b k))))','(> x y)')
prove('projection bound via Lagrange identity','a b c x y z','true',
  '(= (- (* (+ (* a a) (* b b) (* c c)) (+ (* x x) (* y y) (* z z))) (^ (+ (* a x) (* b y) (* c z)) 2)) (+ (^ (- (* a y) (* b x)) 2) (^ (- (* a z) (* c x)) 2) (^ (- (* b z) (* c y)) 2)))')
prove('integer norm ceiling','r k q d','(and (> k 0) (>= r 0) (>= (* k k) q) (<= (* d d) (* q r r)))',
  '(<= d (* k r))')
prove('elbow height exists for guarded reach','d','(and (>= d 0.1) (<= d 0.695))',
  '(> (- (* 0.35 0.35) (* 0.25 d d)) 0)')
prove('two links with perpendicular bend','d h dot',
  '(and (= dot 0) (= (* h h) (- (* 0.35 0.35) (* 0.25 d d))))',
  '(and (= (+ (* 0.25 d d) (* h h) dot) 0.1225) (= (- (+ (* 0.25 d d) (* h h)) dot) 0.1225))')

// Signed alignment count in turns. The two hands share a normalized
// phase, with no divisibility assumption on their respective counts.
prove('relative turns','s h n','(and (= (* s s) 1) (= (* h h) 1) (<= 2 n) (<= n 8))',
  '(= (^ (- (* h (+ 1 (* s n))) h) 2) (* n n))')
const blend='(* (^ u 4) (+ 35 (* u (+ (- 84) (* u (- 70 (* 20 u)))))))'
const slope='(* 140 (^ u 3) (^ (- 1 u) 3))'
const curve='(* 420 (^ u 2) (^ (- 1 u) 2) (- 1 (* 2 u)))'
prove('rate stays between rest and cruise','u','(and (>= u 0) (<= u 1))',
  '(and (>= '+blend+' 0) (<= '+blend+' 1) (>= '+slope+' 0))')
prove('radial bounds','a b w','(and (<= 0 w) (<= w 1) (<= a b))',
  '(and (<= a (+ a (* w (- b a)))) (<= (+ a (* w (- b a))) b))')
prove('three flat derivatives at each knot','u','(or (= u 0) (= u 1))',
  '(and (= '+blend+' u) (= '+slope+' 0) (= '+curve+' 0) (= (* 840 u (- 1 u) (+ 1 (* (- 5) u) (* 5 u u))) 0))')
prove('shared cruise and ramp duration','t r','(and (> r 0) (> t (* 2 r)))',
  '(= (+ (/ r 2) (- t (* 2 r)) (/ r 2)) (- t r))')
prove('taut cord and force balance','x y z t l',
  '(and (> t 0) (> l 0) (= (+ (* x x) (* y y) (* z z)) (* t t)))',
  '(and (= (+ (^ (* l x) 2) (^ (* l y) 2) (^ (* l z) 2)) (* l l t t)) (= (* t (/ x t)) x))')
prove('rigid grip moment component','i alpha x y fx fy c',
  '(= c (+ (* i alpha) (- (* x fy) (* y fx))))','(= (+ c (- (* y fx) (* x fy))) (* i alpha))')

// Differentiate a polynomial mechanically by monomials. Coefficients
// come from the integrated ramp in driveTime, in ascending degree.
let coefficients=[0,0,0,0,0,7,-14,10,-2.5]
for(const derivative of [blend,slope,curve,'(* 840 u (- 1 u) (+ 1 (* (- 5) u) (* 5 u u)))']){
  coefficients=coefficients.slice(1).map((c,i)=>c*(i+1))
  const polynomial=coefficients.reduceRight((s,c)=>'(+ '+(c<0?'(- '+(-c)+')':c)+' (* u '+s+'))','0')
  prove('ramp derivative '+coefficients.length,'u','true','(= '+polynomial+' '+derivative+')')
}

// Product rule on each projected coordinate. The moving unit radius
// has derivative w*tangent. The tangent has derivative -w*radius.
// The depth term z is a sine whose angular derivative is dz.
const rates={r:'v',v:'a',n:'(* w m)',m:'(- (* w n))',w:'alpha',z:'(* w dz)',dz:'(- (* w z))'}
const derivative=terms=>terms.flatMap(term=>term.map((_,i)=>term.map((x,j)=>i===j?rates[x]:x)))
const sum=terms=>'(+ '+terms.map(t=>'(* '+t.join(' ')+')').join(' ')+')'
const vars='r v a n m w alpha z dz'
const velocity=derivative([['r','n'],['z']])
prove('3D velocity',vars,'true','(= '+sum(velocity)+' (+ (* v n) (* w r m) (* w dz)))')
// Differentiate again in the rotating basis after factoring w.
const accel=sum(derivative([['v','n'],['w','r','m'],['w','dz']]))
prove('3D acceleration including radial and depth terms',vars,'true',
  '(= '+accel+' (+ (* (- a (* w w r)) n) (* (+ (* alpha r) (* 2 w v)) m) (- (* alpha dz) (* w w z))))')
prove('clock chain rule','d dd w alpha v a','(and (= v (* d w)) (= a (+ (* (* dd w) w) (* d alpha))))',
  '(and (= v (* w d)) (= a (+ (* dd (^ w 2)) (* alpha d))))')
prove('two signed rhythms close at a shared endpoint','a b h i p q',
  '(and (= (* i i) 1) (= (* h h) 1) (= p (* h (+ 1 a))) (= q (* i (+ 1 b))))',
  '(and (= (- p h) (* h a)) (= (- q i) (* i b)))')
// Scene editing and generation use the same metre and phase conventions.
prove('cm conversion preserves radii and order','x y','(and (<= 1 x) (<= x y) (<= y 30))',
  '(and (<= 0.01 (/ x 100)) (<= (/ x 100) (/ y 100)) (<= (/ y 100) 0.3))')
prove('mirrored anchor spacing','x y s h','(and (> x 0) (> (+ x s) 0))',
  '(and (= (- (+ x s) (- (- x) s)) (* 2 (+ x s))) (= (- (+ y h) y) h))')
prove('left and right are a bijection for two occupied grips','x y',
  '(and (or (= x 0) (= x 1)) (or (= y 0) (= y 1)) (distinct x y))','(= (+ x y) 1)')
prove('two-hand torso blend lies between the inputs','a b','(<= a b)',
  '(and (<= a (/ (+ a b) 2)) (<= (/ (+ a b) 2) b))')
prove('duration bounds the fast prop','f t n','(and (>= f n) (>= n 1) (>= t (* 28 f)))',
  '(>= (/ t 100) (* 0.28 n))')
console.log(count+' exact real-arithmetic properties and one reproduced counterexample')

// Finite implementation check, separate from the real-number proofs.
// Enumerate every ordered pair of counts and senses using one fixed
// front-plane club/ring fixture. No skipped combinations or rejected rows.
let rows=0
for(let n=2;n<=8;n++)for(let m=2;m<=8;m++)
  for(const a of ['antispin','inspin'])for(const b of ['antispin','inspin']){
    const hand=(kind,petals,spin)=>({kind,petals,spin,radii:Array.from({length:petals},(_,k)=>k%2?0.07:0.1)})
    const draw=flower({...hand('club',n,a),left:hand('ring',m,b),wave:0.02,plane:'front'},()=>0)
    const s=compile(draw.code)
    assert.equal(s.motors.size,2)
    for(const [id,k,sense] of [['R',n,a],['L',m,b]]){
      const o=s.circles.get(id),p=s.motors.get(id)
      assert.equal(o.radii.length,k)
      assert.equal(p.options.turns/o.turns-1,sense==='inspin'?k:-k)
      const start=p.driven(0),end=p.driven(s.period)
      for(const field of ['handle','position','force','couple'])
        assert.ok(start[field].every((v,i)=>Math.abs(v-end[field][i])<1e-8))
    }
    rows++
  }
assert.equal(rows,196)
console.log(rows+' compiled rhythm combinations')

// Exhaust the actual sweep predicate on a bounded one-dimensional grid.
// The convex hulls separate exactly when the two padded intervals do.
const grid=Array.from({length:9},(_,i)=>i-4)
const ball=x=>({a:[x,0,0],b:[x,0,0],r:1})
let cases=0
for(const x of grid)for(const y of grid)for(const u of grid)for(const v of grid){
  const gap=Math.max(Math.min(x,u)-Math.max(y,v),Math.min(y,v)-Math.max(x,u))
  assert.equal(separate(ball(x),ball(y),ball(u),ball(v)),gap>2)
  cases++
}
console.log(cases+' bounded swept-sphere decisions')
