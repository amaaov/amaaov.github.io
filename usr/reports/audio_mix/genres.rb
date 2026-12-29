# frozen_string_literal: true

require_relative "theorems"
require_relative "reed_laws"

source = File.read(File.expand_path("../../../demo/sewing_patterns/genre-laws.mjs", __dir__))
puts source
MixProof.check(ReedLaws.definitions(source)) do
  MixProof.query "reed-clock", "t r", "(and (<= 100 r 150) (<= 0 t) (< t (* 4 r)))",
    "(and (clockBeatDefined t r) (<= 0 (clockBeat t r)) (< (clockBeat t r) 4)
      (= (- (clockBeat (+ t 100) r) (clockBeat t r)) (/ 100 r)))"
  # One pulse is 42000 ticks. An offset strictly less than a pulse must
  # fit even the shortest generated bar. The next offset is the remainder.
  MixProof.query "variable-reed", "b r p t",
    "(and (<= (/ 8 7) b 6) (<= 100 r 150) (<= 0 p) (< p 42000)
          (<= p t) (< t (* 420 b r)))",
    "(and (< p (* 420 b r)) (clockBeatDefined (/ t 420) r)
          (<= 0 (clockBeat (/ t 420) r)) (< (clockBeat (/ t 420) r) b)
          (= (- (clockBeat (/ (+ t 42000) 420) r) (clockBeat (/ t 420) r)) (/ 100 r))
          (=> (>= (+ t 42000) (* 420 b r))
              (and (<= 0 (- (+ t 42000) (* 420 b r)))
                   (< (- (+ t 42000) (* 420 b r)) 42000))))"
  MixProof.query "exchange-gesture", "t s u a",
    "(and (>= t 0) (> s 0) (<= 0 u 1) (<= 0 a 1))",
    "(and (<= t (+ t (* s (gesture 0 u a)))) (< (+ t (* s (gesture 0 u a))) (+ t s)))"
  MixProof.query "quarter-tones", "p s m", "(and (<= 29 p 89) (= (* s s) 1) (<= 0 m 1))",
    "(and (<= 28 (inflect p s m) 90) (= (- (inflect p s 1) p) (* 0.5 s))
      (= (inflect p s 0) p) (<= (- 0.5) (- (inflect p s m) p) 0.5))"
  MixProof.query "free-entrance", "t u a", "(and (<= 0 t 0.75) (<= 0 u 1) (<= 0 a 1))",
    "(and (<= t (gesture t u a) 0.95) (= (gesture t u 0) t))"
  MixProof.query "texture", "p c n x y",
    "(and (<= (- 1) p 1) (<= (- 1) c 1) (<= (- 1) n 1) (<= 0 x 1) (<= 0 y 1))",
    "(and (<= (- 1) (texture p c n x y) 1)
      (= (texture p c n 0 0) p) (= (texture p c n 1 y) n) (= (texture p c n 0 1) c)
      (= (texture 1 0 0 x y) (* (- 1 x) (- 1 y))) (= (texture 0 1 0 x y) (* (- 1 x) y))
      (= (texture 0 0 1 x y) x))"
  MixProof.query "distance-order", "a b", "(and (<= 0 a) (<= 0 b))",
    "(= (< a b) (< (* a a) (* b b)))"
  MixProof.query "tag-overlap", "a b j", "(and (> a 0) (> b 0) (<= 0 j a) (<= j b))",
    "(and (> (- (+ a b) j) 0) (<= 0 (/ j (- (+ a b) j)) 1))"
  MixProof.query "grouped-rarity", "x y z a b", "(and (<= 0 x 1) (<= 0 y 1) (<= 0 z 1) (<= 0 a 1) (<= 0 b 1))",
    "(let ((r (/ (+ x y z) 3))) (and (<= 0 (/ (+ r a) 2) 1) (<= 0 (/ (+ r a b) 3) 1)))"
  MixProof.query "agreement", "l h k", "(and (<= 0 l h 1) (<= 2 k 3))",
    "(let ((c (* (/ k 3) (- 1 (- h l))))) (and (<= 0 c (/ k 3) 1) (= (= c 1) (and (= k 3) (= h l)))))"
  MixProof.query "leave-one-group", "x y z", "(and (<= 0 x 1) (<= 0 y 1) (<= 0 z 1))",
    "(<= (/ (- 1) 3) (- (/ (+ x y z) 3) (/ (+ x y) 2)) (/ 1 3))"
end
