"""Reproduce the tables using cyclic rotations of complete binary traces."""
import json
from itertools import permutations, product

CHANNELS = (1, 2, 4)
RELEASES = ((0, 1, 2), (0, 2, 4))


def trace(releases, ticks, unit=2):
    return tuple(sum(bit for bit, r in zip(CHANNELS, releases)
                     if 0 < (unit*r - j) % (5*unit) <= ticks)
                 for j in range(5*unit))


def rotations(word):
    for i in range(len(word)):
        yield word[i:] + word[:i]


def rename(word, order):
    return tuple(sum(new for old, new in zip(CHANNELS, order) if mask & old)
                 for mask in word)


def mixed(word):
    return tuple(v not in (0, 7) for v in word)


def holes(word, capacity):
    for i, bit in product(range(10), CHANNELS):
        edited = list(word)
        edited[i] ^= bit
        variants = [word]
        if capacity == 3 or edited[i] != 7:
            variants.append(tuple(edited))
        signs = {min(rotations(mixed(w))) for w in variants}
        labelled = {min(rotations(rename(w, p)))
                    for w in variants for p in permutations(CHANNELS)}
        yield {sum(s) for s in signs}, signs, labelled


def count(ticks, capacity):
    first, second = [list(holes(trace(r, ticks), capacity)) for r in RELEASES]
    ordered = sequence = channels = 0
    for a, b in product(first, second):
        ordered += max(a[0]) < min(b[0])
        sequence += a[1].isdisjoint(b[1])
        channels += a[2].isdisjoint(b[2])
    return dict(ticks=ticks, capacity=capacity, ordered=ordered,
                sequence=sequence, channels=channels)


def surviving_pairs(word):
    # The missing channel is absent throughout. Compare only the two survivors.
    for a, b in ((1, 2), (2, 4), (1, 4)):
        yield min(min(rotations(tuple((bool(m & x), bool(m & y)) for m in word)))
                  for x, y in ((a, b), (b, a)))


def whole_channel(ticks):
    first, second = [list(surviving_pairs(trace(r, ticks))) for r in RELEASES]
    return sum(a != b for a, b in product(first, second))


def separation(ticks, unit):
    a, b = [trace(r, ticks, unit) for r in RELEASES]
    s = min(sum(x != y for x, y in zip(mixed(a), v)) for v in rotations(mixed(b)))
    p = min(sum(bin(x ^ y).count('1') for x, y in zip(a, v))
            for order in permutations(CHANNELS) for v in rotations(rename(b, order)))
    assert s == min(2*ticks, 3*unit-ticks)
    assert p == 2*min(unit, ticks)
    return [ticks, s, p]


if __name__ == '__main__':
    unit = 20
    results = {
        'holes': [count(d, cap) for d in range(1, 5) for cap in (3, 2)],
        'wholeChannelDistinctOutOfNine': [whole_channel(d) for d in range(1, 5)],
        'ticksPerBeatForSweep': unit,
        'dwellMixedAndChannelTicks': [separation(d, unit) for d in range(2*unit+1)]
    }
    print(json.dumps(results, indent=2))
