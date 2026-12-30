"""Compare simultaneous entries into nearest-hand regions in Outram's JuggleMoves.zip."""
import csv
import io
import math
import sys
import zipfile
from collections import Counter
from hashlib import sha256
from pathlib import Path


def frames(raw):
    rows = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
    columns = {axis + label for axis in "XYZ" for label in "123LR"}
    if set(rows.fieldnames) != columns or len(rows.fieldnames) != len(columns):
        raise ValueError(rows.fieldnames)
    for row in rows:
        if None in row or not all(math.isfinite(float(x)) for x in row.values()):
            raise ValueError("Invalid frame")
        yield {label: tuple(float(row[axis + label]) for axis in "XYZ") for label in "123LR"}


def entries(sequence, radius):
    previous = None
    groups = []
    for frame in sequence:
        current = set()
        for ball in "123":
            distance, hand = min((math.dist(frame[ball], frame[h]), h) for h in "LR")
            if distance < radius:
                current.add(ball + hand)
        if previous is not None and current - previous:
            groups.append(tuple(sorted(current - previous)))
        previous = current
    return tuple(groups)


def clips(path):
    if sha256(path.read_bytes()).hexdigest() != "9f8251a5948a7fb94f611069b837d65044cdcb04aa17d3808e21517fe2d0ac67":
        raise ValueError("Unexpected archive version")
    with zipfile.ZipFile(path) as archive:
        for file in archive.infolist():
            if not file.filename.endswith(".csv"):
                continue
            yield file.filename, list(frames(archive.read(file)))


def compare(path):
    totals = Counter()
    for name, sequence in clips(path):
        totals.update(files=1, frames=len(sequence))
        results = set()
        for radius in (0.11, 0.14, 0.17):
            groups = entries(sequence, radius)
            totals[radius] += sum(map(len, groups))
            results.add(groups)
            if Path(name).name == "cL.csv":
                print(name, len(sequence), radius, groups)
        totals["same"] += len(results) == 1
        totals["all distinct"] += len(results) == 3
    return totals


if __name__ == "__main__":
    print(compare(Path(sys.argv[1])))
