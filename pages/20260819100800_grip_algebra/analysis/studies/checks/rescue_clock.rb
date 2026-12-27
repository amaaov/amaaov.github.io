# frozen_string_literal: true

# Count the distinct slots serving each subset of the pending labels.
module RescueClock
  module_function

  def rank(slots, pending)
    size = pending.digits(2).sum
    best = size
    subset = pending
    until subset.zero?
      outside = size - subset.digits(2).sum
      neighbors = slots.count { |allowed| (allowed & subset).positive? }
      best = [best, outside + neighbors].min
      subset = (subset - 1) & pending
    end
    best
  end

  # One-based latest usable starting slot. Zero means k is unattainable.
  def last_start(slots, pending, k)
    n = pending.digits(2).sum
    latest = slots.size
    subset = pending
    until subset.zero?
      need = k - (n - subset.digits(2).sum)
      if need.positive?
        index = slots.size
        while index.positive? && need.positive?
          index -= 1
          need -= 1 if (slots[index] & subset).positive?
        end
        return 0 if need.positive?

        latest = [latest, index+1].min
      end
      subset = (subset - 1) & pending
    end
    latest
  end

  def boards
    (0..4).each do |n|
      all = (1 << n) - 1
      (0..4).each do |m|
        (1 << (n*m)).times do |code|
          slots = Array.new(m) { |j| (code >> (n*j)) & all }
          yield n, m, all, slots
        end
      end
    end
  end

  def ranks
    boards do |n, _, all, slots|
      later = slots.drop(1)
      after = Array.new(n) { |x| rank(later, all ^ (1 << x)) }
      starts = (1..n).map { |k| last_start(slots, all, k) }
      puts [rank(slots, all), rank(later, all), *after, *starts].join(' ')
    end
  end
end

RescueClock.ranks if $PROGRAM_NAME == __FILE__
