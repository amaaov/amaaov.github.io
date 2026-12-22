"""Separate changes of word from ambiguous supports under the same marked origin."""
from collections import Counter
import csv
from itertools import permutations
import sys

from hybrid_rows import ambiguity, brute


def valid(row):
    return len({(i+x)%len(row) for i,x in enumerate(row)}) == len(row)


def measurements(row):
    assert set(row)==set(range(len(row))) and valid(row)
    degree,_,double = brute(row)
    assert ambiguity(row)==(degree-double,double)
    return degree,degree-double


def compare():
    # Normalizing the height at position zero preserves all Hamming supports.
    for n in (3,9):
        counts = Counter()
        for tail in permutations(range(1,n)):
            row = (0,)+tail
            if valid(row):
                counts[measurements(row)] += 1
        assert sum(counts.values())=={3:1,9:225}[n]
        assert len({d for d,a in counts})==len(counts)
        for (d,a),count in sorted(counts.items()):
            yield [n,d,a,count,'all with h(0)=0']
    for n,first,second in [
        (9,tuple(range(9)),(0,1,3,7,4,2,6,8,5)),
        (15,(0,1,2,3,4,6,10,7,5,9,12,14,8,11,13),
            (0,1,2,3,4,6,10,7,5,13,8,9,12,14,11))
    ]:
        left,right = measurements(first),measurements(second)
        assert [x==y for x,y in zip(left,right)]==[n==15,n==9]
        for row,(d,a) in zip((first,second),(left,right)):
            yield [n,d,a,'',' '.join(map(str,row))]


if __name__=='__main__':
    if not __debug__:
        raise SystemExit('Run with assertions enabled')
    writer = csv.writer(sys.stdout,lineterminator='\n')
    writer.writerow(['period','changes','ambiguous_triples','rows','scope_or_witness'])
    writer.writerows(compare())
