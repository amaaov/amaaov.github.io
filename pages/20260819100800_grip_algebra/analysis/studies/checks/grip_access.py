"""Sharp reading costs on one marked route with no fixed mode."""
from bisect import bisect_right
from math import comb


def _least_reads(length, fits):
    # The first reading sets the mode. Search the remaining comparison budget.
    low, high = (length-1).bit_length(), length-1
    while low < high:
        q = (low+high)//2
        if fits(q):
            high = q
        else:
            low = q+1
    return 1+low


def pass_reads(length, passes):
    """Count the initial forward pass in the pass budget."""
    if any(type(n) is not int or n < 1 for n in (length, passes)):
        raise ValueError('positive integer length and pass count required')

    def fits(q):
        capacity = 1
        for i in range(1, min(q, passes)+1):
            capacity += comb(q, i)
            if capacity >= length:
                return True
        return capacity >= length

    return _least_reads(length, fits)


def window_reads(times, width):
    """One pass with instant access to releases at most width ticks old."""
    if (not times or type(width) is not int or width < 0
            or any(type(t) is not int for t in times)
            or any(a >= b for a, b in zip(times, times[1:]))):
        raise ValueError('strictly increasing integer times and nonnegative integer width required')
    length = len(times)

    def fits(q):
        # Follow the branch where every observed internal transition agrees.
        last = 0
        for remaining in reversed(range(q)):
            reachable = bisect_right(times, times[last+1]+width)-1
            step = 1 << min(remaining, length.bit_length())
            last = min(last+step, reachable)
            if last == length-1:
                return True
        return False

    return _least_reads(length, fits)
