# frozen_string_literal: true

require "open3"

# A theorem requires a feasible domain and no counterexample. A witness requires
# a feasible assignment. Free real constants are local to each solver query.
module MixProof
  module_function

  def check(definitions = "")
    @expected = {}
    @program = +"(set-logic QF_NRA)\n(define-fun sq ((x Real)) Real (* x x))\n"
    if block_given?
      @program << definitions
      yield
    else
      time_and_bands
      contrast
      dynamics
      filters
    end
    output, status = Open3.capture2("z3", "-T:20", "-in", stdin_data: @program)
    raise "solver error or timeout" unless status.success?
    results = output.lines.map(&:strip)
    raise "incomplete or unexpected solver output" unless results.size == @expected.size
    @expected.each do |name, expected|
      actual = results.shift
      raise "#{name}: expected #{expected}, got #{actual}" unless actual == expected
      puts "#{name} #{actual}"
    end
  end

  def query(name, variables, domain, claim = nil)
    raise "duplicate #{name}" if @expected.key?(name)
    @program << "(push)\n"
    variables.split.each { |x| @program << "(declare-const #{x} Real)\n" }
    @program << "(assert #{domain})\n(check-sat)\n"
    if claim
      @expected["#{name}.domain"] = "sat"
      @program << "(assert (not #{claim}))\n(check-sat)\n"
    end
    @expected[name] = claim ? "unsat" : "sat"
    @program << "(pop)\n"
  end

  def time_and_bands
    # Positive clock times with the same unit numerator. Includes equal rates.
    query "clock", "a b x y k",
      "(and (> k 0) (> a 0) (> b 0) (= (* a x) k) (= (* b y) k))",
      "(and (> x 0) (> y 0) (= (< a b) (> x y)) (= (= a b) (= x y)))"
    query "subdivision", "b q e s",
      "(and (> b 0) (= (* b q) 60000) (= (* b e 2) 60000) (= (* b s 4) 60000))",
      "(and (= q (* 2 e)) (= e (* 2 s)) (< 0 s e q))"
    query "harmonic-spacing", "f n",
      "(and (> f 0) (>= n 1))", "(= (- (* (+ n 1) f) (* n f)) f)"
    query "overlap", "a b c d",
      "(and (<= 0 a) (< a b) (<= 0 c) (< c d))",
      "(let ((lo (ite (> a c) a c)) (hi (ite (< b d) b d))) (= (< lo hi) (and (< a d) (< c b))))"
  end

  def contrast
    # Target power s, selected masker m, and other power n. Gain g is amplitude.
    query "power-contrast", "s m n g",
      "(and (> s 0) (>= m 0) (> n 0) (<= 0 g 1))",
      "(let ((a (/ s (+ n m))) (b (/ s (+ n (* m g g)))))
         (and (>= b a) (= (> b a) (and (> m 0) (< g 1)))))"
    query "complementary-db", "a b d", "(>= d 0)",
      "(= (- (- (+ a d) (- b d)) (- a b)) (* 2 d))"
    query "dynamic-cut", "a b d", "(<= 0 d 3)",
      "(<= 0 (- (- a (- b d)) (- a b)) 3)"
    # Equal power per source across speakers, with no phase reversal.
    query "pan-energy", "x l r", "(and (>= l 0) (>= r 0) (= (+ (sq l) (sq r)) 1))",
      "(and (= (+ (sq (* l x)) (sq (* r x))) (sq x))
            (<= (sq x) (sq (* (+ l r) x)) (* 2 (sq x))))"
    query "witness.mono-null", "l r", "(and (= l 1) (= r (- 1)) (= (+ l r) 0))"
    query "witness.coherent-maskers", "a b g",
      "(and (= a 1) (= b (- 1)) (= g 0.5) (> (sq (+ a (* g b))) (sq (+ a b))))"
    query "witness.shared-cut", "s m n g",
      "(and (= s 1) (= m 1) (= n 1) (= g 0.5)
            (< (/ (* s g g) (+ n (* m g g))) (/ s (+ n m))))"
  end

  def dynamics
    # Static hard knee in dB. The envelope is a separate one-step model.
    query "compression", "x t r", "(>= r 1)",
      "(let ((y (ite (<= x t) x (+ t (/ (- x t) r)))))
         (and (<= y x) (= (< y x) (and (> x t) (> r 1)))
              (=> (> x t) (and (> y t) (= (* r (- y t)) (- x t))))))"
    query "sidechain-3-to-1", "x", "(>= x 0)",
      "(= (<= 2 (- x (/ x 3)) 4) (<= 3 x 6))"
    query "grip-envelope", "x a t",
      "(and (<= 0.71 x 1) (<= 0 a 1) (or (= t 0.71) (= t 1)))",
      "(let ((y (+ t (* a (- x t)))))
         (and (<= 0.71 y 1) (<= (sq (- y t)) (sq (- x t)))
              (=> (= t 1) (>= y x)) (=> (= t 0.71) (<= y x))))"
    query "feedback", "f h x", "(and (<= 0 f 0.98) (<= 0 h 1) (> x 0))",
      "(and (<= 0 (* f h x) (* 0.98 x)) (< (* f h x) x))"
    query "witness.unity-loop", "f h x", "(and (= f 1) (= h 1) (= x 1) (= (* f h x) x))"
  end

  def filters
    # u is a normalized frequency power. The model excludes resonance.
    query "split", "u v", "(<= 0 u v)",
      "(and (<= 0 (/ u (+ 1 u)) (/ v (+ 1 v)) 1)
            (>= (/ 1 (+ 1 u)) (/ 1 (+ 1 v)))
            (= (+ (/ 1 (+ 1 u)) (/ u (+ 1 u))) 1))"
    query "low-shelf", "u v g", "(and (<= 0 u v) (< 0 g 1))",
      "(let ((p (/ (+ (sq g) (* g u)) (+ 1 (* g u))))
             (q (/ (+ (sq g) (* g v)) (+ 1 (* g v)))))
         (and (<= (sq g) p q 1) (= (= p (sq g)) (= u 0)) (= (= p q) (= u v))))"
    query "keyed-bell", "u g", "(and (>= u 0) (< 0 g 1))",
      "(let ((p (/ (+ u g) (+ u (/ 1 g)))))
         (and (<= (sq g) p 1) (= (= p (sq g)) (= u 0))))"
    query "minus-four-db", "g", "(and (> g 0) (= (* 10 g g g g g) 1))", "(< 0.630 g 0.631)"
    minus_five = "(and (> g 0) (= (* 10 g g g g) 1))"
    query "minus-five-db", "g", minus_five, "(< 0.562 g 0.563)"
    query "solo-echo", "g m", "(and #{minus_five} (<= 0 m 0.9))",
      "(= (< (* m g) (- 1 m)) (< m (/ 1 (+ 1 g))))"
    query "solo-crossing", "g", minus_five, "(< 0.64 (/ 1 (+ 1 g)) 0.65)"
    query "ensemble-echo", "g m", "(and #{minus_five} (<= 0 m 0.95))",
      "(< (* m g) (- 1 (* 0.4 m)))"
    query "witness.wet-dominates", "g m",
      "(and #{minus_five} (= m 0.9) (> (* m g) (- 1 m)))"
  end
end
