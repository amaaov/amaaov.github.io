"""Brute-force the one-loss identifiability and minimum-probe results."""
from collections import Counter, defaultdict
from itertools import combinations, product
import json

from signed_events import schedules
from flight_loss import plan, report


def certify(probes, differences, p):
    mask = sum(1 << i for i in probes)
    assert len(set(probes)) == len(probes) and mask < 1 << p
    assert all(mask & d for d in differences)
    # A smaller set could also be extended to size k-1.
    if probes:
        for cols in combinations(range(p), len(probes)-1):
            smaller = sum(1 << i for i in cols)
            assert any(smaller & d == 0 for d in differences)


def check(s):
    p = len(s)
    full = [(r.flights, sum(b << i for i, b in enumerate(r.held))) for r in schedules(s)]
    counts = Counter()
    budget = set()
    for i in range(p):
        groups = defaultdict(list)
        for f, bits in full:
            groups[f[:i] + (None,) + f[i+1:]].append((f[i], bits))
        fixed = set()
        for row, answers in groups.items():
            summary = report(s, row)
            values = sorted({v for v, _ in answers})
            assert summary['distances'] == values
            assert len(values) == 1 or (len(values) == 2 and values[1]-values[0] == 2)
            assert summary['scores'] == len(answers) == 2**len(summary['probe_at'])
            assert summary['empty_counts'] == sorted({p-b.bit_count() for _, b in answers})
            bits = [b for _, b in answers]
            always = [k for k in range(p) if not any((b >> k) & 1 for b in bits)]
            some = [k for k in range(p) if not all((b >> k) & 1 for b in bits)]
            assert summary['guaranteed'] == always and summary['possible'] == some
            diff = {a ^ b for a, b in combinations(bits, 2)}
            certify(summary['probe_at'], diff, p)
            fixed.update(diff)
            counts['records'] += 1
            counts['ambiguous_flight'] += len(values) == 2
            counts['unique_score'] += len(answers) == 1
        certify(plan(s, i), fixed, p)
        budget.update(fixed)
    certify(plan(s), budget, p)
    return counts


def census():
    if not __debug__:
        raise RuntimeError('enable assertions')
    periods = []
    for p in range(1, 7):
        total = Counter()
        probes = Counter()
        for s in product(range(1, 7), repeat=p):
            if len({(i+h) % p for i, h in enumerate(s)}) < p:
                continue
            total.update(check(s))
            probes[len(plan(s))] += 1
        periods.append(dict(period=p, words=probes.total(), **total,
                            fixed_probe_counts=dict(sorted(probes.items()))))
    return periods


if __name__ == '__main__':
    print(json.dumps(census(), indent=2))
