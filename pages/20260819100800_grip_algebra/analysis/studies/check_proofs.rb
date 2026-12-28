# frozen_string_literal: true

require "csv"
require "open3"
require "tmpdir"

mathlib = File.realpath(ARGV.fetch(0))
project = File.expand_path("../lean", __dir__)
paths = [project, mathlib, *Dir.glob("#{mathlib}/.lake/packages/*")].map do |root|
  File.join(root, ".lake/build/lib/lean")
end
expected = (1..100).map { |i| format("H%03d", i) } + (1..25).map { |i| format("R%03d", i) }
catalogue = CSV.read(File.join(__dir__, "catalogue.csv"), headers: true)
abort "Incomplete catalogue" unless catalogue["id"].sort == expected
axioms = catalogue.to_h { |row| [row["id"], row["axioms"].to_s.split.sort] }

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
      abort "Stale axioms for #{name}" unless dependencies.to_s.split(", ").sort == axioms.fetch(name)
    end
  end
end

# These independent studies run separately from the core Lean build.
{
  "Exposure" => %w[clipped slack zeroCost alternating].map { |name| "Grip.Exposure.#{name}" },
  "Continuous" => %w[FiveBeat.window FiveBeat.prefixes FiveBeat.minimum],
  "Handoff" => %w[unbroken crossover fractional fractionalShortest].map { |name| "HoldingTopology.Criteria.#{name}" },
  "ReturnTime" => %w[Passage.returnTime Passage.preserved],
  "MixedSphere" => %w[Mixed.homeo],
  "Reductions" => %w[ReverseQueue.flush Packets.loss Clocks.indistinguishable Ranks.imbalance Clocks.decreasing Clocks.bias],
  "Cascades" => %w[Gravilator.Cascades.routes Gravilator.Cascades.sprungRoutes
                   Gravilator.Cascades.packetCounts Gravilator.Cascades.spin53 Gravilator.Cascades.spin534
                   Gravilator.Cascades.turningRoutes Gravilator.Cascades.flashWindows Gravilator.Cascades.cascadeFlash],
  "Poi" => %w[across balance closed unique].map { |name| "HoldingTopology.Poi.#{name}" },
  "Launch" => %w[angularRate rampEnds holdBudget release drivenCord positivePull hermite partition wallHeights wallClearance mirrorRate turnZero]
                .map { |name| "Gravilator.Launch.#{name}" },
  "Spin" => %w[quarterTurns flats reach flower petals butterfly half isolation flyingLength paused restart noBeat
               reversal closes endpoints increasing].map { |name| "Gravilator.Spin.#{name}" },
  "CatchDeadline" => %w[splitBound envelope latestReach lateMeeting lateMatch latestBrake lateStop
                        slowPreparation straightStop preparation boundary returnBound noCommonChoice separateModes].map { |name| "Gravilator.CatchDeadline.#{name}" },
  "Rethrow" => %w[lowCap gap latestCue pulse].map { |name| "Gravilator.Rethrow.#{name}" },
  "Windows" => %w[Windows.five Windows.gap]
}.each do |file, names|
  source = File.join(__dir__, "checks", "#{file}.lean")
  env = { "LEAN_PATH" => paths.join(File::PATH_SEPARATOR) }
  report, status = Open3.capture2e(env, "lean", "-DwarningAsError=true", source)
  abort report unless status.success?
  puts report
  entries = report.scan(/^'([^']+)' (?:depends on axioms: \[([^\]]*)\]|does not depend on any axioms)$/)
  abort "Incomplete dependency report for #{file}" unless entries.map(&:first) == names
  entries.each do |name, dependencies|
    extra = dependencies.to_s.split(", ") - %w[propext Classical.choice Quot.sound]
    abort "#{name} uses #{extra.join(', ')}" unless extra.empty?
  end
end
