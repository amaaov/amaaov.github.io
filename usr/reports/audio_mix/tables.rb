# frozen_string_literal: true

require "json"

module MixTables
  module_function

  ROWS = {
    "spectrum" => 11, "instruments" => 13, "highpass" => 10, "complementary" => 5,
    "dynamic" => 6, "sidechain" => 4, "period" => 7, "compressor" => 10, "tempo" => 5,
    "multiband" => 5, "harmonics" => 6
  }.freeze

  # Preserve the numeric cells and labels of the supplied Finnish edition.
  # The descriptive columns and external sources do not enter the calculation.
  def extract(path)
    text = File.read(path, encoding: "UTF-8").gsub("\r\n", "\n")
    tables = text.scan(/(?:^\|.*\|[ \t]*\n)+/).map do |block|
      block.lines.map { |line| line.strip.split("|").drop(1).map(&:strip) }
    end
    extract_table = lambda do |header|
      matches = tables.select { |table| table.first.take(header.size) == header }
      raise "missing or ambiguous #{header}" unless matches.one?
      rows = matches.first.drop(2)
      raise "invalid table #{header}" unless rows.all? { |r| r.size == matches.first.first.size }
      rows
    end
    sidechain = text.split("## Menetelmä C", 2).fetch(1).split("\n#", 2).first
    {
      "spectrum" => extract_table.call(["Taajuusalue"]).map(&:first),
      "instruments" => extract_table.call(["Instrumentti", "Paino ja runko"]),
      "highpass" => extract_table.call(["Instrumentti", "HPF"]),
      "complementary" => extract_table.call(["Taajuus", "Bassorumpu"]),
      "dynamic" => extract_table.call(["Parametri", "Asetus"]),
      "sidechain" => sidechain.scan(/^- (.+)$/).flatten,
      "period" => extract_table.call(["Taajuus", "Yhden jakson kesto"]),
      "compressor" => extract_table.call(["Instrumentti", "Ratio"]),
      "tempo" => extract_table.call(["Tempo", "Neljäsosa"]),
      "multiband" => extract_table.call(["Alue"]).map(&:first),
      "harmonics" => extract_table.call(["Komponentti", "Taajuus"])
    }
  end

  def snapshot(path)
    entries = extract(path).map do |key, rows|
      "  #{key.to_json}: [\n    #{rows.map(&:to_json).join(",\n    ")}\n  ]"
    end
    "{\n#{entries.join(",\n")}\n}\n"
  end

  def quantity(cell, unit)
    match = /\A(\d+(?:,\d+)?)(k?)#{Regexp.escape(unit)}\z/.match(cell.delete(" "))
    raise "bad quantity #{cell}" unless match && (unit == "Hz" || match[2].empty?)
    Rational(match[1].tr(",", ".")) * (match[2] == "k" ? 1000 : 1)
  end

  def interval(cell, unit, minimum: 0)
    left, right, extra = cell.split("–", -1)
    raise "extra endpoint" if extra
    if right && !left.end_with?(unit)
      left += right.end_with?("kHz") ? "kHz" : unit
    end
    a = quantity(left, unit)
    b = right ? quantity(right, unit) : a
    raise "bad range #{cell}" unless a.positive? && minimum <= a && a <= b && (!right || a < b)
    [a, b]
  end

  def partition(cells)
    edge = 20
    cells.each do |cell|
      a, b = interval(cell, "Hz")
      raise "gap or overlap at #{cell}" unless a == edge && a < b
      edge = b
    end
    raise "missing upper bound" unless edge == 20_000
  end

  def check(data)
    ROWS.each do |name, count|
      raise "missing or extra #{name} rows" unless data.fetch(name).size == count
    end
    %w[spectrum multiband].each { |key| partition(data.fetch(key)) }
    data.fetch("period").each do |hz, ms|
      raise "period #{hz}" unless quantity(hz, "Hz") * quantity(ms, "ms") == 1000
    end
    rounded = 0
    data.fetch("tempo").each do |tempo, *cells|
      bpm = quantity(tempo, "BPM")
      raise "tempo" unless bpm.positive? && cells.size == 3
      cells.each_with_index do |ms, i|
        exact = 60_000 / (bpm * 2**i)
        raise "tempo #{tempo}" unless exact.round(half: :up) == quantity(ms, "ms")
        rounded += 1 unless exact.denominator == 1
      end
    end
    data.fetch("harmonics").each_with_index do |(_, hz), i|
      raise "harmonic #{i + 1}" unless quantity(hz, "Hz") == (i + 1) * 50
    end
    instruments = data.fetch("instruments")
    raise "unbounded pad" unless instruments.last.first == "Syntetisaattorimatto"
    instruments[0...-1].each do |_, body, detail, risks|
      [body, detail, *risks.split(", ")].each do |cell|
        a, b = interval(cell, "Hz")
        raise "outside chart" unless 20 <= a && b <= 20_000
      end
    end
    data.fetch("highpass").each do |_, hz, slope|
      interval(hz, "Hz")
      interval(slope, "dB/oktaavi")
    end
    data.fetch("compressor").each do |_, ratio, attack, release, reduction|
      interval(ratio, ":1", minimum: 1)
      interval(attack, "ms")
      interval(release.delete_prefix("Auto tai "), "ms")
      interval(reduction, "dB")
    end
    raise "sidechain" unless data.fetch("sidechain") == [
      "Ratio 3:1", "Attack 2–10 ms", "Release 60–150 ms", "Vaimennus 2–4 dB voimakkaimmilla iskuilla"
    ]
    raise "dynamic" unless data.fetch("dynamic").map(&:last) == ["Laulu", "2,5 kHz", "1,0", "−3 dB", "10 ms", "150 ms"]
    contrasts = data.fetch("complementary").map do |hz, drum, bass|
      shifts = [drum, bass].map do |cell|
        next 0 if cell == "Ennallaan"
        sign = { "+" => 1, "−" => -1 }.fetch(cell[0])
        sign * quantity(cell[1..].delete_suffix(" tarvittaessa"), "dB")
      end
      [quantity(hz, "Hz"), shifts.first - shifts.last]
    end
    raise "contrast" unless contrasts == [[60, 4], [100, -4], [300, -2], [900, -1.5r], [3000, 1.5r]]
    puts "Tables valid. Tempo cells rounded to whole ms: #{rounded} of 15."
  end
end

if $PROGRAM_NAME == __FILE__
  abort "usage: ruby tables.rb guide.txt" unless ARGV.one?
  print MixTables.snapshot(ARGV.first)
end
