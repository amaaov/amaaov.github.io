# frozen_string_literal: true

require "open3"
require "rbconfig"

def records(*command)
  result, status = Open3.capture2(*command, chdir: __dir__)
  abort "Failed #{command.last}" unless status.success?
  result
end

ruby = records(RbConfig.ruby, "restart_clock.rb")
julia = records("julia", "--startup-file=no", "--check-bounds=yes", "restart_clock.jl")
abort "Calendar records disagree" unless ruby == julia

# Reconcile the independent phase study with every rotation of a single gap.
phase_counts = {}
File.foreach(File.join(__dir__, "../recovery_phase.txt")) do |line|
  p, s, _, _, recurrent, _, ticks = line.split.map(&:to_i)
  expected = recurrent.zero? ? s - s/s.gcd(p) : ticks/p
  phase_counts[[p,s]] = expected
  # p-1 open ticks rotate the residual, then one gap decrements it.
  states = (0...s).to_a
  (s-1).times do
    states.map! { |r| [(r-(p-1)) % s - 1, 0].max }
  end
  raise "One-gap prediction failed at #{p},#{s}" unless states.uniq.size == expected
end

rows = Hash.new { |hash, key| hash[key] = [*key, 0, 0, 0, 0, 0, 0] }
ruby.each_line do |line|
  p, s, word, size, last, pairs = line.split.map(&:to_i)
  row = rows[[p,s]]
  raise unless word == row[2] && (1..s).cover?(size)

  if p >= 2 && word.digits(2).sum == p-1
    raise "Gap rotation changed count" unless size == phase_counts.fetch([p,s])
  end
  row[2] += 1
  row[size == 1 ? 3 : 4] += 1
  row[5] = [row[5],last].max
  row[6] += s*(s-1)/2
  row[7] += pairs
end
result = rows.values.map { |row| row.join(" ") + "\n" }.join
if ARGV == ["--emit"]
  print result
else
  abort "Stale census" unless result == File.read(File.join(__dir__, "../restart_clock.txt"))
  puts "#{ruby.count("\n")} calendar records match, #{rows.size} rows"
end
