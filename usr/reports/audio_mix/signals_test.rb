# frozen_string_literal: true

require_relative "signals"

def check(value)
  raise "check failed at #{caller_locations(1, 1).first.lineno}" unless value
end

lookup = Signals.lookup(["Rock", "Punk", "Drum and bass", "Post-hardcore", "Harsh noise"])
check(Signals.tags(%w[rock rock---punk rock---punk electronic---noise], lookup) == ["Punk"])
check(Signals.tags(["electronic---drum n bass", "posthardcore"], lookup) == ["Drum and bass", "Post-hardcore"])
check(Signals.tags(%w[rock rock---unknown], lookup) == ["Rock"])
check(Signals.percentiles({a: 0, b: 0, c: 2, d: 3}) == {a: 5r/6, b: 5r/6, c: 1r/3, d: 0})
check(Signals.percentiles({a: 3}).empty?)
check(Signals.scores([1,nil,nil], [0.9,nil,nil]) == [nil,90,nil])
check(Signals.scores([1,0,nil], [nil,nil,nil]) == [50,nil,0])
check(Signals.scores([1,1,1], [0,0,0]) == [100,0,100])
check(Signals.scores([0,0,0], [1,1,1]) == [0,100,100])
# A 67.5-point gap across three groups leaves exactly 32.5 confidence.
check(Signals.scores([0, 27r/40, 1r/2], [])[2] == 33)
puts "Signal checks passed"
