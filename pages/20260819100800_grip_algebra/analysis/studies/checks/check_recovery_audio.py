"""Validate the rendered comparison against event times, independently of Ruby."""
import csv
from pathlib import Path
import struct
import sys
import wave

root = Path(sys.argv[1])
with wave.open(str(root/'recovery.wav')) as wav:
    assert wav.getparams()[:4] == (1, 2, 24000, 600000)
    blocks = [wav.readframes(120) for _ in range(5000)]
with (root/'recovery.csv').open() as file:
    rows = list(csv.DictReader(file))
assert len(rows) == len(blocks)
assert blocks[:1000] == blocks[3000:4000]
for index, (block, row) in enumerate(zip(blocks, rows)):
    section, t = divmod(index, 1000)
    interval = [31, None, 961, 31, 47][section]
    pulse = t == 0 or (interval and t % interval == 0)
    raw = section < 3 and pulse or t == 0
    expected = 0.25 if pulse else 0
    if section == 4 and pulse:
        expected = (-1)**(t//47) * min(1, 0.25 * 2**(t//47))
    assert int(row['frame']) == index*120 and int(row['tick']) == t
    assert float(row['raw']) == (0.25 if raw else 0)
    assert float(row['output']) == expected
    assert (row['clipped'] == 'true') == bool(section == 4 and pulse and t >= 141)
    samples = struct.unpack('<120h',block)
    assert samples[0] == samples[-1] == 0 and max(map(abs,samples)) <= 7200
    assert any(samples) == bool(pulse)
    if pulse:
        assert (samples[6] > 0) == (expected > 0)
print('25 seconds checked, 5000 ticks, sections one and four identical')
