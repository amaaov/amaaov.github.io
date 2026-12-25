"""Labelled exchanges, full free intervals and bounded clock checks."""
from fractions import Fraction as Q
from itertools import product
from math import isqrt
import json

from polytempo_clocks import clock_trial, limits


def exchange(word):
    slots = list('ABC')
    released = []
    for hand in word:
        i = 'LR'.index(hand)
        # Catch the label that was already free before this release.
        released.append(slots[i])
        slots[i],slots[2] = slots[2],slots[i]
    return ''.join(slots), ''.join(released)


def rates(word, milliseconds):
    _,props = exchange(word)
    return [Q(60000*(word+props).count(c),milliseconds) for c in 'LRABC']


def stage(m):
    def increment(d):
        return isqrt(d*m*m)-isqrt(d*(m-1)**2)
    return 'LL'+'RR'*increment(2)+'LRLRLR'*increment(3)


def cycle(widths, waits, n):
    """Repeat the timing pattern and catch the oldest free label each time."""
    if n<3 or not widths or len(widths)!=len(waits) or any(
            not 0<v<w for v,w in zip(waits,widths)):
        raise ValueError('require n >= 3 and one interior catch per gap')
    # The first n-2 free labels predate this release. Include previous laps.
    flight = [v+sum(widths[(i-j)%len(widths)] for j in range(1,n-1))
              for i,v in enumerate(waits)]
    margins = [min(v,w-v) for v,w in zip(waits,widths)]
    relative = [Q(e,f) for e,f in zip(margins,flight)]
    assert sum(flight)==(n-2)*sum(widths)+sum(waits)
    return dict(flight=flight, margins=margins, pooled=Q(sum(margins),sum(flight)),
                worst=min(relative), unweighted=sum(relative)/len(relative))


def labels():
    totals = []
    for m in (1,10,100,1000):
        word = ''.join(stage(i) for i in range(1,m+1))
        state,props = exchange(word)
        x,y,z = m,isqrt(2*m*m),isqrt(3*m*m)
        assert state=='ABC'
        counts = [(word+props).count(c) for c in 'LRABC']
        assert counts==[2*x+3*z,2*y+3*z,x+2*z,y+2*z,x+y+2*z]
        # A gap is 200 ms after L and 200 sqrt(2) ms after R.
        elapsed = [200*counts[0],200*counts[1]]
        totals.append(dict(stages=m, releases=counts, elapsed=elapsed))
    # Enumerate both hand choices for every exchange through length twelve.
    checked = 0
    for size in range(1,13):
        for letters in product('LR',repeat=size):
            state,props = exchange(letters)
            assert all(i!=j for i,j in zip(props,props[1:]))
            assert max(props.count(c) for c in 'ABC')<=(size+1)//2
            if state=='ABC':
                assert props[-1]!=props[0]
            checked += 1
    return dict(order='LRABC', stages=totals, words=checked)


def survey():
    checked = 0
    # Compare complete durations to direct exposure over arbitrary timing cycles.
    choices = [(w,v) for w in range(2,7) for v in range(1,w)]
    for n in range(3,10):
        for cells in product(choices,repeat=3):
            widths,waits = zip(*cells)
            result = cycle(widths,waits,n)
            exposure = sum((n-1)*v+(n-2)*(w-v) for w,v in cells)
            assert exposure==sum(result['flight'])
            assert result['worst']<=result['pooled']<=Q(1,2*n-3)
            assert (result['pooled']==Q(1,2*n-3))==all(w==2*v for w,v in cells)
            if n==3:
                assert (result['worst']==Q(1,3))==(len(set(cells))==1 and widths[0]==2*waits[0])
            checked += 1
    return checked


if __name__ == '__main__':
    word = 'LLRRLLRRLL'
    state,props = exchange(word)
    example = dict(hands=word, props=props, final=state, per_minute=rates(word,2400))
    data = dict(example=example, labels=labels(), timing_cases=survey(),
                unequal=cycle([2,6],[1,3],3),
                uniform=[dict(n=n, **cycle([2],[1],n)) for n in range(3,10)],
                fixed=[clock_trial(n) for n in (10,1000,100000)], limits=limits())
    print(json.dumps(data,indent=2,default=str))
