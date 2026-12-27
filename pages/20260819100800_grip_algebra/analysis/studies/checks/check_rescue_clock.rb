# frozen_string_literal: true

require "open3"
require "rbconfig"
require_relative "rescue_clock"

def records(*command)
  result, status = Open3.capture2(*command, chdir: __dir__)
  abort "Rank calculation failed" unless status.success?
  result
end

ruby = records(RbConfig.ruby, "rescue_clock.rb")
julia = records("julia", "--startup-file=no", "--check-bounds=yes", "rescue_clock.jl")
abort "Rank calculations disagree" unless ruby == julia
lines = ruby.each_line
rows = Hash.new { |hash, key| hash[key] = [*key, 0, 0, 0, 0, 0, 0] }
RescueClock.boards do |n, m, all, slots|
  row = rows[[n, m]]
  row[2] += 1
  before, wait, *scores = lines.next.split.map(&:to_i)
  after, starts = scores.take(n), scores.drop(n)
  raise unless starts.size == n && starts.count(&:positive?) == before
  raise unless starts.count { |t| t > 1 } == wait
  raise unless after.size == n && (0..1).cover?(before - wait)
  full = before == n
  row[3] += 1 if full
  future = slots.drop(1).reduce(0, :|)
  row[7] += 1 if full && wait < before && future == all
  n.times do |x|
    next unless slots.first.to_i[x] == 1

    cost = before - 1 - after[x]
    raise unless (0..1).cover?(cost)
    next unless full

    row[4] += 1
    next if cost.zero?

    row[5] += 1
    row[6] += 1 if (future | (1 << x)) == all
  end
end
abort "Extra rank records" unless ruby.count("\n") == rows.values.sum { |r| r[2] }
result = rows.values.map { |row| row.join(" ") + "\n" }.join
if ARGV == ["--emit"]
  print result
else
  abort "Stale census" unless result == File.read(File.join(__dir__, "../rescue_clock.txt"))
  puts "#{rows.values.sum { |r| r[2] }} boards agree across #{rows.size} rows"
end
