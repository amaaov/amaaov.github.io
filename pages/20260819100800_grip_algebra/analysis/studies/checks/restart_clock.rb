# frozen_string_literal: true

# Propagate all initial recovery states together. Stop once a complete
# period maps the current image onto itself.
def restart(open, s)
  states = (0...s).to_a
  last = tick = 0
  size = s
  loop do
    image = states.uniq.sort
    open.each do |available|
      states.map! { |r| r.zero? ? (available ? s-1 : 0) : r-1 }
      tick += 1
      count = states.uniq.size
      last = tick if count < size
      size = count
    end
    break if image == states.uniq.sort
  end
  raise if last > (s-1)*open.length

  pairs = states.tally.values.sum { |k| k*(k-1)/2 }
  [size, last, pairs]
end

(1..8).each do |p|
  (1..2*p).each do |s|
    (1 << p).times do |word|
      open = Array.new(p) { |i| word[i] == 1 }
      puts [p, s, word, *restart(open,s)].join(" ")
    end
  end
end
