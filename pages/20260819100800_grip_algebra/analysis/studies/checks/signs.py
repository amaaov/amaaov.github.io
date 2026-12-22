"""Count ordered changes of labelled holding sets, including simultaneous packets."""
from collections import Counter
import csv
from math import comb
from pathlib import Path


def sign(mask, full):
    if full == 0:
        return '∅'
    return 'α' if not mask else 'κ' if mask == full else 'ακ'


def count(n):
    size = 1 << n
    names = [sign(mask, size-1) for mask in range(size)]
    shares = Counter(names)
    layers = Counter(mask.bit_count() for mask in range(size))
    assert layers == {q:comb(n,q) for q in range(n+1)}
    pairs = Counter(((a ^ b).bit_count(), s, t)
                    for a,s in enumerate(names) for b,t in enumerate(names))
    if n == 0:
        assert pairs == {(0,'∅','∅'):1}
    else:
        expected = {(0,'α','α'):1, (0,'κ','κ'):1, (0,'ακ','ακ'):size-2,
                    (n,'α','κ'):1, (n,'κ','α'):1, (n,'ακ','ακ'):size-2}
        for h in range(1,n):
            ways = comb(n,h)
            for boundary in ('α','κ'):
                expected[h,boundary,'ακ'] = expected[h,'ακ',boundary] = ways
            expected[h,'ακ','ακ'] = ways*(size-4)
        assert pairs == Counter(expected)
    edges = pairs[1,'ακ','ακ']//2
    rank = edges-shares['ακ']+1 if n>=3 else 0
    return [n,size,shares['∅'],shares['α'],shares['κ'],shares['ακ'],edges,rank,size**2]


def required_order(n):
    # Recover the mixed indicator by inclusion-exclusion, one labelled set at a time.
    order = n - n%2
    for q in range(n+1):
        estimate = sum((-1)**(j+1)*comb(q,j) for j in range(1,order+1))
        if n>0 and n%2 == 0:
            estimate -= int(q==n)
        assert estimate == int(0<q<n)
    if order:
        # Split the full cube by parity on the first "order" coordinates.
        masks = range(1<<n)
        groups = [[x for x in masks if (x % (1<<order)).bit_count()%2 == parity]
                  for parity in [0,1]]
        def extremes(xs):
            return sum(x in (0,(1<<n)-1) for x in xs)
        assert [extremes(xs) for xs in groups]==[2,0]
        for subset in masks:
            if subset.bit_count()<order:
                a,b = [Counter(x&subset for x in xs) for xs in groups]
                assert a==b
    return order


def audit():
    rows = [count(n) for n in range(11)]
    with (Path(__file__).resolve().parents[2]/'results/algebra.csv').open() as source:
        original = list(csv.reader(source))[1:]
    assert [row[:6] for row in rows[:9]] == [list(map(int,r[:6])) for r in original]
    assert rows[4][5:8] == [14,24,11]
    return [row+[required_order(row[0])] for row in rows]


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Run with assertions enabled')
    import sys
    writer = csv.writer(sys.stdout,lineterminator='\n')
    writer.writerow(['n','total','empty','alpha','kappa','mixed','mixed_edges','cycle_rank','ordered_pairs','mixed_order'])
    writer.writerows(audit())
