# frozen_string_literal: true

require "csv"
require_relative "signals"

# Independent CSV parser, all-pairs check and cluster fixed-point check.
def distance(a, b)
  sum = 0
  i = 0
  while i < a.size
    sum += (a[i] - b[i])**2
    i += 1
  end
  sum
end

source = <<~JS
  import {palette} from "./styles.mjs";
  import {axes,extensions} from "./blend.mjs";
  console.log(JSON.stringify({palette, axes, extensions}));
JS
json, status = Open3.capture2("node", "--input-type=module", "-e", source,
  chdir: File.expand_path("../../../demo/sewing_patterns", __dir__))
raise "radio controls unavailable" unless status.success?
radio = JSON.parse(json)
data = CSV.read(File.join(__dir__, "atlas.tsv"), headers: true, col_sep: "\t")
names = radio.fetch("palette").keys.sort
raise "Incomplete survey" unless names == data["genre"]
points = names.map do |name|
  pins = radio["palette"][name].fetch("pins")
  radio["axes"].merge(radio["extensions"]).keys.map do |key|
    value = pins.fetch(key, radio["axes"].key?(key) ? 0.5 : 0)
    value = (value - 60).quo(120) if key == "tempo"
    (1000 * value).round
  end
end
groups = names.each_index.group_by { |i| data[i]["cluster_anchor"] }
raise "Cluster count" unless groups.size == 5
centers = groups.map do |name, members|
  center = points.values_at(*members).transpose.map { |xs| (xs.sum.to_f / xs.size).round(half: :even) }
  anchor = members.min_by { |i| distance(center, points[i]) }
  raise "Wrong anchor" unless name == names[anchor]
  center
end
data.each_with_index do |row, i|
  group = groups.keys.index(row["cluster_anchor"])
  costs = centers.map { |c| distance(points[i], c) }
  raise "Cluster assignment" unless costs[group] == costs.min
  distances = points.map { |p| distance(p, points[i]) }
  distances[i] = Float::INFINITY
  closest = distances.min(5)
  raise "Nearest mismatch" unless names[distances.index(closest.first)] == row["nearest"]
  raise "Distance mismatch for #{names[i]}" unless closest.values_at(0, 4) == %w[distance2 fifth_distance2].map { |k| Integer(row[k]) }
end
puts "#{names.size} labels, #{groups.size} clusters"
puts "#{data['distance2'].count('0')} labels with an identical quantized neighbour"
%w[distance2 fifth_distance2].each do |metric|
  puts "#{metric} leaders"
  data.sort_by { |r| [-Integer(r[metric]), r['genre']] }.take(5).each do |r|
    puts "#{r['genre']} #{r[metric]}"
  end
end
