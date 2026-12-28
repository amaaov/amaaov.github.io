# frozen_string_literal: true

require "fileutils"
require "open3"
require "tmpdir"
require_relative "../../ruby/catch_deadline"

module Choice
  module_function

  Motion = GripAnalysis::CatchDeadline
  Speeds = [-100_000, 0, 87_400, 87_402, 100_000].freeze
  Tasks = %w[match stop rest].freeze

  def check_constraints
    output, status = Open3.capture2("z3", "-T:15", File.join(__dir__, "choice.smt2"))
    lines = output.lines.map(&:strip)
    core = lines.delete_at(1).to_s.scan(/\w+/).sort
    raise "unexpected core" unless core == %w[match_velocity return_to_rest stop_in_reach]
    raise "SMT replay failed" unless status.success? && lines == %w[unsat sat sat sat sat unsat]
    puts "SMT conflict #{core.join(' + ')}. All three group deletions pass."
  end

  def opportunities(speed, delay)
    u = speed/1_000_000r
    d = delay/1_000_000r
    velocity = [0, u, 0]
    hand = Motion::HAND
    # Return to the same point after preparation. Every mode has an actual prefix.
    raise "preparation" unless Motion.stroke?(hand, [0,0,0], hand, velocity,
      0.04r, 16, [0.02r]*3, clock: 3.30r)
    raise "match" unless Motion.path?(:match, 16, 3.34r, 4.037872r, 0, u)
    tasks = ["match"]
    if Motion.path?(:settle, 16, 3.34r, 3.958486r, 0, u)
      tasks << "stop"
    elsif u > 0.0874r
      raise "no proof of stop exclusion"
    end
    # Negative velocities use the reflected zero-displacement problem.
    if u**2 + 32*d*u.abs <= (16*d)**2
      h = (d+u.abs/16)/2
      raise "return" unless Motion.stroke?(hand, velocity, hand, [0,0,0],
        d, 16, [d/2,h,d/2], clock: 3.34r)
      tasks << "rest"
    end
    tasks
  end

  def edges(options)
    initial = ["release", 0, "none", "empty", "C"]
    start = ["prepare", 0, "none", "empty", "empty"]
    graph = [[initial, "Release", start]]
    options.each do |speed, tasks|
      cue = ["cue", speed, "none", "empty", "empty"]
      graph << [start, "Prepare", cue]
      Tasks.each do |task|
        ask = ["answer", speed, task, "empty", "empty"]
        success = tasks.include?(task)
        left = success && task == "stop" ? "C" : "empty"
        finish = [success ? "done" : "lost", speed, task, left, "empty"]
        graph.concat([[cue, "Ask", ask], [ask, "Respond", finish], [finish, "Finish", finish]])
      end
    end
    graph
  end

  # Resolve arbitrary node IDs from tlx's DOT output before comparing labelled edges.
  def graph(path)
    nodes = {}
    links = []
    File.foreach(path) do |line|
      if (edge = line.match(/\A(-?\d+) -> (-?\d+) \[label="(\w+)"/))
        links << edge.captures
      elsif (node = line.match(/\A(-?\d+) \[label="(.*?)",/))
        fields = node[2].gsub('\n', ' ').delete('\\').delete('"').scan(/(\w+) = (-?\w+)/).to_h
        state = %w[phase speed task left right].map { |key| fields.fetch(key) }
        state[1] = Integer(state[1])
        nodes[node[1]] = state
      end
    end
    raise "state count" unless nodes.size == 37 && nodes.values.uniq.size == 37
    links.map { |a,b,event| [nodes.fetch(a), event, nodes.fetch(b)] }
  end

  def verify(delay)
    options = Speeds.to_h { |v| [v, opportunities(v, delay)] }
    common = options.select { |_, tasks| tasks == Tasks }.keys
    Dir.mktmpdir do |dir|
      config = File.read(File.join(__dir__, "Choice.cfg")).sub("13187", delay.to_s)
      File.write(File.join(dir, "Choice.cfg"), config)
      FileUtils.cp(File.join(__dir__, "Choice.tla"), dir)
      command = %w[tlx check Choice.tla -interp]
      output, status = Open3.capture2e(*command, "-dump", "dot,actionlabels", "graph", chdir: dir)
      raise "tlx failed" unless status.success? && output.include?("37 distinct states found")
      raise "graph differs" unless graph(File.join(dir, "graph.dot")).sort == edges(options).sort
      # Invariant failures are required controls. An evaluation error cannot pass.
      {"NoCommonChoice" => common.empty?, "AllCuesSucceed" => false}.each do |inv, holds|
        text, code = Open3.capture2e(*command, "-inv", inv, chdir: dir)
        violation = code.exitstatus == 12 && text.include?("Invariant #{inv} is violated")
        raise "unexpected #{inv}" unless holds ? code.success? : violation
      end
    end
    puts "delay_us=#{delay} states=37 edges=51 classes=#{options.values.uniq.size} common=#{common.inspect}"
    options.each { |speed, tasks| puts "  #{speed} #{tasks.join(' ')}" }
  end
end

Choice.check_constraints
[13_187, 13_188, 15_088, 15_089].each { |delay| Choice.verify(delay) }
