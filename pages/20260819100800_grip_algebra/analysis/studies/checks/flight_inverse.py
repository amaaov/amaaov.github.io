"""Invert a flight-only observation without enumerating chronological orders."""
from itertools import product

from signed_events import Score, destinations


def cycles(pi):
    seen = set()
    for start in range(len(pi)):
        if start in seen:
            continue
        i, orbit = start, []
        while i not in seen:
            orbit.append(i)
            seen.add(i)
            i = pi[i]
        yield orbit


def probes(s):
    """A minimum fixed set of post-release occupancies for all flight records."""
    return tuple(c[0] for c in cycles(destinations(s)) if len(c) % 2 == 0)


def constraints(s, flights, known=None):
    """Closed paths by cycle and signed displacements, or None for a contradiction."""
    pi = destinations(s)
    p = len(pi)
    if len(flights) != p or any(type(f) is not int or f < 1 for f in flights):
        raise ValueError('expected one positive integer flight per release')
    known = {} if known is None else known
    if any(type(i) is not int or not 0 <= i < p or q not in (0, 1) for i, q in known.items()):
        raise ValueError('expected post-release bits indexed from zero')
    residual = [2*h - 1 - f for h, f in zip(s, flights)]
    # Propagate each seed once around its cycle. Resets can merge two
    # paths, but at most one merged path closes at its starting bit.
    choices = []
    for orbit in cycles(pi):
        closed = []
        for seed in (0, 1):
            q, path = seed, []
            for i in orbit:
                if i in known and known[i] != q:
                    break
                path.append((i, q))
                d = residual[i]
                q = 1-q if d == 1 else int(d >= 2)
            else:
                if q == seed:
                    closed.append(path)
        if not closed:
            return
        choices.append(closed)

    # For two seeds on a closed cycle every residual is one. Neither
    # choice moves a catch out of its ordinary slot. Test swaps once.
    held = dict(pair for options in choices for pair in options[0])
    step = [0] * p
    for i, j in enumerate(pi):
        step[j] = residual[i] - held[i] - held[j]
        if step[j] not in (-1, 0, 1) or (s[i] == 1 and held[j]):
            return
    if any((step[j] == 1) != (step[j-1] == -1) for j in range(p)):
        return

    return choices, step


def openings(s, flights, known=None):
    """Describe all release cuts without expanding the Cartesian product."""
    result = constraints(s, flights, known)
    if result is None:
        return None
    choices, _ = result
    status = [None] * len(s)
    unresolved = []
    for options in choices:
        if len(options) == 2:
            unresolved.append(options[0][0][0])
        else:
            for i, bit in options[0]:
                status[i] = bit
    n_held = (2*sum(s) - len(s) - sum(flights)) // 2
    return dict(scores=2**len(unresolved), empty_count=len(s)-n_held,
                guaranteed=[i for i, q in enumerate(status) if q == 0],
                possible=[i for i, q in enumerate(status) if q != 1],
                probe_at=unresolved)


def recover(s, flights, known=None):
    """Yield every matching score. An impossible observation yields no scores."""
    result = constraints(s, flights, known)
    if result is None:
        return
    choices, _ = result
    p = len(s)
    for paths in product(*choices):
        q = [0] * p
        for path in paths:
            for i, bit in path:
                q[i] = bit
        # Absolute coordinate of release i is 2*i + q[i]. Mark release 0.
        row = [0] * (2*p)
        for i, f in enumerate(flights):
            r = 2*i + q[i] - q[0]
            k = i + s[i]
            row[r] = -f
            row[(r+f) % (2*p)] = 2*k + q[k % p] - q[0] - (r+f)
        yield Score(tuple(q), tuple(row))


if __name__ == '__main__':
    import argparse
    import json

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('releases', help='comma-separated release distances')
    parser.add_argument('flights', help='comma-separated distances to the next catch in events')
    parser.add_argument('--held', help='post-release counts, e.g. 0?1?')
    parser.add_argument('--list', action='store_true', help='also stream every signed score')
    args = parser.parse_args()
    try:
        s, flights = (tuple(map(int, row.split(','))) for row in (args.releases, args.flights))
        known = {}
        if args.held is not None:
            if len(args.held) != len(s) or set(args.held) - set('01?'):
                raise ValueError('expected one 0, 1 or ? per release')
            known = {i: int(x) for i, x in enumerate(args.held) if x != '?'}
        summary = openings(s, flights, known)
        print(json.dumps(summary if summary else {'scores': 0}))
        if args.list:
            for row in recover(s, flights, known):
                print(json.dumps(row._asdict()))
    except ValueError as exc:
        parser.error(str(exc))
