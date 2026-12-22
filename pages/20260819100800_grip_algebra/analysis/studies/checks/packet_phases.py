"""Four fixed labels, twelve beats, heights four and six, dwell 3/2."""
from collections import defaultdict
from itertools import product


def routes():
    for mask in range(1, 64):
        beats = [2*i for i in range(6) if mask >> i & 1]
        if all(y-x in (4, 6) for x, y in zip(beats, beats[1:]+[beats[0]+12])):
            yield beats


def observation(paths):
    packets = [0]*12
    for label, beats in enumerate(paths):
        for beat in beats:
            packets[beat+label//2] |= 1 << label
    trace = [state for i, x in enumerate(packets) for state in (x, x | packets[i-1])]
    cyclic = ''.join('1' if x else '0' for x in packets)*2
    rests = max(map(len, cyclic.split('1')))
    groups = sorted(range(1, 16), key=int.bit_count)
    counts = tuple(sum((s & g) == g for s in trace) for g in groups)
    return rests, counts, sum(0 < s < 15 for s in trace)


def census():
    rows = [observation(paths) for paths in product(routes(), repeat=4)]
    for limit in range(5):
        allowed = [(counts, mixed) for rests, counts, mixed in rows if rests <= limit]
        totals = [len({counts[:end] for counts, _ in allowed}) for end in (4, 10, 14, 15)]
        outcomes = defaultdict(set)
        for counts, mixed in allowed:
            outcomes[counts[:14]].add(mixed)
        yield limit, len(allowed), *totals, sum(len(v) > 1 for v in outcomes.values())


if __name__ == '__main__':
    print("rest_limit,schedules,singles,pairs,triples,all,ambiguous_after_triples")
    for row in census():
        print(*row, sep=',')
