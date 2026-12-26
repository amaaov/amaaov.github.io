# frozen_string_literal: true

require "open3"
require "rbconfig"

def run(*command)
  output, status = Open3.capture2(*command, chdir: __dir__)
  abort "Failed #{command.last}" unless status.success?
  output
end

julia = %w[julia --startup-file=no --check-bounds=yes]
rows = run(RbConfig.ruby, "frontier.rb")
abort "Ruby and Julia disagree" unless rows == run(*julia, "frontier.jl")
idle, waits, spins = %w[idle wait spin].map { |key| rows.lines.grep(/^#{key} /) }
abort "Incomplete deadlines" unless idle.size == 24 && idle.last == "idle 24 0\n"
abort "Incomplete counts" unless waits.size == 2405 && waits.sum { |r| r.split.last.to_i } == 34_398
abort "Unexpected spin windows" unless spins.map(&:split) == [
  %w[spin 53 7 1 7], %w[spin 53 7 2 8], %w[spin 53 7 3 15],
  %w[spin 534 8 1 7], %w[spin 534 8 2 9], %w[spin 534 8 3 14]
]
peaks = run(*julia, "odd_peaks.jl")
abort "Check odd peak witness" unless peaks.lines == (17..81).step(2).map { |n| "#{n} nothing\n" }
puts "#{rows.lines.size} matching rows, #{peaks.lines.size} odd lengths checked"
