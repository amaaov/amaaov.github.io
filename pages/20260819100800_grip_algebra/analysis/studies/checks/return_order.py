"""Enumerate intervening-catch words independently by landing slots and by free-list rank."""
from collections import Counter
from itertools import product
import json


def parts(p, total, floor):
    if p == 1:
        yield (total,)
        return
    for value in range(floor, total-(p-1)*floor+1):
        for rest in parts(p-1, total-value, floor):
            yield (value, *rest)


def ranks(word):
    """The cut is after catch -1. Pending releases may predate several periods."""
    p = len(word)
    if not p or min(word) < 0 or len({(i+k) % p for i,k in enumerate(word)}) != p:
        raise ValueError('each catch phase needs one source')
    due = lambda i: i+word[i % p]
    queue = [i for i in range(-max(word), 0) if due(i) >= 0]
    start = queue.copy()
    order, loads, bins = [], [], Counter()
    for j in range(p):
        queue.append(j)
        i, = [i for i in queue if due(i) == j]
        order.append(queue.index(i)+1)
        queue.remove(i)
        ages = [j+1-i for i in queue]
        loads.append(sum(ages))
        bins.update(ages)
    assert queue == [i+p for i in start]
    assert sum(word) == p*len(start)
    assert sum(k*(k+1) for k in word) == 2*sum(loads)
    tails = [p]+[bins[d] for d in range(1,max(word)+2)]
    observed = Counter(word)
    assert [x-y for x,y in zip(tails,tails[1:])] == [observed[d] for d in range(max(word)+1)]
    return tuple(order), [-i for i in start], loads, tails[1:-1]


def by_rank(m, order):
    """Flush m old positions and observe all releases in the next period."""
    p = len(order)
    queue = [None]*m
    waits = [None]*p
    for j in range(-m*p, (m+1)*p):
        queue.append(j)
        i = queue.pop(order[j % p]-1)
        if i is not None and 0 <= i < p:
            waits[i] = j-i
    assert None not in waits
    return tuple(waits)


def census(m, p, floor):
    choices = m+1-floor
    from_order = {}
    for order in product(range(1,choices+1), repeat=p):
        if 1 in order:
            word = by_rank(m,order)
            assert word not in from_order
            from_order[word] = order
    accepted = {w for w in parts(p,p*m,floor)
                if len({(j+k) % p for j,k in enumerate(w)}) == p}
    assert accepted == set(from_order)
    assert len(accepted) == choices**p-(choices-1)**p
    peak = floor+p*(m-floor)
    assert max(map(max,accepted)) == peak
    for w in accepted:
        order, _, loads, _ = ranks(w)
        assert from_order[w] == order
        assert sum((k-m)**2 for k in w) == 2*sum(loads)-p*m*(m+1)
        assert sum((k-m)**2 for k in w) <= p*(p-1)*(m-floor)**2
    return dict(n=m+2,period=p,minimum=floor,words=len(accepted),maximum=peak)


def example(word):
    order, ages, loads, bins = ranks(word)
    slots = list('ABCDE')
    released, caught = [], []
    # Alternating hands. End only when ranks, hands and names all close.
    for j in range(600):
        h = j % 2
        released.append(slots[h])
        slots[h] = slots.pop(1+order[j % len(word)])
        slots.append(released[-1])
        caught.append(slots[h])
        if (j+1)%2 == (j+1)%len(word) == 0 and slots == list('ABCDE'):
            break
    else:
        raise AssertionError('no labelled closure')
    for i, label in enumerate(released):
        first = next(d for d in range(len(caught)) if caught[(i+d)%len(caught)] == label)
        assert first == word[i % len(word)]
    return dict(K=word, ranks=order, initialAges=ages, loads=loads, ageBins=bins, cycle=len(caught),
                released=''.join(released), caught=''.join(caught))


if __name__ == '__main__':
    rows = [census(m,p,floor) for floor in (1,0) for m in range(1,5) for p in range(1,6)]
    print(json.dumps(dict(census=rows, total=sum(r['words'] for r in rows),
                          examples=[example(w) for w in ([3]*5,[6,6,1,1,1],[11,1,1,1,1])]), indent=2))
