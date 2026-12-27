# frozen_string_literal: true

# Reference search by placing the left onsets. Test the actual occupied
# ticks of both hands and measure the longest uninterrupted empty run.
def occupied(times, holds, n, shift)
  times.zip(holds).flat_map { |t, h| Array.new(h) { |i| (t+shift+i)%n } }
end

def solutions(n, a, b)
  k = a.size
  limit = n - a.sum - b.sum + 1
  scores = Array.new(n) { Array.new(limit+1, -1) }
  (1...n).to_a.combination(k-1) do |xs|
    times = [0]+xs
    gaps = (times+[n]).each_cons(2).map { |x,y| y-x }
    next unless gaps.each_index.all? { |i| gaps[i] > [a[i],b[i]].max }

    cost = gaps.zip(gaps.rotate).map(&:sum).max
    left = occupied(times,a,n,0)
    n.times do |q|
      right = occupied(times,b,n,q)
      next unless (left & right).empty?

      rest = ((left+right).sort + [n]).each_cons(2).map { |x,y| y-x-1 }.max
      (0..rest).each do |r|
        old = scores[q][r]
        scores[q][r] = cost if old == -1 || cost < old
      end
    end
  end
  scores
end

File.foreach(File.join(__dir__,"rest_cases.txt")) do |line|
  period, left, right = line.split
  a,b = [left,right].map { |code| code.chars.map(&:to_i) }
  solutions(period.to_i,a,b).each_with_index do |row,q|
    puts [period,left,right,q,*row].join(" ")
  end
end
