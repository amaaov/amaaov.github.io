# frozen_string_literal: true

require "digest"
require_relative "signals"

# Published checksums identify the six archives. Reject even a readable partial input.
archives = {
  "lastfm" => %w[797a4d6dfcdbe9c405f336225a97fd9e 9fc1ced2b4317993ad91fd59e718f7ef],
  "discogs" => %w[062fc31d1d74ee9f36718eb2a934be79 1b9ae2055c3b4b32c5219ee93992de9e],
  "tagtraum" => %w[91c1f0a325e8972dc63a02f8632b52be 3ff8d4dec1d43bdc791b8a502eedba5b]
}
dir = ARGV.fetch(0)
names = Signals.names
index = Signals.lookup(names)
puts "sample\tstyle\tpartner\tvalue"

def emit(sample, counts)
  counts.sort.each { |labels, n| puts [sample, labels[0], labels[1], n].join("\t") }
end

archives.each do |source, checksums|
  %w[train validation].zip(checksums).each do |split, checksum|
    sample = "#{source}-#{split}"
    path = File.join(dir, "genre-#{sample}.bz2")
    raise "unexpected archive #{sample}" unless Digest::MD5.file(path).hexdigest == checksum
    counts = Hash.new(0)
    IO.popen(["bzip2", "-dc", path]) do |io|
      raise "schema" unless io.gets.start_with?("recordingmbid\treleasegroupmbid\tgenre1\t")
      io.each_line do |line|
        # Discard both metadata identifiers. Count each playable tag once per row.
        labels = Signals.tags(line.chomp.split("\t").drop(2), index)
        counts[[]] += 1
        labels.each { |name| counts[[name]] += 1 }
        labels.combination(2) { |pair| counts[pair] += 1 }
      end
    end
    raise "decompression failed" unless $?.success?
    emit(sample, counts)
  end
end

path = File.join(dir, "genre-vocabulary.csv")
digest = "d89b128f0ff0457e60526268f73b53d019a2ac9d60be253f375eab0f802ae6e4"
raise "unexpected vocabulary" unless Digest::SHA256.file(path).hexdigest == digest
refs = {}
CSV.foreach(path, headers: true) do |row|
  next unless row["has_genre"] == "t"
  name = index[Signals.key(row["name"])]
  next unless name
  raise "duplicate reference count for #{name}" if refs.key?([name])
  refs[[name]] = Integer(row["ref_count"])
end
emit("references", refs)

# Figure 1, common labels in decreasing selection order. No bar heights inferred.
profile = ["Rock", "Punk", "Techno", "Folk", "Jazz", "Afrobeat", "Funk", "Drum and bass",
           "Screamo", "Shoegaze", "Jungle", "Bossa nova", "Breakcore", "Acousmatic", "Post-punk"]
raise "unmatched profile" unless (profile - names).empty?
emit("profiles", profile.reverse.each_with_index.to_h { |name, i| [[name], i + 1] })
