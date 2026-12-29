# frozen_string_literal: true

require_relative "ensemble"
require "stringio"

# Each valid but incorrect expression must produce a specific counterexample.
# This changes only the in-memory source passed to the real checker.
source = File.read(EnsembleProof::SOURCE)
[
  ["880*x", "890*x", "loop-range"],
  ["120/(3+d)", "120/(3+x)", "loop-density"],
  ["1-2*e", "1-3*e", "stroke-gain"],
  ["x<m ? m : x", "x<m ? x : m", "phrase-floor"],
  ["100*k+p-q", "100*k+p+q", "fractional-phase"],
  ["13.5-s-5*r", "13.5-s-6*r", "pass-reserve"],
  ["4*n/d", "4*n*d", "meter"],
  ["i*b/n", "i*b/(n+1)", "pulse-order"],
  ["(3*x+y)/4", "(3*x+y)/3", "memory"],
  ["1+b*n*n", "1+b*n", "dispersion-law"],
  ["0.039*s", "0.08*s", "early-reflection"],
  ["1-t/b", "1+t/b", "pulse-warp"],
  ["(1-k)*x", "x", "metal-energy"]
].each do |original, replacement, name|
  raise "ambiguous mutation" unless source.scan(original).size == 1
  begin
    output = $stdout
    $stdout = StringIO.new
    EnsembleProof.check(source.sub(original, replacement))
    raise "mutation undetected: #{name}"
  rescue RuntimeError => e
    raise unless e.message == "#{name}: expected unsat, got sat"
  ensure
    $stdout = output
  end
  puts "#{name} counterexample found"
end
