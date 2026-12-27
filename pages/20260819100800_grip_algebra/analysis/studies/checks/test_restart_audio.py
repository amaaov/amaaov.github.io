"""Cross-check the stereo comparison by absolute next-catch times."""
from pathlib import Path
import csv
import struct
import tempfile
import unittest
import wave

from restart_audio import render


class RestartAudio(unittest.TestCase):
    def test_alignment(self):
        with tempfile.TemporaryDirectory() as output:
            render(Path(output))
            with wave.open(str(Path(output)/'restart.wav')) as wav:
                self.assertEqual(wav.getparams()[:4], (2, 2, 24000, 360000))
                with (Path(output)/'restart.csv').open() as data:
                    rows = list(csv.DictReader(data))
                self.assertEqual(len(rows), 3000)
                for section, spacing in enumerate([30,31,32]):
                    ready = [0,15]
                    common = []
                    for t in range(1000):
                        catches = [t >= r and t % 31 != 30 for r in ready]
                        if all(catches):
                            common.append(t)
                        row = rows[section*1000+t]
                        self.assertEqual(list(map(int,row.values())),
                                         [(section*1000+t)*120,t,spacing,*catches])
                        samples = struct.unpack('<240h',wav.readframes(120))
                        for channel in [0,1]:
                            signal = samples[channel::2]
                            self.assertEqual(any(signal), catches[channel])
                            self.assertEqual((signal[0],signal[-1]),(0,0))
                            self.assertLessEqual(max(map(abs,signal)),6000)
                            if catches[channel]:
                                ready[channel] = t+spacing
                    self.assertEqual(common,list(range(465,1000,31)) if section==0 else [])
