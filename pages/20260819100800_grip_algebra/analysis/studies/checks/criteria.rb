# frozen_string_literal: true

# Exhaust equal slots at a chosen integer resolution. G means both rules,
# J only the broader rule, F neither. Each letter lasts one beat.
module Criteria
  def self.profile(word, ticks)
    raise ArgumentError unless /\A[GJF]+\z/.match?(word) && ticks.is_a?(Integer) && ticks.positive?

    row = word.chars.flat_map { |letter| [letter] * ticks }
    Array.new(row.size) do |offset|
      pairs = row.zip(row.rotate(offset))
      %w[G F].map { |c| pairs.count { |x, y| (x == c) != (y == c) } }
    end
  end

  def self.reversal?(points)
    points.combination(2).any? { |(a, b), (c, d)| (a - c) * (b - d) < 0 }
  end

  def self.counts(ticks)
    (1..5).map do |n|
      %w[G J F].repeated_permutation(n).count do |letters|
        reversal?(profile(letters.join, ticks))
      end
    end
  end
end

if $PROGRAM_NAME == __FILE__
  require "json"
  puts JSON.generate(whole: Criteria.counts(1), quarters: Criteria.counts(4),
                     five: Criteria.profile("GGFJF", 1), four: Criteria.profile("GJGF", 4))
end
