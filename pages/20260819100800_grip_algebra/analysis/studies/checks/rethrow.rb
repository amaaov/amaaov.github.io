# frozen_string_literal: true

require_relative "../../ruby/catch_deadline"

# Each row gives the start or end of a linear acceleration ramp in SI units.
module Rethrow
  module_function

  Motion = GripAnalysis::CatchDeadline
  ZERO = [0r, 0r, 0r].freeze
  RELEASE = [-0.15r, 1.18r, -0.45r].freeze
  SPEED = [0.6125r, 3.924r, 0r].freeze
  A = 36

  def advance(x, v, a, b, d)
    [x + d*v + d*d*(2*a+b)/6, v + d*(a+b)/2]
  end

  def effect(times, levels)
    times.each_cons(2).with_index.reduce([0r,0r]) do |(x,v), ((t,s),i)|
      advance(x, v, levels[i], levels[i+1], s-t)
    end
  end

  # Solve two linear endpoint equations per coordinate. The two shapes
  # share their knots and start and finish with zero acceleration.
  def connect(state, time, point, velocity, knots)
    t, p, v, a = state
    raise "nonzero initial acceleration" unless a == ZERO
    times = knots.map { |k| t+(time-t)*k/20 }
    e = [0,1,1,0,0,0]
    f = [0,0,0,1,1,0]
    x1, v1 = effect(times, e)
    x2, v2 = effect(times, f)
    det = x1*v2-x2*v1
    levels = 3.times.map do |i|
      dx = point[i]-p[i]-(time-t)*v[i]
      dv = velocity[i]-v[i]
      peak = (dx*v2-dv*x2)/det
      tail = (dv*x1-dx*v1)/det
      e.zip(f).map { |l,r| l*peak + r*tail }
    end
    rows = integrate(state, times.zip(levels.transpose).drop(1))
    raise "unmatched endpoint" unless rows.last == [time,point,velocity,ZERO]
    rows
  end

  def integrate(initial, ramps)
    ramps.each_with_object([initial]) do |(s,b), rows|
      t,p,v,a = rows.last
      q,w = 3.times.map { |i| advance(p[i],v[i],a[i],b[i],s-t) }.transpose
      rows << [s,q,w,b]
    end
  end

  def pulse(state, finish, ramp, target)
    t,_,v = state
    peak = target.zip(v).map { |w,u| (w-u)/(finish-t-ramp) }
    integrate(state, [[t+ramp,peak],[finish-ramp,peak],[finish,ZERO]])
  end

  def inside?(controls, depth = 0)
    return true if controls.all? { |h| Motion.inside?(h) }
    return false if depth == 12 || !Motion.inside?(controls.first) || !Motion.inside?(controls.last)

    # A control can exceed the depth limit even when the curve stays inside.
    levels = [controls]
    3.times do
      levels << levels.last.each_cons(2).map { |p,q| p.zip(q).map { |x,y| (x+y)/2r } }
    end
    inside?(levels.map(&:first), depth+1) && inside?(levels.reverse.map(&:last), depth+1)
  end

  def verify(rows, jerk)
    rows.each_cons(2) do |(t,p,v,a),(s,q,w,b)|
      d = s-t
      raise "time order" unless d.positive?
      3.times do |i|
        raise "acceleration" if [a[i].abs,b[i].abs].max > A
        raise "jerk" if (b[i]-a[i]).abs > jerk*d
      end
      # Cubic Bezier controls certify reach and depth over the whole interval.
      controls = [p, p.zip(v).map { |x,u| x+d*u/3 }, q.zip(w).map { |x,u| x-d*u/3 }, q]
      raise "reach" unless inside?(controls)
      next unless s <= 3.94r

      controls.each_with_index do |h,i|
        gap = h[2]-Motion.ball(t+i*d/3).first[2]
        raise "early contact" if gap.negative? || (i.zero? && gap.zero?)
      end
    end
  end

  def paths(jerk)
    ramp = A.to_r/jerk
    duration = SPEED[1]/(2*A)+ramp
    fork = 4.34r-duration
    contact = connect([3.34r,Motion::HAND,ZERO,ZERO], 3.94r,
      *Motion.ball(3.94r), [0,5,6,8,15,20])
    # The vertical branches use opposite ramps. The depth motion is shared.
    v = [SPEED[0]/2, SPEED[1]/2, -SPEED[1]/2]
    p = RELEASE.zip(v,SPEED).map { |x,u,w| x-duration*(u+w)/2 }
    shared = contact + connect(contact.last, fork, p, v, [0,2,9,11,18,20]).drop(1)
    stop = pulse(shared.last, 4.34r, ramp, ZERO)
    launch = pulse(shared.last, 4.34r, ramp, SPEED)
    raise "wrong release" unless launch.last == [4.34r,RELEASE,SPEED,ZERO]
    follow = pulse(launch.last, 4.49r, 0.03r, ZERO)
    {shared: shared, stop: stop, throw: launch, follow: follow}.each_value { |rows| verify(rows, jerk) }
  end
end

if $PROGRAM_NAME == __FILE__
  puts "jerk,phase,time,x,y,z,vx,vy,vz,ax,ay,az"
  [1200,1440,1800].each do |j|
    Rethrow.paths(j).each do |name, rows|
      rows.each do |row|
        puts [j,name,*row.flatten.map { |x| x.denominator == 1 ? x.numerator : x }].join(",")
      end
    end
  end
end
