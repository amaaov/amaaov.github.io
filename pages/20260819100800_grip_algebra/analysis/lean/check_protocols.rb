require "csv"
require "tempfile"

def rows(name)
  CSV.read(File.join(__dir__, "..", "#{name}.csv"), headers: true).group_by { |row| row["scenario"] }
end

def number(row, field)
  value = Integer(row.fetch(field), 10)
  raise "Negative #{field}" if value.negative?
  value
end

def action(row, count, dwell)
  kind = row.fetch("action_kind")
  return if kind == "empty"
  raise "Unexpected action" unless %w[hold throw].include?(kind)
  prop = number(row, "object_id")
  raise "Unknown object" unless prop < count
  toss = %w[event_beat throw_height from_hand to_hand].map { |field| number(row, field) }
  "⟨#{prop}, ⟨#{toss.join(", ")}⟩, #{dwell}, #{kind == "hold"}⟩"
end

def shares(group, scenario)
  result = group.fetch(scenario)
  raise "Expected one result per scenario" unless result.length == 1
  result.first.fetch("occupancy_shares_exact").split(";").map { |value| Rational(value) }
end

protocols = rows("siteswap_protocols")
ruby = rows("results/siteswap_hypotheses_ruby")
julia = rows("results/siteswap_hypotheses_julia")
raise "Missing protocols" if protocols.empty? || [ruby, julia].any? { |set| set.keys.sort != protocols.keys.sort }

Tempfile.create(["Protocols", ".lean"]) do |file|
  file.puts "import Juggling", "open Realization HoldingTopology", "set_option maxRecDepth 8192"
  file.puts "set_option maxHeartbeats 4000000"
  protocols.each_with_index do |(scenario, events), index|
    first = events.first
    count = number(first, "object_count")
    period = number(first, "protocol_cycle_beats")
    permission = { "true" => true, "false" => false }.fetch(first.fetch("hold_twos"))
    ratio = Rational(first.fetch("dwell_ratio")) * 2
    beat = ratio.denominator
    duration = period * beat
    actions = events.map { |row| action(row, count, ratio.numerator) }.compact
    expected = shares(ruby, scenario)
    raise "Ruby/Julia mismatch for #{scenario}" unless expected == shares(julia, scenario)
    ticks = expected.map { |fraction| fraction * duration }
    raise "Off-grid result" unless ticks.all? { |x| x.denominator == 1 }
    name = "protocol#{index}"
    file.puts <<~LEAN
      def #{name} : List (Action #{count} Nat) := [#{actions.join(", ")}]
      example : Recorded #{permission} #{period} #{beat} #{name} := by decide
      example :
          let trace := (List.range #{duration}).map fun t => weight (held #{period} #{beat} #{name} t)
          (List.range #{count+1}).map (fun q => trace.count q) = #{ticks.map(&:to_i)} := by decide
    LEAN
  end
  file.flush
  abort "Protocol verification failed" unless system("lake", "env", "lean", file.path, chdir: __dir__)
  puts "#{protocols.size} labelled schedules and occupancy distributions checked"
end
