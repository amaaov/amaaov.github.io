# frozen_string_literal: true

require "csv"
require "json"
require "open3"

module Signals
  module_function

  def names
    path = File.expand_path("../../../demo/sewing_patterns", __dir__)
    source = 'import {palette} from "./styles.mjs"; console.log(JSON.stringify(Object.keys(palette)))'
    names, status = Open3.capture2("node", "--input-type=module", "-e", source, chdir: path)
    raise "style list unavailable" unless status.success?
    JSON.parse(names)
  end

  def key(name)
    name.downcase.delete(" -").sub(/\Adrumnbass\z/, "drumandbass")
  end

  def lookup(list)
    index = list.to_h { |name| [key(name), name] }
    raise "ambiguous spelling" unless index.size == list.size
    index
  end

  # Keep a broad label only when no matched child would imply that label.
  def tags(fields, index)
    roots = []
    children = []
    fields.each do |field|
      root, leaf = field.split("---", 2)
      if leaf
        children << [root, index[key(leaf)]] if index.key?(key(leaf))
      else
        roots << root
      end
    end
    broad = (roots - children.map(&:first)).filter_map { |root| index[key(root)] }
    (broad + children.map(&:last)).uniq.sort
  end

  def percentiles(counts)
    values = counts.values
    return {} if values.size < 2
    counts.transform_values do |n|
      (2 * values.count { |v| v > n } + values.count(n) - 1).quo(2 * (values.size - 1))
    end
  end

  def mean(values)
    xs = values.compact
    xs.sum.quo(xs.size) unless xs.empty?
  end

  def scores(groups, isolation_ranks)
    xs = groups.compact
    rank = mean(isolation_ranks)
    isolation = (100 * rank).round if rank
    return [nil, isolation, nil] if xs.size < 2
    confidence = xs.size.quo(groups.size) * (1 - (xs.max - xs.min))
    [(100 * mean(xs)).round, isolation, (100 * confidence).round]
  end
end
