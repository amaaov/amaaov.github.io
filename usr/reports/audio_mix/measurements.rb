# frozen_string_literal: true

require_relative "signals"

# A source contributes one strongest tag overlap, including a real zero if
# the style appeared and was never paired with another playable label.
def sample(rows)
  counts = {}
  pairs = []
  rows.each do |row|
    _, name, partner, value = row.fields
    next unless name
    if partner
      pairs << [name, partner, Integer(value)]
    else
      counts[name] = Integer(value)
    end
  end
  closest = counts.transform_values { 0.0 }
  pairs.each do |a, b, joint|
    raise "invalid pair" unless joint.between?(1, [counts.fetch(a), counts.fetch(b)].min)
    overlap = joint.quo(counts[a] + counts[b] - joint)
    [a, b].each { |name| closest[name] = [closest[name], overlap].max }
  end
  [Signals.percentiles(counts), Signals.percentiles(closest)]
end

case ARGV.fetch(0)
when "catalogue"
  plays = CSV.read(File.join(__dir__, "archive-counts.tsv"), col_sep: "\t", headers: true)
  medians = plays.to_h { |r| [r["style"], Rational(r["median_listens"])] }
  ranks = Signals.percentiles(medians)
  puts "// Adapted listen ranks, CC BY 4.0. Credits and terms in genre-credits.html."
  puts "// Popularity and squared arrangement distance. Null means no observed tracks."
  puts "export const catalogue={"
  CSV.foreach(File.join(__dir__, "atlas.tsv"), col_sep: "\t", headers: true) do |row|
    name = row["genre"]
    popularity = ranks[name] && ((1 - ranks[name]) * 100).round
    puts "  #{name.to_json}:#{[popularity, Integer(row['distance2'])].to_json},"
  end
when "signals"
  samples = CSV.read(File.join(__dir__, "signals.tsv"), col_sep: "\t", headers: true).group_by { |row| row["sample"] }
  sources = %w[lastfm-train discogs-train tagtraum-train references profiles]
  ranks, isolation_ranks = sources.map { |s| sample(samples.fetch(s)) }.transpose
  puts "// Adapted tag statistics, CC BY-NC-SA 4.0. Credits and terms in genre-credits.html."
  puts "// Rarity, tag isolation, confidence. Null means insufficient data."
  puts "export const signals={"
  Signals.names.each do |name|
    values = ranks.map { |r| r[name] }
    groups = [Signals.mean(values.first(3)), *values.last(2)]
    scores = Signals.scores(groups, isolation_ranks.first(3).map { |r| r[name] })
    puts "  #{name.to_json}:#{scores.to_json}," unless scores.compact.empty?
  end
else
  abort "Expected catalogue or signals"
end
puts "};"
