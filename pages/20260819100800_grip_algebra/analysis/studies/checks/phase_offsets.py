"""Q16–Q17. Exact upper envelope of the minimum distance to an integer.
On a cell between two half-integer crossings, all distances are affine.
The minimum peaks at an endpoint or a pairwise intersection.
"""
from fractions import Fraction as Q
from itertools import combinations
import json


def optimum(offsets):
    speeds = range(1, len(offsets)+1)
    cuts = {Q(0), Q(1)}
    for v, s in zip(speeds, offsets):
        for k in range(2*v+2):
            cuts.add(((Q(k, 2)-s)/v) % 1)

    def distances(t):
        return [abs((s+v*t+Q(1,2)) % 1-Q(1,2)) for v, s in zip(speeds, offsets)]

    candidates = cuts.copy()
    for lo, hi in zip(sorted(cuts), sorted(cuts)[1:]):
        left, right = distances(lo), distances(hi)
        for i,j in combinations(range(len(offsets)),2):
            a, b = left[i]-left[j], right[i]-right[j]
            if a*b < 0:
                candidates.add(lo + (hi-lo)*a/(a-b))
    scores = {t:min(distances(t)) for t in candidates if t < 1}
    best = max(scores.values())
    return dict(maximum=str(best), times=[str(t) for t in sorted(scores) if scores[t] == best])


if __name__ == '__main__':
    zero = optimum([0]*5)
    shifted = optimum([Q(x,94) for x in (0,46,38,47,72)])
    assert zero['maximum'] == '1/6'
    assert shifted['maximum'] == '15/94'
    print(json.dumps(dict(common=zero, shifted=shifted), indent=2))
