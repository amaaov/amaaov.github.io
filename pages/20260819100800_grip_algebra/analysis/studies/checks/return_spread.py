"""Marked waiting words. Variance keys are p squared times population variance."""
from collections import Counter
from itertools import combinations
import json
from math import comb, gcd

from return_order import ranks


def validate(p, m, u, cap):
    if (any(type(x) is not int for x in (p, m, u, cap)) or p < 1
            or u not in (0, 1) or not u <= m <= cap):
        raise ValueError('expected positive period and integer floor <= mean <= deadline')


def maximum(p, m, u, cap):
    """Return the sharp numerator, multiplicity and one attaining release word."""
    validate(p, m, u, cap)
    if cap == u:
        return 0, 1, (u,)*p
    d = cap-u
    highs, rest = divmod(p*(m-u), d)
    groups = gcd(p, d)
    length = p//groups
    full, prefix = divmod(highs, length)
    word = [u]*p
    for start in range(full):
        for j in range(length):
            word[(start+j*d) % p] = cap
    if rest:
        # The residual step closes one partial orbit of the high step.
        for j in range(prefix):
            word[(full+j*d) % p] = cap
        word[(full+prefix*d) % p] = u+rest
        count = p*comb(groups-1, full)
    else:
        count = comb(groups, full)
    peak = p*p*(m-u)*(cap-m) - p*rest*(d-rest)
    return peak, count, tuple(word)


def spectrum(p, m, u, cap):
    """Count all closed paths by variance numerator and number of overtakes."""
    validate(p, m, u, cap)
    limit = min(cap, u+p*(m-u))
    steps = {}
    for ages in combinations(range(1, limit+1), m):
        moves = []
        available = (0,)+ages
        for index in range(u, m+1):
            k = available[index]
            after = tuple(a+1 for a in available if a != k)
            if not after or after[-1] <= limit:
                moves.append((after, p*(k-m)**2, m-index))
        steps[ages] = moves

    result = Counter()
    for start in steps:
        layer = {(start, 0, 0): 1}
        for _ in range(p):
            following = Counter()
            for (ages, v, o), n in layer.items():
                for after, dv, passed in steps[ages]:
                    following[after, v+dv, o+passed] += n
            layer = following
        for (ages, v, o), n in layer.items():
            if ages == start:
                result[v, o] += n
    return result


def inversions(word):
    """Enumerate pairs on the lifted line, marking the earlier release."""
    count = starts = ends = 0
    for i, k in enumerate(word):
        for j in range(i+1, i+k):
            gap = i+k-j-word[j % len(word)]
            if gap > 0:
                count += 1
                starts += j-i
                ends += gap
    return count, starts, ends


def recover(sums, m):
    """Recover a marked word from one period of post-catch age sums."""
    p = len(sums)
    if not p or type(m) is not int or m < 0 or any(type(a) is not int for a in sums):
        raise ValueError('expected integer age totals and inventory')
    word = [None]*p
    for j, a in enumerate(sums):
        k = m+sums[j-1]-a
        i = (j-k) % p
        if k < 0 or word[i] is not None:
            raise ValueError('impossible return assignment')
        word[i] = k
    if ranks(word)[2] != list(sums):
        raise ValueError('inconsistent absolute ages')
    return tuple(word)


def examples():
    cases = []
    for p, m, u, cap in [(5, 3, 1, 5), (6, 3, 1, 5), (6, 2, 1, 5), (3, 3, 0, 9)]:
        peak, count, word = maximum(p, m, u, cap)
        bins = spectrum(p, m, u, cap)
        cases.append(dict(period=p, mean=m, floor=u, cap=cap, peak=peak, maximizers=count,
                          witness=word, bins=[dict(numerator=v, overtakes=o, words=n)
                                              for (v, o), n in sorted(bins.items())]))
    pair = []
    for word in [(1, 3, 5, 2, 4), (1, 4, 2, 5, 3)]:
        _, _, sums, pooled = ranks(word)
        count, starts, ends = inversions(word)
        pair.append(dict(word=word, sums=sums, pooled=pooled, overtakes=count,
                         release_distance=starts, catch_distance=ends))
    return dict(cases=cases, matched_histogram=pair)


if __name__ == '__main__':
    print(json.dumps(examples(), indent=2))
