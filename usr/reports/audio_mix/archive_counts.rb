# frozen_string_literal: true

require "digest"
require_relative "signals"

# Two consecutive ZIP entries only. See genres.md for the pinned byte range.
# No artist, song or user identifiers are emitted.
def table(bytes, offset, filename)
  size = bytes.unpack1("@#{offset + 18}V")
  length, extra = bytes.unpack("@#{offset + 26}vv")
  name = bytes.byteslice(offset + 30, length)
  raise "wrong table" unless name == "fma_metadata/#{filename}.csv"
  payload = bytes.byteslice(offset + 30 + length + extra, size)
  Open3.popen2("bzip2", "-dc") do |input, output, process|
    writer = Thread.new do
      input.write(payload)
      input.close
    end
    yield CSV.new(output, row_sep: "\n")
    writer.value
    raise "archive read failed" unless process.value.success?
  end
end

bytes = File.binread(ARGV.fetch(0))
digest = "b70ffbdf07512bbba0a6aa57a53b5d5ebbd4711f771df2add86facde055aea82"
abort "Wrong metadata snapshot" unless Digest::SHA256.hexdigest(bytes) == digest
index = Signals.lookup(Signals.names)
mapping = {}
table(bytes, 19_496_337, "genres") do |csv|
  column = csv.shift.index("title")
  csv.each do |row|
    label = row.fetch(column)
    key = Signals.key(label.gsub("&", "and").tr("è", "e"))
    name = index[key] || ("Musique concrète" if key == "musiqueconcrete")
    mapping[Integer(row.first)] = name if name
  end
end

plays = Hash.new { |h, k| h[k] = [] }
table(bytes, 0, "tracks") do |csv|
  fields = csv.shift.zip(csv.shift)
  tags = fields.index(["track", "genres"])
  listens = fields.index(["track", "listens"])
  raise "wrong columns" unless tags && listens && csv.shift.first == "track_id"
  csv.each do |row|
    next unless row[listens]
    n = Integer(row[listens])
    raise "negative count" if n.negative?
    JSON.parse(row.fetch(tags)).filter_map { |id| mapping[id] }.uniq.each { |name| plays[name] << n }
  end
end

puts "style\ttracks\tmedian_listens"
plays.sort.each do |name, counts|
  counts.sort!
  left, right = counts.values_at((counts.size - 1) / 2, counts.size / 2)
  puts [name, counts.size, (left + right) / 2.0].join("\t")
end
