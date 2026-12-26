"""Finite audit of the inverse. Run with Python 3.12 and assertions enabled."""
from collections import Counter, defaultdict
from itertools import product
import json

from flight_inverse import openings, probes, recover
from signed_events import schedules, projection, trace


def check(s):
    groups = defaultdict(set)
    observed = {}
    cuts = probes(s)
    for row in schedules(s):
        assert projection(row.signed) == s
        counts = trace(row.signed)
        assert tuple(q for x, q in zip(row.signed, counts) if x < 0) == row.held
        assert min(counts) >= 0 and max(counts) <= 2
        key = row.flights, tuple(row.held[i] for i in cuts)
        assert key not in observed
        observed[key] = row
        groups[row.flights].add(row)
    for f, rows in groups.items():
        answers = list(recover(s, f))
        assert len(answers) == len(rows) and set(answers) == rows
        info = openings(s, f)
        empty = [{i for i, bit in enumerate(r.held) if not bit} for r in rows]
        assert info['scores'] == len(rows) == 2**len(info['probe_at'])
        assert {len(e) for e in empty} == {info['empty_count']}
        assert set(info['possible']) == set.union(*empty)
        assert set(info['guaranteed']) == set.intersection(*empty)
    histogram = Counter(map(len, groups.values()))
    assert max(histogram) == 2**len(cuts)
    return histogram


def census():
    if not __debug__:
        raise RuntimeError('enable assertions')
    totals = Counter()
    by_period = []
    for p in (2, 4, 6):
        hist = Counter()
        words = 0
        for s in product(range(1, 7), repeat=p):
            if len({(i+h) % p for i, h in enumerate(s)}) < p:
                continue
            words += 1
            hist.update(check(s))
        totals.update(hist)
        by_period.append(dict(period=p, words=words, records=sum(hist.values()),
                              orders=sum(k*v for k, v in hist.items())))
    examples = {}
    for text in ['3333', '333333', '33333333', '441441', '531531', '444444']:
        s = tuple(map(int, text))
        examples[text] = dict(probes=probes(s), multiplicity=dict(sorted(check(s).items())))
    return dict(by_period=by_period, multiplicity=dict(sorted(totals.items())), examples=examples)


if __name__ == '__main__':
    print(json.dumps(census(), indent=2))
