"""Finite models. No performer data or measured apparatus parameters."""
from collections import Counter
from fractions import Fraction as Q
from itertools import product, permutations
from math import cosh, sinh, tanh, log
import json
from transition_check import H, O, read_state, grip, pending


def cuts(dwell):
    def views(state):
        g = grip(state)
        held = tuple(x != '-' for x in g)
        count = sum(held)
        return bool(count), count, held, g, pending(state), state

    rows = [[views(read_state(score, t, dwell)) for t in range(60)] for score in (H, O)]
    pairs = list(product(*rows))
    fixed = [sum(a[i] == b[i] for a, b in pairs) for i in range(6)]
    renamed = sum(a[4] in set(permutations(b[4])) for a, b in pairs)
    return dict(fixed=fixed, renamed=renamed)


def exits(length):
    # 71 has four reserved arrivals. After the last throw all four
    # deadlines must be consecutive, starting at the next beat.
    def visit(calendar, beat, word):
        if beat == length:
            if sorted(calendar) == list(range(length, length+4)):
                yield word, ''.join(calendar[i] for i in sorted(calendar))
            return
        if beat not in calendar:
            yield from visit(calendar, beat+1, word+'0')
            return
        rest = calendar.copy()
        ball = rest.pop(beat)
        for t in range(beat+1, length+4):
            if t not in rest:
                yield from visit({**rest, t: ball}, beat+1, word+str(t-beat))
    return dict(visit(dict(zip([0,1,3,5], 'ABCD')), 0, ''))


def rescues():
    for a,b,c,d,g in product(range(9), repeat=5):
        possible = any(y-x >= g for x in range(a,b+1) for y in range(c,d+1))
        assert possible == (a <= b and c <= d and d-a >= g)
    return 9**5


def tracks(rate):
    # Milliseconds. Each pitch of travel takes 40 ms, service takes 80.
    offsets = [0, Q(380,3), 460, Q(880,3), Q(1880,3)]
    visits = sorted((offset + Q(i*r*500)/(rate if r == 2 else 1), r)
                    for r,offset in enumerate(offsets,2) for i in range(60//r))
    return [(v-t-80-40*abs(s-r), t, v) for (t,r),(v,s) in
            zip(visits, visits[1:]+[(30000,2)])]


def fall(first, second, t):
    x = v = 0
    for limit,dt in [(first,.25), (second,.25), (1.5,t-.5)]:
        z = 9.81*dt/limit
        x += limit**2/9.81*log(cosh(z) + v/limit*sinh(z))
        v = (v + limit*tanh(z))/(1 + v/limit*tanh(z))
    return x


def arrival(first, second):
    lo, hi = .5, 1
    assert fall(first, second, lo) < 1.2 < fall(first, second, hi)
    for _ in range(45):
        t = (lo+hi)/2
        if fall(first, second, t) < 1.2:
            lo = t
        else:
            hi = t
    return round(1000*hi)


if __name__ == '__main__':
    counts = {d:cuts(d) for d in range(1,7)}
    assert counts[4] == dict(fixed=[1792,1376,1120,1024,2,0], renamed=12)
    ways = [exits(n) for n in range(1,5)]
    assert list(map(len, ways)) == [0,2,6,18]
    assert ways[-1]['2344'] != ways[-1]['2353']
    aligned = Counter(t for r in range(2,7) for t in range(0,60,r))
    assert Counter(aligned.values()) == {1:20,2:12,3:6,4:5,5:1}
    slack = min(tracks(1))[0]
    assert slack == Q(20,3)
    miss = next(row for row in tracks(Q(1001,1000)) if row[0] < 0)
    assert miss[1:] == (Q(23380,3), Q(8000000,1001))
    gate = [arrival(1.5,4.5),arrival(4.5,1.5)]
    assert gate == [696,821]
    late = next(i for i in range(1,100) if 20*(1-Q(9,10)**i) > Q(18072,1000))
    assert late == 23  # First trial begins at zero.
    print(json.dumps(dict(cuts=counts, exits=ways, rescue_cases=rescues(),
                          crossings=sum(aligned.values()), instants=len(aligned),
                          first_conflict_ms=list(map(str,miss)), gate_ms=gate,
                          first_late_trial=late+1), indent=2))
