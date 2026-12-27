"""Small exact reference search, including optional per-edge allowed grip pairs."""
from functools import lru_cache
from itertools import product


def minimum_grips(steps, allowed=None):
    """Keep every feasible cyclic assignment of minimum discrepancy count."""
    if not steps or not steps[0] or (allowed is not None and len(allowed) != len(steps)):
        raise ValueError('one rule and optional restriction per release required')
    modes = range(len(steps[0]))
    if any(sorted(step) != list(modes) for step in steps):
        raise ValueError('expected permutations of a common alphabet')
    best, rows = len(steps)+1, []
    for row in product(modes, repeat=len(steps)):
        edges = tuple(zip(row, row[1:]+row[:1]))
        if allowed is not None and any(pair not in choices for pair, choices in zip(edges, allowed)):
            continue
        cost = sum(step[x] != y for (x, y), step in zip(edges, steps))
        if cost < best:
            best, rows = cost, []
        if cost == best:
            rows.append(row)
    if not rows:
        raise ValueError('no feasible closed grip assignment')
    return tuple(rows)


def worst_reads(rows, *, passes=None, window=None):
    """Minimax over actual mode observations. Neither limit means random access."""
    if not rows or not rows[0] or any(len(row) != len(rows[0]) for row in rows):
        raise ValueError('expected complete equal-length assignments')
    n = len(rows[0])
    if passes is not None and (window is not None or type(passes) is not int or passes < 1):
        raise ValueError('choose one access model and a positive pass count')
    if window is not None:
        times, width = window
        if len(times) != n or width < 0 or any(a >= b for a, b in zip(times, times[1:])):
            raise ValueError('expected ordered times and a nonnegative width')

    @lru_cache(None)
    def depth(group, cursor, left):
        if len(group) == 1:
            return 0
        best = float('inf')
        for i in range(n):
            following, budget = cursor, left
            if left is not None:
                budget -= int(i <= cursor)
                if not budget:
                    continue
                following = i
            elif window is not None:
                if cursor >= 0 and times[i] < times[cursor]-width:
                    continue
                following = max(cursor, i)
            parts = {}
            for row in group:
                parts.setdefault(row[i], []).append(row)
            if len(parts) > 1:
                cost = 1+max(depth(tuple(part), following, budget) for part in parts.values())
                best = min(best, cost)
        return best

    return depth(tuple(dict.fromkeys(rows)), -1, passes)
