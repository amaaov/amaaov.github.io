# frozen_string_literal: true

require_relative "theorems"
require_relative "reed_laws"

module ReedProof
  module_function

  def query(...) = MixProof.query(...)

  def units(vars)
    "(and #{vars.split.map { |x| "(<= 0 #{x} 1)" }.join(' ')})"
  end

  def check(source = File.read(ReedLaws::SOURCE))
    definitions = ReedLaws.definitions(source)
    puts source
    MixProof.check(definitions) do
      controls
      reed
      resonator
    end
  end

  def controls
    query "clamp", "x", "true",
      "(and (<= 0 (unit x) 1) (=> (<= 0 x 1) (= x (unit x))))"
    query "interpolation", "x y t", "(<= 0 t 1)",
      "(and (= (blend x y t) (+ x (* t (- y x))))
            (<= (* (- (blend x y t) x) (- (blend x y t) y)) 0))"
    query "mix-peak", "x y t g u",
      "(and (<= (- 0.38) x 0.38) (<= (- 0.38) y 0.38) #{units('t g u')})",
      "(<= (- 0.38) (blend x (* g u y) t) 0.38)"
    query "contrast", "x y", "(<= 0 x y 1)",
      "(and (contrastDefined x) (contrastDefined y) (<= 0 (contrast x) (contrast y) 1)
            (=> (< x y) (< (contrast x) (contrast y))) (= (contrast 0) 0) (= (contrast 1) 1))"
    query "brevity", "s t", "(<= 0 s t)",
      "(and (brevityDefined s) (brevityDefined t) (< 0 (brevity t)) (<= (brevity t) (brevity s) 1))"
    {
      "edgeBias" => "a w b t", "spreadBias" => "s l r", "airBias" => "r b w",
      "impactBias" => "l a s", "dampingBias" => "a b r", "coupling" => "a i",
      "radiation" => "a i d", "gain" => "a i d"
    }.each do |law, args|
      low, high = law == "gain" ? %w[0.65 6.45] : %w[0 1]
      query law, args, units(args),
        "(and (#{law}Defined #{args}) (<= #{low} (#{law} #{args}) #{high}))"
    end
    query "depth", "d e t r w n", "(and #{units('d e t r w')} (>= n 0))",
      "(and (exposureDefined d e t r w n) (<= 0 (exposure d e t r w n) (* d e)))"
    query "masking", "d e t r w n u v k",
      "(and #{units('d e t r w u v')} (<= 0 n k) (<= r u) (<= w v))",
      "(and (<= (exposure d e t u v k) (exposure d e t r w n)) (<= (airBias r t v) (airBias r t w)))"
    query "partial", "h m", "(and (<= 2 h 12) (<= 0 m 1))",
      "(and (<= 2 (focus h m) h) (= (focus h 0) 2) (= (focus h 1) h))"
    query "gap", "t c", "(and (<= 0 t 1) (<= (- 1) c 1))",
      "(and (gapDefined t c) (<= (/ 1 89) (gap t c) 1))"
    query "wet-peak", "x t", "(and (>= x 0) (<= 0 t 1))",
      "(and (<= 0 (knee x t) 0.38) (=> (< x 0.26) (= (knee x t) x)))"
  end

  def reed
    query "causal", "x j", "(and (<= (delay x) j) (< j (+ (delay x) 1)))",
      "(and (>= (- j 1) 1) (<= 0 (- j (delay x))) (< (- j (delay x)) 1))"
    query "root", "a p s", "(and (>= a 0) (>= p 0) (>= s 0) (= (sq s) (+ (sq a) (* 4 p))))",
      "(let ((v (* 0.5 (- s a)))) (and (>= v 0) (= p (+ (sq v) (* a v)))))"
    query "flow", "a v p", "(and (>= a 0) (>= v 0) (= p (+ (sq v) (* a v))))",
      "(<= 0 (contactFlow a v) p)"
    query "opening", "o p f", "(>= o 0)",
      "(>= (+ o (* 0.43 (- (apertureTarget p f) o))) 0)"
  end

  def resonator
    query "midpoint", "x y b r f", "(and (> b 0) (> r 0))",
      "(and (velocityDefined x y b r f)
         (let ((v (velocity x y b r f)))
           (= v (+ x (* b (- f (position y b v) (* r v)))))))"
    energy = "(- (+ (sq (advance x v)) (sq (advance y (position y b v)))) (sq x) (sq y))"
    domain = "(and (> b 0) (> r 0) (= v (+ x (* b (- f (position y b v) (* r v))))))"
    query "energy", "x y b r f v", domain,
      "(= #{energy} (* 4 b v (- f (* r v))))"
    query "passivity", "b r v f", "(and (> b 0) (> r 0) (= f 0))",
      "(<= (* 4 b v (- f (* r v))) 0)"
    query "forced-step", "b r v f", "(and (> b 0) (> r 0))",
      "(<= (* 4 r b v (- f (* r v))) (* b (sq f)))"
    query "finite-horizon", "b r f m k h",
      "(and (< 0 b) (<= b m) (> h 0) (>= r h) (>= k 0) (<= (- k) f k))",
      "(<= (* h b (sq f)) (* r m (sq k)))"
    query "mode-output", "x v u", "(and (<= (sq x) u) (<= (sq (advance x v)) u))",
      "(<= (sq v) u)"
    query "forced-growth-witness", "x y b r f v", "(and #{domain} (> #{energy} 0))"
  end
end

ReedProof.check if __FILE__ == $PROGRAM_NAME
