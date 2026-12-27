"""One click per catch, with the same external clock in both channels."""
from pathlib import Path
import math
import struct
import sys
import wave


def render(directory):
    frames = 120
    click = [round(6000 * math.sin(math.pi*i/(frames-1))**2 *
                   math.sin(2*math.pi*i/24)) for i in range(frames)]
    with wave.open(str(directory/'restart.wav'), 'wb') as wav, (directory/'restart.csv').open('w') as log:
        wav.setparams((2,2,24000,0,'NONE','not compressed'))
        log.write('frame,tick,spacing,left,right\n')
        for spacing in (30,31,32):
            remaining = [0,15]
            for t in range(1000):
                hits = [int(r == 0 and t % 31 != 30) for r in remaining]
                log.write(f'{wav.tell()},{t},{spacing},{hits[0]},{hits[1]}\n')
                samples = [v*h for v in click for h in hits]
                wav.writeframesraw(struct.pack('<240h',*samples))
                remaining = [spacing-1 if h else max(r-1,0) for h,r in zip(hits,remaining)]


if __name__ == '__main__':
    render(Path(sys.argv[1]))
