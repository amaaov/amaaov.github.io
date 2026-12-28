# frozen_string_literal: true

require_relative "../../../usr/reports/audio_mix/tables"

RSpec.describe MixTables do
  let(:data) { JSON.parse(File.read(File.join(REPO_ROOT, "usr/reports/audio_mix/tables.json"))) }

  it "checks both shared and explicit units exactly" do
    expect(described_class.interval("1–2 kHz", "Hz")).to eq([1000, 2000])
    expect(described_class.interval("700 Hz–1,5 kHz", "Hz")).to eq([700, 1500])
    expect(described_class.interval("1,5:1–2:1", ":1")).to eq([3r / 2, 2])
    expect { described_class.check(data) }.to output(/Tables valid/).to_stdout
  end

  it "rejects a gap and an overlap at a band boundary" do
    %w[41–80 39–80].each do |range|
      data["spectrum"][1] = "#{range} Hz"
      expect { described_class.check(data) }.to raise_error(/gap or overlap/)
    end
  end

  it "rejects a half millisecond rounded down" do
    data["tempo"][0][-1] = "187 ms"
    expect { described_class.check(data) }.to raise_error(/tempo 80 BPM/)
  end

  it "rejects the loss of a registered row" do
    data["period"].pop
    expect { described_class.check(data) }.to raise_error(/period/)
  end

  it "rejects inverted compression ranges" do
    data["compressor"][2][1] = "5:1–3:1"
    expect { described_class.check(data) }.to raise_error(/bad range/)
  end
end
