# frozen_string_literal: true

require_relative "theorems"
require_relative "reed_laws"

module FieldProof
  module_function

  SOURCE = File.expand_path("../../../demo/sewing_patterns/field-laws.mjs", __dir__)

  def check(source = File.read(SOURCE))
    puts source
    MixProof.check(ReedLaws.definitions(source)) do
      MixProof.query "four-path-loss", "a b c d", "true", <<~CLAIM
        (= (+ (sq (scatter a b c d)) (sq (scatter a (- b) c (- d)))
              (sq (scatter a b (- c) (- d))) (sq (scatter a (- b) (- c) d)))
           (* 0.7396 (+ (sq a) (sq b) (sq c) (sq d))))
      CLAIM
      MixProof.query "damping", "x y w", "(<= 0 w 1)",
        "(<= (sq (blend x y w)) (blend (sq x) (sq y) w))"
      MixProof.query "modal-decay", "x y c s r", "(and (= (+ (sq c) (sq s)) 1) (< 0 r 1))",
        "(= (+ (sq (modalStep (- (* c x) (* s y)) 0 r)) (sq (* r (+ (* s x) (* c y)))))
            (* (sq r) (+ (sq x) (sq y))))"
      MixProof.query "envelope", "x y w", "(and (<= 0 x 1) (<= 0 y 1) (<= 0 w 1))",
        "(<= 0 (blend x y w) 1)"
      MixProof.query "breath", "e f b m", "(and (<= 0 e f 1) (<= 0 b 1) (<= (- 1) m 1))",
        "(and (<= 0.22 (breathe f b m) (breathe e b m) 1.2) (= 1 (breathe e 0 m)))"
      MixProof.query "stereo", "x y w", "(<= 0 w 1)",
        "(and (= (+ (spread x y w) (spread y x w)) (+ x y))
              (= (- (spread x y w) (spread y x w)) (* w (- x y))))"
      MixProof.query "return-limit", "x y w g",
        "(and (<= (- 0.45) x 0.45) (<= (- 0.45) y 0.45) (<= 0 w 1) (<= 0 g 1))",
        "(<= (- 0.45) (* g (spread x y w)) 0.45)"
      MixProof.query "pitch-pair", "m", "(<= (- 1) m 1)",
        "(and (= (+ (travelTime 1 m) (travelTime (- 1) m)) 0.044)
              (<= 0.018 (travelTime 1 m) 0.026))"
      MixProof.query "grain-index", "l s u n r",
        "(and (>= r 8000) (<= 0.23 l 1.05) (<= (- 0.49) s 0.51)
              (<= 0 u 1) (<= (- (* 0.18 r) 0.5) n (+ (* 0.18 r) 0.5)))",
        "(< 1 (+ (* l r) (* s u n)) (- (* 1.5 r) 1))"
      MixProof.query "snapshot", "s", "(>= s 0)",
        "(and (peakScaleDefined s) (<= 0 (peakScale s) 1)
              (<= 0 (* s (peakScale s)) 0.12)
              (= (* s (peakScale s)) (ite (> s 0.12) 0.12 s)))"
    end
  end
end

FieldProof.check if __FILE__ == $PROGRAM_NAME
