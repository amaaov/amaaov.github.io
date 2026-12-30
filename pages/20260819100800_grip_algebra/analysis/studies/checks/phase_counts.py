"""Rebuild the forward split and compare joint phases to independent rotations."""
from collections import defaultdict
from itertools import groupby
from math import dist, log10
from pathlib import Path
from statistics import mean, median
import sys

from forecast_input import clips, collapsed, shape


def intact_segments(rows):
    for missing, run in groupby(rows, collapsed):
        if not missing:
            yield list(run)


def acceleration(points, stride):
    a, b, c = points[2-stride], points[2], points[2+stride]
    return tuple((x-2*y+z)/stride**2 for x, y, z in zip(a,b,c))


def score(points, ref, stride):
    return log10(max(sys.float_info.epsilon, dist(acceleration(points,stride),ref)))


def split(values):
    ordered = sorted(values)
    n = len(ordered)
    a, b = 0, sum(ordered)
    best, boundary = float("inf"), None
    for i, (x, y) in enumerate(zip(ordered, ordered[1:]), 1):
        a, b = a+x, b-x
        loss = -(a*a/i + b*b/(n-i))
        if x < y and loss < best:
            best, boundary = loss, (x+y)/2
    if boundary is None:
        raise ValueError("constant input")
    return boundary


def independent(rows):
    # Coefficients count triples of independent indices with k high tracks.
    n = len(rows)
    ways = [1]
    for hits in map(sum,zip(*rows)):
        ways = [(n-hits)*a + hits*b for a,b in zip(ways+[0],[0]+ways)]
    return [count/n**2 for count in ways]


def rotation_costs(rows):
    # All three bits agree iff all three pairs agree. Otherwise one pair agrees.
    n = len(rows)
    def matches(a, b):
        return [sum(r[a] == rows[(i+d)%n][b] for i,r in enumerate(rows)) for d in range(n)]
    ab, ac, bc = matches(0,1), matches(0,2), matches(1,2)
    for b in range(n):
        for c in range(n):
            yield (ab[b]+ac[c]+bc[(c-b)%n]-n)//2


def dispersion(rows):
    # Variance of the sum relative to independent shifts of the same three tracks.
    def scatter(xs):
        centre = mean(xs)
        return sum((x-centre)**2 for x in xs)
    return scatter(list(map(sum,rows))), sum(map(scatter,zip(*rows)))


def tracks(segment, t):
    return [[frame[b] for frame in segment[t-4:t+1]] for b in "123"]


def example_193(segment, scores, threshold):
    flags = [tuple(x > threshold for x in row) for row in scores]
    away = []
    for t, row in enumerate(flags, 20):
        p = segment[t-2]
        away.append([high and min(dist(p[b],p[h]) for h in "LR") >= 0.17
                     for b,high in zip("123",row)])
    lengths = [len(list(run)) for track in zip(*away) for yes,run in groupby(track) if yes]
    print("case193 high",sum(map(sum,flags)),"all_low",flags.count((False,)*3),
          "all_high",flags.count((True,)*3),"far_high",sum(lengths),"longest",max(lengths,default=0))


def report(data, stride):
    seen = {shape(row) for c in data if len(c)>140 for row in c}
    train = []
    for c in data:
        if len(c)>140:
            continue
        for segment in intact_segments(c):
            good = [shape(row) not in seen for row in segment]
            for t in range(4,len(segment)-20):
                if all(good[t-4:t+21]):
                    train.extend(tracks(segment,t))
    ref = tuple(map(median,zip(*(acceleration(p,stride) for p in train))))
    threshold = split([score(p,ref,stride) for p in train])
    print(f"stride={stride} train={len(train)} cut={threshold:.8f}")
    scores = defaultdict(list)
    for c in data:
        if len(c)>140:
            for segment in intact_segments(c):
                if len(segment)>=41:
                    scores[len(c)].append([tuple(score(p,ref,stride) for p in tracks(segment,t))
                                           for t in range(20,len(segment)-20)])
                    if len(c)==193:
                        example_193(segment,scores[193][-1],threshold)
    for offset in (-0.1, 0, 0.1):
        bins = {n: [[tuple(x > threshold+offset for x in r) for r in rows] for rows in parts]
                for n,parts in scores.items()}
        print(f"offset={offset} length observed_0123 expected_0123")
        total = [0]*4
        expected = [0.0]*4
        fewer = 0
        for length, parts in sorted(bins.items()):
            counts = [sum(sum(row)==k for rows in parts for row in rows) for k in range(4)]
            null = list(map(sum, zip(*(independent(rows) for rows in parts))))
            total = [a+b for a,b in zip(total,counts)]
            expected = [a+b for a,b in zip(expected,null)]
            fewer += counts[0]+counts[3] < null[0]+null[3]
            if not offset:
                print(length,*counts,*(f"{x:.3f}" for x in null))
        print("all",*total,*(f"{x:.3f}" for x in expected),"fewer_extremes",fewer)

    total = observed = best = n_best = 0
    actual = expected = 0.0
    distinct = {}
    print("length centres observed minimum at_least_as_good rotations scatter_ratio")
    for length, parts in sorted(scores.items()):
        for rows in parts:
            flags = [tuple(x > threshold for x in row) for row in rows]
            # Collapse exact copies of the three class traces up to ball renaming.
            distinct[tuple(sorted(zip(*flags)))] = flags
            costs = list(rotation_costs(flags))
            assert abs(mean(costs)-sum(independent(flags)[::3])) < 1e-8
            v, w = dispersion(rows)
            actual += v
            expected += w
            total += 1
            observed += costs[0]
            best += min(costs)
            n_best += costs[0] == min(costs)
            ratio = f"{v/w:.5f}" if w else "undefined"
            print(length,len(rows),costs[0],min(costs),sum(x<=costs[0] for x in costs),len(costs),ratio)
    unique = list(distinct.values())
    print("distinct",len(unique),"centres",sum(map(len,unique)),
          "equal",sum(len(set(row)) == 1 for rows in unique for row in rows),
          "expected",round(sum(sum(independent(rows)[::3]) for rows in unique),3))
    print("pooled",total,observed,best,"optimal",n_best,"scatter_ratio",f"{actual/expected:.6f}")


if __name__ == "__main__":
    data = [rows for _,rows in clips(Path(sys.argv[1]))]
    for stride in (2,1):
        report(data,stride)
