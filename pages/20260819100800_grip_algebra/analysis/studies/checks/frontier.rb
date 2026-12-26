# frozen_string_literal: true

# Compare with frontier.jl using exact integers throughout.
LIMITS = [6, 7, 7, 7, 7, 13, 27, 35].freeze

def advance(states)
  pool = {}
  states.each do |ages|
    LIMITS.each_index do |i|
      after = ages.map(&:succ)
      after[i] = 0
      next unless LIMITS.each_index.all? { |j| after[j] < LIMITS[j] }

      after[1, 4] = after[1, 4].sort
      pool[after] = true
    end
  end
  pool.keys.sort_by(&:sum).each_with_object([]) do |a, keep|
    keep << a unless keep.any? { |b| LIMITS.each_index.all? { |i| b[i] <= a[i] } }
  end
end

def idle_day
  states = [Array.new(LIMITS.size, 0)]
  1.upto(24) do |h|
    states = advance(states)
    possible = states.any? do |a|
      left = a.dup
      left[1, 4] = left[1, 4].reverse
      states.any? { |b| LIMITS.each_index.all? { |i| left[i] + b[i] + 1 < LIMITS[i] } }
    end
    raise "unexpected horizon" unless possible == (h < 24)
    puts ["idle", h, (possible ? 1 : 0)].join(" ")
  end
  raise unless LIMITS.sum { |d| 1r/d } + 1r/3072 == 37r/42 - 1r/12_579_840
end

# Merge prefixes with the same occupied residues, mass and second moment.
def waits(period, floor, cap)
  counts = { [0, 0, 0] => 1 }
  period.times do |i|
    after = Hash.new(0)
    counts.each do |(mask, sum, squares), count|
      (floor..cap).each do |k|
        bit = 1 << ((i+k) % period)
        next unless (mask & bit).zero?

        after[[mask | bit, sum+k, squares+k*k]] += count
      end
    end
    counts = after
  end
  counts.sort.each do |(_, sum, squares), count|
    raise unless (sum % period).zero?
    puts ["wait", period, floor, cap, sum/period, period*squares-sum*sum, count].join(" ")
  end
end

def assignments(keys)
  [-1, 1].repeated_permutation(keys.uniq.size).map do |values|
    keys.uniq.zip(values).to_h.values_at(*keys)
  end
end

# Compare different rotation classes, allowing independent starting phases.
def spins(labels, heights)
  words = assignments(labels.chars) | assignments((heights * (labels.size/heights.size)).chars)
  groups = words.group_by { |w| w.size.times.map { |i| w.rotate(i) }.min }
  [1, 2, 3].each do |distance|
    need = groups.keys.combination(2).map do |a, b|
      a.size.times.map do |shift|
        mismatches = (0...a.size).select { |i| a[i] != b[(i+shift) % a.size] }
        q, r = (distance-1).divmod(mismatches.size)
        gaps = mismatches.each_index.map do |i|
          # From just after one mismatch up through the requested next mismatch.
          cycles, j = (i+r+1).divmod(mismatches.size)
          (q+cycles)*a.size + mismatches[j]-mismatches[i]
        end
        gaps.max
      end.max
    end.max
    puts ["spin", heights, groups.size, distance, need].join(" ")
  end
end

idle_day
(1..6).each { |p| [0, 1].each { |u| (1..8).each { |d| waits(p, u, d) } } }
spins("BADCABCD", "53")
spins("CBDABCDBACBDABCDBA", "534")
