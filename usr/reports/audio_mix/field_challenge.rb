# frozen_string_literal: true

require_relative "field"
require "stringio"

source = File.read(FieldProof::SOURCE)
[
  ["0.43*", "0.51*", "four-path-loss"],
  ["0.58*e", "0.8*e", "breath"],
  ["x+y+w", "x+y+2*w", "stereo"],
  ["0.004*m", "0.008*m", "pitch-pair"],
  ["0.12/(", "0.2/(", "snapshot"]
].each do |original, replacement, name|
  raise "ambiguous mutation" unless source.scan(original).size == 1
  begin
    output = $stdout
    $stdout = StringIO.new
    FieldProof.check(source.sub(original, replacement))
    raise "mutation undetected: #{name}"
  rescue RuntimeError => e
    raise unless e.message == "#{name}: expected unsat, got sat"
  ensure
    $stdout = output
  end
  puts "#{name} counterexample found"
end
