# frozen_string_literal: true

# Analyze a single unavailable tick by the return time of the ready phase.
def row(period, spacing)
  divisor = period.gcd(spacing)
  if divisor == 1
    k = (1...period).find { |i| (1 + i * spacing) % period == 0 }
    [period, spacing, 0, 0, period, k, k * spacing + 1]
  else
    once = period / divisor
    [period, spacing, period - once, once, 0, 1, spacing]
  end
end

[*2..16, 30, 31, 37].each do |period|
  (1..2*period).each { |spacing| puts row(period, spacing).join(" ") }
end
