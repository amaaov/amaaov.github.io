"""Stream the pinned positions and anonymous shape indices to the local scorer."""
from collections import Counter
from itertools import combinations, groupby
from math import dist
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "lean/validation"))
from proximity import clips, entries


def shape(row):
    # Ignore label permutation, translation, rotation and reflection in the overlap check.
    return tuple(sorted(round(dist(a, b), 5) for a, b in combinations(row.values(), 2)))


def collapsed(row):
    return all(v == (0, 0, 0) for v in row.values())


def breaks(rows, radius):
    counts = Counter()
    groups = []
    for missing, run in groupby(rows, collapsed):
        block = list(run)
        if missing:
            counts.update(zero_frames=len(block), runs=1)
        else:
            groups.extend(entries(block, radius))
    counts["interior_entries"] = sum(map(len, groups))
    for a, b in zip(rows, rows[1:]):
        if collapsed(a) != collapsed(b):
            counts["to_zero" if collapsed(b) else "from_zero"] += sum(map(len, entries([a,b], radius)))
    counts["raw"] = sum(map(len, entries(rows, radius)))
    assert counts["raw"] == counts["to_zero"] + counts["from_zero"] + counts["interior_entries"]
    return counts


def hands(rows, radius, right_first=False):
    # Swapping input and output labels reverses only the nearest-hand tie rule.
    if right_first:
        rows = [dict(row, L=row["R"], R=row["L"]) for row in rows]
    counts = Counter(pair[-1] for group in entries(rows, radius) for pair in group)
    order = "RL" if right_first else "LR"
    return tuple(counts[h] for h in order)


def audit(path):
    records = [rows for _, rows in clips(path)]
    for long in (False, True):
        group = [rows for rows in records if (len(rows)>140) == long]
        print("long" if long else "short", "clips with breaks", sum(any(map(collapsed,c)) for c in group))
        steps = [(dist(a[k],b[k]), collapsed(a) or collapsed(b)) for c in group
                 for a,b in zip(c,c[1:]) for k in a]
        print("steps", len(steps), "over 0.1", sum(d>0.1 for d,_ in steps),
              "interior over 0.1", sum(d>0.1 and not broken for d,broken in steps))
    for r in (0.11, 0.14, 0.17):
        totals = Counter()
        for c in records:
            totals.update(breaks(c, r))
            for variant in (False, True):
                left, right = hands(c, r, variant)
                prefix = "right_tie" if variant else "left_tie"
                totals.update({prefix+"_L": left, prefix+"_R": right})
            for missing, run in groupby(c, collapsed):
                if not missing:
                    rows = list(run)
                    left, right = hands(rows, r)
                    assert (left, right) == hands(rows, r, True)
                    totals.update(interior_L=left, interior_R=right)
        print(r, *[f"{k}={totals[k]}" for k in sorted(totals)])


if __name__ == "__main__" and sys.argv[1] == "--audit":
    audit(Path(sys.argv[2]))
elif __name__ == "__main__":
    shapes = {}
    for _, rows in clips(Path(sys.argv[1])):
        print(len(rows))
        for row in rows:
            print(shapes.setdefault(shape(row), len(shapes)),
                  *(v for label in "123LR" for v in row[label]))
