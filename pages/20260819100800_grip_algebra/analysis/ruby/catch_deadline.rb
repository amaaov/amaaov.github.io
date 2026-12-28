# frozen_string_literal: true

module GripAnalysis
  # Times are score seconds. The meeting times are witness choices, not deadlines.
  module CatchDeadline
    module_function

    HAND = [-0.42r, 1.02r, -0.24r].freeze
    SHOULDER = [-0.189r, 1.465r, 0].freeze
    CASES = [
      [:straight, 16, 3.941875r], [:settle, 16, 3.958486r],
      [:match, 16, 4.037872r], [:meet, 16, 4.037872r],
      [:settle, 14, 3.948752r], [:settle, 18, 3.966622r],
      [:settle, 20, 3.973528r], [:settle, 24, 3.984631r]
    ].freeze

    def ball(clock)
      t = clock - 3.2r
      [[0.1r - 0.165r*t, 1.18r + 3.781r*t - 4.905r*t*t, -0.45r + 0.07r*t],
        [-0.165r, 3.781r - 9.81r*t, 0.07r]]
    end

    def inside?(point)
      point[2] <= HAND[2] && point.zip(SHOULDER).sum { |x, s| (x - s)**2 } <= 0.49r
    end

    # A quadratic is inside the convex hull of its three Bezier controls.
    def contained?(p, mid, q, depth = 0)
      return false unless inside?(p) && inside?(q)
      return true if inside?(mid)
      raise "reach unresolved" if depth == 30

      half = ->(x, y) { x.zip(y).map { |i, j| (i+j)/2r } }
      left = half.call(p, mid)
      right = half.call(mid, q)
      center = half.call(left, right)
      contained?(p, left, center, depth+1) && contained?(center, right, q, depth+1)
    end

    # Each axis has one velocity knot. Split at the union of all three knots.
    def stroke?(p, u, q, w, duration, bound, switches, clock: nil)
      return false unless switches.all? { |h| h.positive? && h < duration }

      peak = switches.each_with_index.map do |h, i|
        (2*(q[i]-p[i]) - u[i]*h - w[i]*(duration-h))/duration
      end
      acceleration = switches.each_with_index.map do |h, i|
        [(peak[i]-u[i])/h, (w[i]-peak[i])/(duration-h)]
      end
      return false if acceleration.flatten.any? { |v| v.abs > bound }

      ([0, duration] + switches).uniq.sort.each_cons(2) do |a, b|
        step = b-a
        mid = 3.times.map { |i| p[i] + u[i]*step/2r }
        u = 3.times.map { |i| u[i] + step*acceleration[i][a < switches[i] ? 0 : 1] }
        finish = 3.times.map { |i| mid[i] + u[i]*step/2r }
        return false unless contained?(p, mid, finish)
        if clock
          # Strict depth separation on [a,b), allowing equality at the meeting.
          return false unless p[2] > ball(clock+a).first[2] &&
            mid[2] >= ball(clock+a+step/2r).first[2] && finish[2] >= ball(clock+b).first[2]
        end
        p = finish
      end
      p == q && u == w
    end

    def path?(goal, bound, start, meeting, ux = 0, uy = 0)
      raise ArgumentError, "unknown catch goal" unless %i[meet match straight settle].include?(goal)
      unless [bound, start, meeting, ux, uy].all? { |x| x.is_a?(Integer) || x.is_a?(Rational) } && bound.positive?
        raise ArgumentError, "expected exact inputs and a positive acceleration bound"
      end
      meeting = meeting.to_r
      point, speed = ball(meeting)
      t = meeting-start
      return false unless 3.2r <= start && t.positive? && meeting <= 4.2r && speed[1] <= 0
      u = [ux, uy, 0]
      if goal == :meet
        speed = 3.times.map { |i| 2*(point[i]-HAND[i])/t - u[i] }
      end
      h = goal == :meet ? t/2 : (t+(speed[1]-uy)/bound)/2
      return false unless stroke?(HAND, u, point, speed, t, bound, [t/2, h, t/2], clock: start)
      return true if %i[meet match].include?(goal)

      brake = -speed[1]/bound
      finish = point.zip(speed).map { |x, v| x + v*brake/2 }
      if goal == :settle
        finish[0] = SHOULDER[0]
        finish[2] = HAND[2]
      end
      meeting+brake <= 4.95r &&
        stroke?(point, speed, finish, [0, 0, 0], brake, bound, [brake/2]*3)
    end

    def rows
      results = CASES.map do |goal, bound, meeting|
        # Search for a witness. Maximality is checked independently by Julia.
        tick = (320_000..(meeting*100_000).floor).bsearch do |i|
          !path?(goal, bound, i/100_000r, meeting)
        end
        start = (tick-1)/100_000r
        raise "missing witness" unless path?(goal, bound, start, meeting)

        ["#{goal};a=#{bound}", "departure_s", start]
      end
      # Four corners suffice by convexity. Depth stays strictly separated.
      works = ->(x, y) { path?(:settle, 16, 3.34r, 3.958486r, x, y) }
      threshold = (0..20_000).bsearch { |i| works.call(0, i/200_000r) } / 200_000r
      corners = [-0.1r, 0.1r].product([threshold, 0.1r])
      raise "direction unresolved" unless corners.all? { |x, y| works.call(x, y) }

      results << ["settle;a=16;t=3.34", "upward_m_s", threshold]
    end
  end
end
