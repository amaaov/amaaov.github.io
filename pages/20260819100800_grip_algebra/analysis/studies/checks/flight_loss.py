"""One missing event distance on a marked release score. Use ? for the loss."""
from flight_inverse import cycles, openings
from signed_events import destinations


def alternatives(s, flights, known=None):
    """Return summaries for feasible fillings, without enumerating the scores."""
    destinations(s)
    if len(flights) != len(s) or flights.count(None) != 1:
        raise ValueError('mark exactly one missing flight')
    if any(type(f) is not int or f < 1 for f in flights if f is not None):
        raise ValueError('expected positive integer flight distances')
    i = flights.index(None)
    # A local residual lies in [-1,3]. The empty-cut identity fixes parity.
    parity = (len(s) + sum(f for f in flights if f is not None)) % 2
    row = list(flights)
    for value in range(max(1, 2*s[i]-4), 2*s[i]+1):
        if value % 2 == parity:
            row[i] = value
            info = openings(s, row, known)
            if info is not None:
                yield value, info


def report(s, flights, known=None):
    """Minimum probes after the surviving distances and any known bits are read."""
    options = dict(alternatives(s, flights, known))
    if not options:
        return None
    i = flights.index(None)
    rows = list(options.values())
    probes = rows[0]['probe_at'].copy()
    if len(rows) == 2:
        probes.append(destinations(s)[i])
    return dict(scores=sum(x['scores'] for x in rows), missing=i,
                distances=list(options), empty_counts=[x['empty_count'] for x in rows],
                guaranteed=sorted(set.intersection(*(set(x['guaranteed']) for x in rows))),
                possible=sorted(set.union(*(set(x['possible']) for x in rows))),
                probe_at=sorted(probes))


def _hit_circle(n, arcs):
    """A minimum set intersecting all half-open integer arcs (start, length)."""
    start, width = min(arcs, key=lambda a: a[1])
    best = None
    for t in range(start, start+width):
        # Fix one point. Arcs avoiding it lie on a line in the cut circle.
        intervals = []
        for j, length in arcs:
            if (t-j) % n >= length:
                left = (j-t) % n
                intervals.append((left+length-1, left))
        selected = [0]
        for end, left in sorted(intervals):
            if left > selected[-1]:
                selected.append(end)
        if best is None or len(selected) < len(best):
            best = [(t+x) % n for x in selected]
            if len(best) == 1:
                break
    return best


def plan(s, missing=None):
    """Minimum fixed probes before reading any flights, for one or all loss sites."""
    pi = destinations(s)
    p = len(s)
    if missing is not None and (type(missing) is not int or not 0 <= missing < p):
        raise ValueError('invalid missing release index')
    probes = []
    for orbit in cycles(pi):
        n = len(orbit)
        pos = {v: k for k, v in enumerate(orbit)}
        arcs = []
        for start, j in enumerate(orbit):
            if missing is not None and j != pi[missing]:
                continue
            if n == 1 and s[j] == 1:
                continue
            # First physical neighbour at an odd positive distance in this orbit.
            steps = [(pos[v]-start) % n for v in ((j-1) % p, (j+1) % p) if v in pos]
            length = min((k for k in steps if k % 2), default=n)
            arcs.append((start, length))
        if not arcs and n % 2 == 0:
            arcs.append((0,n))  # intact cycles can still have two closed seeds
        if arcs:
            probes.extend(orbit[t] for t in _hit_circle(n, arcs))
    return tuple(sorted(probes))


if __name__ == '__main__':
    import argparse
    import json

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('releases', help='comma-separated heights')
    parser.add_argument('flights', help='comma-separated event distances, one ?')
    args = parser.parse_args()
    try:
        s = tuple(map(int, args.releases.split(',')))
        flights = tuple(None if x == '?' else int(x) for x in args.flights.split(','))
        print(json.dumps(dict(before_loss=plan(s), after_loss=report(s, flights))))
    except ValueError as exc:
        parser.error(str(exc))
