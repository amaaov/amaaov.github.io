# frozen_string_literal: true

require "open3"
require "rbconfig"

def output(*command)
  result, status = Open3.capture2(*command, chdir: __dir__)
  abort "Failed #{command.last}" unless status.success?
  result
end

ruby = output(RbConfig.ruby, "drop_zero.rb")
julia = output("julia", "--startup-file=no", "--check-bounds=yes", "drop_zero.jl")
abort "Drop counts disagree" unless ruby == julia
abort "Stale drop census" unless ruby == File.read(File.join(__dir__, "../drop_zero.txt"))
puts "#{ruby.lines.size} drop census rows agree"
