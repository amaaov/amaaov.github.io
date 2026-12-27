"""Periodic release grips with a prescribed permutation for each throw height."""
from collections import Counter
from itertools import permutations, product
import json
from math import prod

from flight_inverse import cycles
from grip_access import pass_reads, window_reads
from signed_events import destinations


def routes(word, period):
    """One cycle per labelled prop, in release order, with hand phase restored."""
    if not word or type(period) is not int or period <= 0 or period % len(word) or period % 2:
        raise ValueError('expected an even period of whole words')
    score = word * (period // len(word))
    # destinations indexes the gap BEFORE the release that takes this prop.
    paths = list(cycles(tuple((i+1) % period for i in destinations(score))))
    if any(sum(score[i] for i in path) != period for path in paths):
        raise ValueError('prop labels have not returned')
    return paths


def route_counts(word, period, rule):
    paths = routes(word, period)
    modes = tuple(range(len(rule.get(word[0], ()))))
    if not modes or any(tuple(sorted(rule.get(h, ()))) != modes for h in set(word)):
        raise ValueError('each used height needs a permutation of the same modes')
    fixed = []
    for path in paths:
        images = modes
        for i in path:
            step = rule[word[i % len(word)]]
            images = tuple(step[g] for g in images)
        fixed.append(sum(g == image for g, image in enumerate(images)))
    return list(zip(paths, fixed))


def profile(word, period, rule):
    counts = route_counts(word, period, rule)
    fixed = [f for path, f in counts]
    # On a route without a fixed mode, one arbitrary reset can close any cut.
    lengths = [len(path) for path, f in counts if not f]
    ambiguous = sum(f > 1 for f in fixed)
    return dict(closed=prod(fixed), min_edits=len(lengths),
                optimal=prod(f or len(path)*len(rule[word[0]]) for path, f in counts),
                fixed_reads=ambiguous + sum(lengths),
                adaptive_reads=ambiguous + sum(1+(n-1).bit_length() for n in lengths))


def access(word, period, rule):
    counts = route_counts(word, period, rule)
    ambiguous = sum(f > 1 for path, f in counts)
    paths = [path for path, f in counts if not f]
    passes = {p: ambiguous + sum(pass_reads(len(path), p) for path in paths)
              for p in (1, 2, 3)}
    windows = {w: [window_reads(path, w) if not f else int(f > 1) for path, f in counts]
               for w in range(8)}
    return dict(reads_by_pass_limit=passes, route_reads_by_window=windows,
                total_reads_by_window={w: sum(costs) for w, costs in windows.items()})


def census():
    words = ('111177', '111717')
    rule = {1: (1, 0, 2), 7: (0, 2, 1)}
    samples = {}
    for name in words:
        word = tuple(map(int, name))
        samples[name] = dict(routes=routes(word, 18), **profile(word, 18, rule),
                             **access(word, 18, rule),
                             closed_after_repeats=[profile(word, 18*k, rule)['closed']
                                                   for k in (1, 2, 3)])
    distributions = {}
    for size in (2, 3):
        counts = Counter()
        for a, b in product(permutations(range(size)), repeat=2):
            counts[tuple(profile(tuple(map(int, name)), 18, {1: a, 7: b})['closed']
                         for name in words)] += 1
        distributions[size] = [dict(zip(words, pair), rules=n) for pair, n in sorted(counts.items())]
    return dict(samples=samples, closed_by_alphabet=distributions)


if __name__ == '__main__':
    print(json.dumps(census(), indent=2))
