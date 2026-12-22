# frozen_string_literal: true

require "open3"
require "tmpdir"

mathlib = File.realpath(ARGV.fetch(0))
project = File.expand_path("../lean", __dir__)
paths = [project, mathlib, *Dir.glob("#{mathlib}/.lake/packages/*")].map do |root|
  File.join(root, ".lake/build/lib/lean")
end
expected = (1..100).map { |i| format("H%03d", i) } + (1..25).map { |i| format("R%03d", i) }

Dir.mktmpdir do |build|
  env = { "LEAN_PATH" => [build, *paths].join(File::PATH_SEPARATOR) }
  Dir.chdir(File.join(__dir__, "proofs")) do
    %w[Base Holding Rhythm Motion Material Light Rejected].each do |name|
      abort "Failed to verify #{name}" unless system(env, "lean", "-o", "#{build}/#{name}.olean", "#{name}.lean")
    end
    report, status = Open3.capture2e(env, "lean", "Audit.lean")
    abort report unless status.success?
    puts report
    checked = report.scan(/'Grip\.([HR]\d{3})' (?:does not depend on any axioms|depends on axioms: \[([^\]]*)\])/)
    abort "Incomplete proof list" unless checked.map(&:first).sort == expected
    checked.each do |name, dependencies|
      extra = dependencies.to_s.split(", ") - %w[propext Classical.choice Quot.sound]
      abort "#{name} uses #{extra.join(', ')}" unless extra.empty?
    end
  end
end
