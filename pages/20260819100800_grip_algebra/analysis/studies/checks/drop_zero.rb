# frozen_string_literal: true

# Each histogram counts words by total drops for one observation.
def summarize(groups)
  ambiguous = groups.values.select { |counts| counts.size > 1 }
  [ambiguous.size, ambiguous.map { |counts| counts.keys.max - counts.keys.min }.max || 0,
   ambiguous.sum { |counts| counts.values.sum },
   ambiguous.sum { |counts| counts.values.sum - counts.values.max }]
end

def census(n)
  layer = { [n, 0, 0, "", ""] => 1 }
  (0..n+6).each do |steps|
    following = Hash.new(0)
    signs, sizes = Array.new(2) { Hash.new { |hash, trace| hash[trace] = Hash.new(0) } }
    histories = 0
    layer.each do |(held, free, drops, trace, populations), count|
      if held + free == 0
        signs[trace][drops] += count
        sizes[[trace, populations]][drops] += count
        histories += count
        next
      end
      next if steps == n+6

      [[held-1, free+1, drops], [held+1, free-1, drops],
       [held, free-1, drops+1], [held-1, free, drops]].each do |h, f, lost|
        next if h.negative? || f.negative? || steps+1+h+f > n+6

        sign = (f.positive? ? 2 : 0) + (h.positive? ? 1 : 0)
        following[[h, f, lost, trace+sign.to_s, populations+(h+f).to_s]] += count
      end
    end
    if steps >= n
      _, width, affected = summarize(sizes)
      puts [n, steps, histories, signs.size, *summarize(signs), affected, width].join(" ")
    end
    layer = following
  end
end

(0..6).each { |n| census(n) }
