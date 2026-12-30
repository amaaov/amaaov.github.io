"""Finite controls for empty-hand exposure, contact load and timing resolution."""
from collections import Counter, defaultdict
from fractions import Fraction as Q
from itertools import combinations, permutations, product
import json

DWELLS = (Q(1, 2), Q(1), Q(3, 2), Q(7, 4))
WITNESS = (((0, 4), (2, 6), (1, 5), (3, 7)),
           ((0, 4), (0, 6), (1, 7), (3, 9)))


def schedules(period):
    routes = []
    for size in range(1, period // 4 + 1):
        for path in combinations(range(0, period, 2), size):
            if all(b - a in (4, 6) for a, b in zip(path, path[1:] + (path[0] + period,))):
                routes.append(path)
    odd = [tuple(x + 1 for x in path) for path in routes]
    return product(routes, routes, odd, odd)


def packets(period, paths):
    counts = Counter(beat for path in paths for beat in path)
    return tuple(counts[i] for i in range(period))


def exposure(calendar, dwell):
    releases = [i for i, size in enumerate(calendar) if size]
    following = releases[1:] + [releases[0] + len(calendar)]
    return sum(max(Q(0), b - a - dwell) for a, b in zip(releases, following)) / len(calendar)


def phase_control():
    rows = []
    for shift in (0, 6):
        right = tuple((b + shift) % 10 for b in (3, 9))
        p = packets(10, ((4, 8), (4, 8), right, right))
        occupied = {(2*i - j) % 20 for i, size in enumerate(p) if size for j in (1, 2, 3)}
        # Begin inside a hold to keep gaps across the seam intact.
        first = min(occupied)
        trace = ''.join('x' if (first+t) % 20 in occupied else '.' for t in range(20))
        lengths = [Q(len(run), 2) for run in trace.split('x') if run]
        rows.append(dict(calendar=''.join(map(str, p)), gaps=sorted(lengths)))
    return rows


def comparisons(period, distinct):
    groups = defaultdict(Counter)
    for paths in schedules(period):
        # With heights 4 and 6, route length and period fix both multiplicities.
        key = tuple(map(len, paths))
        calendar = packets(period, paths)
        if distinct:
            calendar = min(calendar[i:] + calendar[:i] for i in range(0, period, 2))
            groups[key][calendar] = 1
        else:
            groups[key][calendar] += 1
    counts = [[0, 0, 0] for _ in DWELLS]
    for group in groups.values():
        values = {p: [exposure(p, d) for d in DWELLS] for p in group}
        for a, b in combinations(sorted(group, key=lambda p: p.count(2)), 2):
            if a.count(2) == b.count(2):
                continue
            for row, x, y in zip(counts, values[a], values[b]):
                row[1 + (y > x) - (y < x)] += group[a] * group[b]
    return counts


def crossovers(period):
    groups = defaultdict(Counter)
    for paths in schedules(period):
        p = packets(period, paths)
        adjacent = sum(a == b == 0 for a, b in zip(p, p[1:] + p[:1]))
        groups[tuple(map(len, paths))][p.count(0), adjacent] += 1
    counts = Counter()
    for group in groups.values():
        for (z, w), (u, v) in combinations(sorted(group), 2):
            if u > z and v < w:
                root = 1 + Q(u - z, u - z + w - v)
                counts[str(root)] += group[z, w] * group[u, v]
    return dict(sorted(counts.items()))


def load(h, shift):
    # Force in units of one ball's weight. Period ten, unit knot spacing.
    pulse = [0, 1, h, 1, 0] + [0] * 5
    scale = Q(10) / (2 + h)
    total = [scale * (x + pulse[i - shift]) for i, x in enumerate(pulse)]
    square = sum(a*a + a*b + b*b for a, b in zip(total, total[1:] + total[:1]))
    return max(total), square / 30


# Complete catch-to-throw pairs from Voss, Table 2, in 1/30 s steps.
HOLDS = ((13, 21), (19, 28), (26, 35), (33, 44), (41, 48), (49, 59), (54, 62))


def gaps(holds):
    end = 14
    empty = []
    for start, finish in sorted(holds):
        if start > end:
            empty.append(start - end)
        end = max(end, finish)
    assert end >= 61
    return empty


def timing():
    lengths = [b - a for a, b in HOLDS]
    mean = Q(sum(lengths), len(lengths))
    other = []
    for i, (a, b) in enumerate(HOLDS):
        hand = lengths[i % 2::2]
        other.append((b - Q(sum(hand) - (b - a), len(hand) - 1), b))
    histogram = Counter()
    for left, right in product(set(permutations(lengths[::2])), set(permutations(lengths[1::2]))):
        holds = [(b - (left, right)[i % 2][i // 2], b) for i, (_, b) in enumerate(HOLDS)]
        assert all(a >= b for (_, b), (a, _) in zip(holds, holds[2:]))
        histogram[sum(gaps(holds))] += 1
    return dict(observed=gaps(HOLDS), common_dwell=gaps([(b - mean, b) for _, b in HOLDS]),
                other_same_hand=gaps(other), expanded=gaps([(a - 1, b + 1) for a, b in HOLDS]),
                contracted=gaps([(a + 1, b - 1) for a, b in HOLDS]),
                permuted_empty_ticks=dict(sorted(histogram.items())))


if __name__ == '__main__':
    result = dict(dwell_beats=DWELLS, order=['less', 'equal', 'more'],
                  pairs={p: dict(labelled=comparisons(p, False), unique=comparisons(p, True),
                                crossover_beats=crossovers(p))
                         for p in (10, 12, 14)},
                  witness=[dict(calendar=packets(10, paths),
                                share=[exposure(packets(10, paths), d) for d in DWELLS])
                           for paths in WITNESS],
                  peak_and_mean_square={str(h): [load(h, s) for s in (1, 2)]
                                        for h in (Q(1, 10), Q(1, 2), Q(1), Q(2))},
                  phase_control=phase_control(), timing=timing())
    print(json.dumps(result, default=str, indent=2))
