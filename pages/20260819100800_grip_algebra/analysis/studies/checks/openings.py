"""One tick of dwell before release. Binary words have one slot per tick."""
from collections import Counter
from fractions import Fraction as Q
import json


def rhythm(m, d):
    n = 8*m
    heights = [0]*n
    for t, h in [(0, 5*m), (4*m, 4*m), (5*m, 7*m), (d, 2*m), (2*m+d, 6*m)]:
        heights[t] = h
    assert sum(heights) == 3*n
    assert sorted((t+h) % n for t, h in enumerate(heights)) == list(range(n))
    # Follow the same ball through two copies of the schedule.
    releases = [i for i, h in enumerate(heights) if h]
    named = ['-']*(2*n)
    for start, label in [(0, 'A'), (4*m, 'B'), (d % n, 'C')]:
        t = start
        while True:
            assert named[t-1] == '-' and heights[t % n] > 0
            assert t % 2 == int(label == 'C')
            named[t-1] = label
            t = (t + heights[t % n]) % (2*n)
            if t == start:
                break
    assert Counter(named) == {'A': 3, 'B': 3, 'C': 4, '-': 2*n-10}
    gaps = [b-a-1 for a, b in zip(releases, releases[1:]+[n])]
    return named, sorted(g for g in gaps if g), heights


def signal(heights):
    return ''.join('1' if x else '0' for x in heights)


def words(s, k):
    return Counter((s+s)[i:i+k] for i in range(len(s)))


def peak(s, a):
    state = Q(0)
    for bit in s:
        state = a*state + int(bit)
    initial = state = state/(1-a**len(s))
    values = []
    for bit in s:
        state = a*state + int(bit)
        values.append(state)
    assert state == initial
    return max(values), sum(v*v for v in values)/len(s)


def available(gaps, u):
    return sum(max(0, length-u) for length in gaps)


def compare(m, d):
    n = 8*m
    x, y = [rhythm(m, sign*d) for sign in (1, -1)]
    a, b = [signal(row[2]) for row in (x, y)]
    assert sorted(x[2]) == sorted(y[2])
    def lags(s):
        hits = [i for i, bit in enumerate(s) if bit == '1']
        return Counter((i-j) % n for i in hits for j in hits)
    assert lags(a) == lags(b)
    assert words(a, 2*m) == words(b, 2*m)
    assert [max(w.count('1') for w in words(s, 2*m+1)) for s in (a, b)] == [2, 3]
    assert len(x[1]) == len(y[1])
    # Both curves are linear between integer knots.
    for u in range(n+1):
        diff = available(x[1], u)-available(y[1], u)
        assert diff == max(0, min(d, u-2*m+1, 3*m-1-u))
    if m != 2:
        return
    assert x[0][5:11] == y[0][5:11]
    assert [next((t, row[0][t]) for t in range(10, n) if row[0][t] != '-')
            for row in (x, y)] == [(15, 'B'), (14, 'C')]
    chances = [Q(available(row[1], Q(9, 2)), n) for row in (x, y)]
    assert chances == [Q(1, 32), 0]
    peaks = {}
    for rate in [Q(4, 5), Q(9, 10)]:
        (p, s), (q, t) = [peak(bits, rate) for bits in (a, b)]
        assert s == t and (p > q) == (rate == Q(9, 10))
        peaks[str(rate)] = dict(peaks=[str(p), str(q)], mean_square=str(s))
    return dict(scores=[x[2], y[2]], empty=[x[1], y[1]], chances=list(map(str, chances)), response=peaks)


if __name__ == '__main__':
    cases = [compare(m, d) for m in range(2, 41, 2) for d in range(1, m//2+1, 2)]
    assert len(cases) == 110
    print(json.dumps(dict(cases=len(cases), example=cases[0]), indent=2))
