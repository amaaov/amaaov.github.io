"""One release per turn, alternating hands of capacity one, distinct events."""
from itertools import product
from typing import NamedTuple


class Score(NamedTuple):
    held: tuple       # occupancy immediately after each release
    signed: tuple     # positive catch, negative release, both point forward

    @property
    def flights(self):
        return tuple(-x for x in self.signed if x < 0)


def destinations(s):
    """The cut before each destination release, indexed by source release."""
    p = len(s)
    if not p or any(type(h) is not int or h < 1 for h in s):
        raise ValueError('expected positive integer release distances')
    pi = tuple((i + h - 1) % p for i, h in enumerate(s))
    if len(set(pi)) != p:
        raise ValueError('two throws feed the same release')
    return pi


def schedules(s):
    """Forward reference. Place actual catches between releases on the lifted line."""
    p = len(s)
    pi = destinations(s)
    late = {pi[i] for i, h in enumerate(s) if h == 1}
    choices = [(0,) if i in late else (0, 1) for i in range(p)]
    for held in product(*choices):
        gaps = []
        for i in range(p):
            gap = ([] if held[i] else [i+1]) + ([i+2] if held[(i+1) % p] else [])
            gaps.append((gap, gap[::-1]) if len(gap) == 2 else (gap,))
        for order in product(*gaps):
            releases, catches = [], [None] * p
            t = 0
            for i, gap in enumerate(order):
                releases.append(t)
                t += 1
                for k in gap:
                    catches[k % p] = t - 2*p*(k // p)
                    t += 1
            signed = [0] * (2*p)
            for i, height in enumerate(s):
                turns, j = divmod(i + height, p)
                signed[releases[i]] = releases[i] - (catches[j] + turns*2*p)
                signed[catches[j] % (2*p)] = releases[j] - catches[j]
            yield Score(held, tuple(signed))


def projection(signed):
    """Follow successive arrows on the periodic lift, counting releases only."""
    m = len(signed)
    if not m or any(type(x) is not int or x == 0 for x in signed):
        raise ValueError('expected nonzero signed event distances')
    end = [(i + abs(x)) % m for i, x in enumerate(signed)]
    if len(set(end)) != m or any(signed[j]*x >= 0 for j, x in zip(end, signed)):
        raise ValueError('expected a permutation between opposite signs')
    releases = [i for i, x in enumerate(signed) if x < 0]
    rank = {i: k for k, i in enumerate(releases)}
    result = []
    for i in releases:
        j = i - signed[i]
        turns, slot = divmod(j + signed[j % m], m)
        result.append(turns * len(releases) + rank[slot] - rank[i])
    return tuple(result)


def trace(signed):
    """Count held arcs across the seam, then follow unit changes."""
    projection(signed)
    m = len(signed)
    q = sum((i+x)//m for i, x in enumerate(signed) if x > 0)
    result = []
    for x in signed:
        q += 1 if x > 0 else -1
        result.append(q)
    return tuple(result)
