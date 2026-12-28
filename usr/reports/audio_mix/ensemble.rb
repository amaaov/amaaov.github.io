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
      materials
      spatial
    end
  end

  def composition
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
