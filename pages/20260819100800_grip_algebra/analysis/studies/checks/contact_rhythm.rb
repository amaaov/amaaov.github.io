# frozen_string_literal: true

# Root the cycle at one contact. Gaps include its one tick of retention.
(0...16).each do |phase|
  candidates = []
  (2..10).to_a.repeated_permutation(3) do |a,b,c|
    g = [a,b,c,16-a-b-c]
    next if g.last < 2

    starts = [0,a,a+b,a+b+c]
    shifted = starts.map { |t| (t+phase)%16 }
    next unless (starts & shifted).empty?

    combined = (starts+shifted).sort + [16]
    rest = combined.each_cons(2).map { |x,y| y-x-1 }.max
    worst = g.zip(g.rotate).map(&:sum).max
    morse = g.last == 8 && g.take(3).all? { |x| [2,4].include?(x) }
    candidates << [rest,worst,morse]
  end
  (1..7).each do |threshold|
    pool = candidates.select { |rest,_,_| rest >= threshold }
    scores = [pool,pool.select(&:last)].flat_map do |group|
      [group.size,group.map { |row| row[1] }.min || 0]
    end
    puts [phase,threshold,*scores].join(" ")
  end
end
