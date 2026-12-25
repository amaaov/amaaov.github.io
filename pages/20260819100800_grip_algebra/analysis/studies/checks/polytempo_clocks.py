"""Times in ms as integer pairs (x,y) denoting x + y sqrt(3)."""
from math import sqrt


def sign(pair):
    x,y = pair
    if y < 0:
        return -sign((-x,-y))
    if not y:
        return (x>0) - (x<0)
    if x >= 0:
        return 1
    return 1 if 3*y*y > x*x else -1


def diff(p,q):
    return p[0]-q[0], p[1]-q[1]


def merge(count):
    left,right = 0,200
    for _ in range(count):
        if sign((left,-right)) < 0:
            yield 'L', (left,0)
            left += 400
        else:
            yield 'R', (0,right)
            right += 400


def decimal(pair):
    # For display only. Rationalize near cancellations before rounding.
    x,y = pair
    if x*y < 0:
        return (x*x-3*y*y)/(x-y*sqrt(3))
    return x+y*sqrt(3)


def clock_trial(gaps):
    """Count complete overlap bouts whose two releases are in the prefix."""
    h = (600,-200)
    shortest = (400,0)
    empty = (0,0)
    overlaps = small = 0
    last = prior_gap = None
    counts = dict(L=0,R=0)
    for j,(hand,t) in enumerate(merge(gaps+1)):
        counts[hand] += 1
        # The merged rank admits a regular grid within h/2 of every release.
        grid = (j*h[0],j*h[1])
        twice_error = diff((2*grid[0],2*grid[1]),(2*t[0],2*t[1]))
        assert -1 == sign(diff(twice_error,h))
        assert -1 == sign(diff((-twice_error[0],-twice_error[1]),h))
        if last is not None:
            gap = diff(t,last)
            assert sign(gap)>0
            if prior_gap is not None:
                # Two successive gaps must span at least the faster period.
                span = (prior_gap[0]+gap[0],prior_gap[1]+gap[1])
                assert sign(diff(span,(400,0)))>=0
            prior_gap = gap
            if sign(diff(gap,shortest)) < 0:
                shortest = gap
            if sign(diff(gap,(120,0))) < 0:
                small += 1
            if sign(diff(gap,(60,0))) < 0:
                assert hand != previous
                overlaps += 1
                empty = diff(empty,diff(gap,(60,0)))
        previous,last = hand,t
    return dict(gaps=gaps, releases=counts, end=list(last), minimum_gap=list(shortest),
                minimum_midpoint_ms=round(decimal(shortest)/2,9),
                overlaps=overlaps, empty_time=list(empty),
                midpoint_below_60=small)


def limits():
    a,b = 400,400*sqrt(3)
    h = a*b/(a+b)
    return dict(mean_gap_ms=round(h,9), fixed_empty_share=round(60**2/(a*b),9),
                midpoint_below_60_share=round(240/(a+b),9),
                regular_margin_ms=round(h/2,9), half_adjustment_margin_ms=round(h/4,9))
