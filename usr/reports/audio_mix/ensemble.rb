# frozen_string_literal: true

require_relative "theorems"
require_relative "reed_laws"

module EnsembleProof
  module_function

  SOURCE = File.expand_path("../../../demo/sewing_patterns/ensemble-laws.mjs", __dir__)

  def query(...) = MixProof.query(...)

  def units(vars)
    "(and #{vars.split.map { |x| "(<= 0 #{x} 1)" }.join(' ')})"
  end

  def check(source = File.read(SOURCE))
    definitions = ReedLaws.definitions(source)
    puts source
    MixProof.check(definitions) do
      composition
      conversation
      materials
      spatial
    end
  end

  def composition
    query "loop-range", "x d", "(and (<= 0 x 1) (>= d 0))",
      "(and (loopSecondsDefined x d) (<= 10 (loopSeconds x d) 120))"
    query "loop-density", "x d h", "(and (<= 0.125 x 1) (<= 0 d) (< d h))",
      "(< (loopSeconds x h) (loopSeconds x d))"
    query "stroke-gain", "t h e", "(and (<= 0 t h) (<= 0 e 1))",
      "(and (<= 0.7 (strokeGain t e) (strokeGain h e) 1)
            (= (strokeGain t 0) 1) (=> (>= t 0.15) (= (strokeGain t e) 1)))"
    query "memory", "x y", units("x y"),
      "(and (followDefined x y) (<= 0 (follow x y) 1) (<= (- 0.25) (- (follow x y) x) 0.25)
            (= (- (follow x y) y) (* 0.75 (- x y))))"
    query "energy-pressure", "e t d", units("e t d"), "(<= 0 (pressure e t d) 1)"
    query "harmonic-cost", "m t r c",
      "(and #{units('m c')} (<= (- 1) t 1) (<= 0 r 1.25))",
      "(<= 0 (motionCost m t r c) 5.25)"
    query "prefer-common", "m t r c h", "(< c h)",
      "(< (motionCost m t r h) (motionCost m t r c))"
    query "subdivision", "x h r", "(and (<= 0 x 0.5) (<= 0 h 0.75) (<= 0 r 1))",
      "(<= 0 (shiftBeat x h r) 0.75)"
    query "pulse-slots", "n i x y k",
      "(and (<= 3 n 7) (<= 0 i) (<= i (- n 2)) (<= 0 k) (< k n)
            (<= (* n x) (+ (* 16 i) k)) (< (+ (* 16 i) k) (* n (+ x 1)))
            (<= (* n y) (+ (* 16 (+ i 1)) k)) (< (+ (* 16 (+ i 1)) k) (* n (+ y 1))))",
      "(and (> (- y x) 1) (< y 16))"
    query "pulse-warp", "x y b a",
      "(and (> b 0) (<= 0 x y b) (<= (- 0.32) a 0.32))",
      "(and (warpDefined x b a) (= (warp 0 b a) 0) (= (warp b b a) b)
            (<= (* 0.68 (- y x)) (- (warp y b a) (warp x b a)) (* 1.32 (- y x))))"
  end

  def conversation
    query "phrase-floor", "x m", "(and (> x 0) (> m 0))",
      "(and (>= (phraseBars x m) m) (>= (phraseBars x m) x)
            (or (= (phraseBars x m) m) (= (phraseBars x m) x)))"
    [2, 4, 6].each do |bars|
      query "blend-#{bars}-bars", "x t", "(and (> x 0) (<= 60 t 180))",
        "(>= (* 3 240 (phraseBars x #{bars})) (* #{4 * bars} t))"
    end
    query "meter", "n d", "(and (> n 0) (> d 0))",
      "(and (barBeatsDefined n d) (> (barBeats n d) 0)
            (= (* d (barBeats n d)) (* 4 n)))"
    query "pulse-order", "b n i", "(and (> b 0) (>= n 1) (<= 0 i (- n 1)))",
      "(and (attackAtDefined i b n) (= (attackAt 0 b n) 0) (= (attackAt n b n) b)
            (<= 0 (attackAt i b n)) (< (attackAt i b n) (attackAt (+ i 1) b n))
            (<= (attackAt (+ i 1) b n) b)
            (= (* n (- (attackAt (+ i 1) b n) (attackAt i b n))) b))"
    query "crossing", "b n m i j", "(and (> b 0) (> n 0) (> m 0) (<= 0 i n) (<= 0 j m))",
      "(= (= (attackAt i b n) (attackAt j b m)) (= (* i m) (* j n)))"
    query "fractional-phase", "k p q i",
      "(and (<= 2 k 7) (<= 0 p 75) (<= 0 q 75) (<= 0 i (- k 1)))",
      "(let ((r (pulseTicks k p q)) (t (+ (* 100 i) p)))
         (and (<= 125 r 775) (<= 0 t) (< t r)
              (= (- (+ (* 100 k) p) r) q)))"
    query "phase-time", "b k p q",
      "(and (> b 0) (<= 2 k 7) (<= 0 p 75) (<= 0 q 75))",
      "(let ((r (pulseTicks k p q)))
         (and (attackAtDefined p b r)
              (= (* 100 (attackAt p b r)) (* p (attackAt 100 b r)))
              (= (* 100 (- (attackAt (+ (* 100 k) p) b r) b)) (* q (attackAt 100 b r)))))"
    query "pass-reserve", "s r b",
      "(and (>= r 0) (>= s 0) (>= (+ s (* 5 (+ r 1))) 13.5)
            (>= b (beatFloor s r)))",
      "(and (<= (beatFloor s r) 5) (>= (+ s b (* 5 r)) 13.5))"
    query "odd-fallback", "m f j",
      "(and (<= m 5) (>= f 1) (>= f (- m 0.5)) (or (= f 1) (< f (+ m 0.5)))
            (<= f j 5))",
      "(and (>= (barBeats (+ (* 2 j) 1) 8) m) (<= (barBeats (+ (* 2 j) 1) 8) 5.5))"
    query "exchange-time", "t r b",
      "(and (>= b 13.5) (or (and (= r 2) (<= 60 t 180)) (and (= r 1) (<= 58 t 84))))",
      "(>= (* 60 r b) (* 9 t))"
  end

  def materials
    query "fixed-fundamental", "b", "(>= b 0)",
      "(and (stringRatioDefined b 1) (= (stringRatio b 1) 1))"
    query "dispersion-law", "b n", "(and (>= b 0) (>= n 1))",
      "(and (stringRatioDefined b n)
            (= (* (+ 1 b) (- (stringRatio b n) 1)) (* b (- (sq n) 1))))"
    query "dispersion", "b c n", "(and (<= 0 b) (< b c) (> n 1))",
      "(and (stringRatioDefined b n) (stringRatioDefined c n)
            (<= 1 (stringRatio b n)) (< (stringRatio b n) (stringRatio c n)))"
    query "decay", "d e n", "(and (<= 0 d) (< d e) (<= e 1) (<= 1 n 6))",
      "(< 1 (dampingRate d n) (dampingRate e n))"
    query "metal-energy", "x y k", "(and (>= x 0) (>= y 0) (<= 0 k 0.12))",
      "(and (>= (transfer x y k) 0) (>= (transfer y x k) 0)
            (= (+ (transfer x y k) (transfer y x k)) (+ x y)))"
    query "contact-projection", "s u w c",
      "(and (>= u 0) (<= (- u) s u) (>= w 0) (<= (- 1) c 1))",
      "(<= (- (+ u w)) (+ s (* w c)) (+ u w))"
    query "mode-normalization", "s", "(>= s 0)",
      "(<= 0 (/ s (ite (> s 1) s 1)) 1)"
    query "spectrum-slope", "e d", units("e d"), "(<= 0.6 (rolloff e d) 2.9)"
  end

  def spatial
    query "weather", "x y", "(and (<= (- 1) x 1) (<= (- 1) y 1))",
      "(<= 0 (climate x y) 1)"
    query "early-reflection", "s d", units("s d"), "(<= 0.009 (wallTime s d) 0.056)"
    query "bin-product", "x y", "(and (>= x 0) (>= y 0))",
      "(<= 0 (* 2 x y) (+ (sq x) (sq y)))"
    query "spectral-cut", "d s v", units("d s v"),
      "(and (<= 0 (notch d s v) 6) (= (notch d 0 v) 0) (= (notch d s 0) 0)
            (= (notch 0 s v) 0))"
  end
end

EnsembleProof.check if __FILE__ == $PROGRAM_NAME
