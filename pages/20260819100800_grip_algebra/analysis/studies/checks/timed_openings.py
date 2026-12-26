"""Fit simultaneous empty-hand requests to a fixed release clock."""
from itertools import product

from flight_inverse import constraints
from flight_loss import alternatives


def _solve(p, forbidden):
    """Two-SAT. Vertex 2*i+b means the post-release bit at i equals b."""
    graph, reverse = ([[] for _ in range(2*p)] for _ in range(2))
    for i, a, j, b in forbidden:
        x, y = 2*i+a, 2*j+b
        for u, v in ((x, y^1), (y, x^1)):
            graph[u].append(v)
            reverse[v].append(u)
    # Iterative depth-first finishing order, followed by reverse components.
    seen, order = set(), []
    for root in range(2*p):
        stack = [root]
        while stack:
            v = stack.pop()
            if v < 0:
                order.append(~v)
            elif v not in seen:
                seen.add(v)
                stack.append(~v)
                stack.extend(graph[v])
    comp = {}
    for number, root in enumerate(reversed(order)):
        stack = [root]
        while stack:
            v = stack.pop()
            if v not in comp:
                comp[v] = number
                stack.extend(reverse[v])
    if any(comp[v] == comp[v^1] for v in range(0, 2*p, 2)):
        return None
    return tuple(int(comp[v] < comp[v+1]) for v in range(0, 2*p, 2))


def _rules(paths, gaps, requests):
    bans = []
    for options in paths:
        (root, first), *rest = options[0]
        if len(options) == 1:
            bans.append((root, 1-first, root, 1-first))
        for i, bit in rest:
            for a in (0, 1):
                bans.append((root, a, i, 1 ^ bit ^ first ^ a))
    for i, width in enumerate(gaps):
        for a,b in product((0,1), repeat=2):
            catches = 1-a+b
            if width <= catches or (i in requests and (a or width-catches < requests[i])):
                bans.append((i, a, (i+1) % len(gaps), b))
    return bans


def _witness(held, shift, requests):
    p = len(held)
    catches = []
    for i, bit in enumerate(held):
        labels = ([] if bit else [i+1]) + ([i+2] if held[(i+1) % p] else [])
        if shift[i] == -1:
            labels.reverse()
        catches.append([(k % p, requests.get(i, 1)+j) for j,k in enumerate(labels)])
    return dict(held=held, catches=catches)


def assess(s, flights, gaps, requests):
    """Each positive gap in ticks ends at the next release. Catch offsets start at 1."""
    p = len(s)
    if len(gaps) != p or any(type(t) is not int or t <= 0 for t in gaps):
        raise ValueError('expected one positive integer gap per release')
    for i, t in requests.items():
        if type(i) is not int or not 0 <= i < p or type(t) is not int or t <= 0:
            raise ValueError('expected a valid release index and positive integer duration')
    if None in flights:
        i = flights.index(None)
        rows = [(*flights[:i], f, *flights[i+1:]) for f, _ in alternatives(s, flights)]
    else:
        rows = [flights]
    feasible = counterexample = False
    witness = None
    for row in rows:
        result = constraints(s, row)
        if result is None:
            continue
        paths, shift = result
        base = _rules(paths, gaps, {})
        if _solve(p, base) is None:
            continue
        feasible = True
        solution = _solve(p, _rules(paths, gaps, requests))
        if solution is not None and witness is None:
            witness = dict(flights=row, **_witness(solution, shift, requests))
        # With one-tick spacing any first catch can be placed at tick one.
        if any(t > 1 or _solve(p, base + [(i,0,i,0)]) is not None for i,t in requests.items()):
            counterexample = True
    if not feasible:
        return {'status': 'infeasible'}
    if witness is None:
        return {'status': 'impossible'}
    return dict(status='possible' if counterexample else 'guaranteed', witness=witness)


if __name__ == '__main__':
    import argparse
    import json

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('releases', help='comma-separated heights')
    parser.add_argument('flights', help='comma-separated event distances with at most one ?')
    parser.add_argument('gaps', help='comma-separated positive release intervals in ticks')
    parser.add_argument('requests', help='empty ticks required after each release, 0 to skip')
    args = parser.parse_args()
    try:
        s, gaps, times = (tuple(map(int, row.split(','))) for row in
                          (args.releases, args.gaps, args.requests))
        if len(times) != len(s):
            raise ValueError('expected one request per release')
        f = tuple(None if x == '?' else int(x) for x in args.flights.split(','))
        print(json.dumps(assess(s, f, gaps, {i:t for i,t in enumerate(times) if t})))
    except ValueError as exc:
        parser.error(str(exc))
