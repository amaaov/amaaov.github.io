# frozen_string_literal: true

# Run with Ruby -r pointing to the research-cycle delay_probe.rb.
# Each 5 ms sample is rendered by the same short, faded click.
RATE = 24_000
FRAMES = RATE / 200
TICKS = 1000
CLICK = Array.new(FRAMES) do |j|
  window = Math.sin(Math::PI * j / (FRAMES-1))**2
  (7200 * window * Math.sin(2*Math::PI * j / 24)).round
end

def waits(spacing)
  ready = 0
  Array.new(TICKS) do |t|
    if t < ready
      0.0
    elsif (t % 31).zero?
      0.25
    else
      ready = t + spacing
      0.0
    end
  end
end

def render(path, samples)
  pcm = samples.pack("s<*")
  header = ["RIFF",36+pcm.bytesize,"WAVEfmt ",16,1,1,RATE,2*RATE,2,16,
            "data",pcm.bytesize].pack("a4Va8VvvVVvva4V")
  File.binwrite(path,header+pcm)
end

abort "Load delay_probe.rb with ruby -r and supply an output directory" unless defined?(DelayProbe) && ARGV.one?
out = ARGV.first
panels = [[30,31,0],[31,31,0],[32,31,0],[31,31,1],[31,47,-2]]
samples = []
File.open(File.join(out,"recovery.csv"),"w") do |csv|
  csv.puts "frame,tick,spacing,lag,gain,raw,output,clipped"
  panels.each do |spacing,lag,gain|
    probe = DelayProbe.new(lag,gain)
    waits(spacing).each_with_index do |x,t|
      y, clipped = probe.step(x)
      csv.puts [samples.size,t,spacing,lag,gain,x,y,clipped].join(",")
      CLICK.each { |a| samples << (a*y).round }
    end
  end
end
render(File.join(out,"recovery.wav"),samples)
