"""Exact observation orders and closed-walk witnesses for Q31."""
from fractions import Fraction
from itertools import product
from math import comb
import csv
import sys


def rank(rows):
    pivots = {}
    for row in rows:
        row = list(map(Fraction, row))
        for i in range(len(row)):
            x = row[i]
            if not x:
                continue
            if i not in pivots:
                pivots[i] = [v/x for v in row]
                break
            row = [v-x*w for v,w in zip(row,pivots[i])]
    return len(pivots)


def edge_order(n, cap, hybrid):
    # All rank pairs attained by allowed edges, including swaps of two labels.
    edges = [(i,i+1) for i in range(cap)]
    if hybrid:
        edges += [(i,i+2) for i in range(cap-1)]
        edges += [(i,i) for i in range(1,min(cap,n-1)+1)]
    def lift(f):
        return [f(a)+f(b) for a,b in edges]
    target = lift(lambda q:int(0<q<n))
    basis = []
    for order in range(cap+1):
        basis.append(lift(lambda q:comb(q,order)))
        if rank(basis)==rank(basis+[target]):
            return order
    raise AssertionError('missing interpolation basis')


def observe(n, cap, trace, width):
    cells = [0]*(1<<n)
    signed = packets = mixed = 0
    for a,b in zip(trace,trace[1:]+trace[:1]):
        q = a.bit_count()
        assert q<=cap and (a^b).bit_count() in (1,width)
        if (a^b).bit_count()==2:
            packets += 1
            signed += (-1)**q
        mixed += int(0<q<n)
        cells[a] += 1
    assert signed==sum((-1)**x.bit_count() for x in trace)
    for i in range(n):
        bit = 1<<i
        for x in range(1<<n):
            if x&bit==0:
                cells[x] += cells[x|bit]
    assert cells[0]==len(trace)
    if n==4:
        pair_sum = sum(x.bit_count()*(4-x.bit_count()) for x in trace)
        assert 8*mixed==2*pair_sum+len(trace)-signed
    return cells,mixed,packets


def witness(n, cap, order, width, base=1, repeats=1):
    if not order:
        return
    if cap==1:
        paths = [[0,1],[1,2]]
    else:
        dimension = order+int(width==1)
        toggle = (1<<order) if width==1 else 3
        paths = [[],[]]
        for i in range(1<<dimension):
            x = i ^ (i>>1)
            for parity,path in enumerate(paths):
                path.append(x)
                if x < (x^toggle) and x.bit_count()%2==parity:
                    path.extend([x^toggle,x]*repeats)
        for _ in range(base-1):
            for path in paths:
                path.extend(i^(i>>1) for i in range(1<<dimension))
    (a,x,p),(b,y,r) = [observe(n,cap,path,width) for path in paths]
    assert x!=y and a[0]==b[0]
    assert min(i.bit_count() for i in range(1<<n) if a[i]!=b[i])==order
    if width==2 and cap>=2:
        assert p==r and (2*base+repeats)*p==repeats*a[0]
        assert abs(x-y)*(1<<cap)==p*(4 if n==cap else 2)


def check(n,cap):
    single = edge_order(n,cap,False)
    hybrid = edge_order(n,cap,True)
    assert single==(cap-1 if cap<n else n-2+n%2)
    assert hybrid==(cap if cap<n else n-n%2)
    witness(n,cap,single,1)
    if hybrid>single:
        for base,repeats in [(1,1),(3,2),(1,4)]:
            witness(n,cap,hybrid,2,base,repeats)
    return [n,cap,single,hybrid]


def short_walks():
    # Directly group labelled records, independently of the rank calculation.
    for n,length in [(2,6),(3,5),(4,4)]:
        for cap in range(1,n+1):
            vertices = [x for x in range(1<<n) if x.bit_count()<=cap]
            for width in (1,2):
                k = edge_order(n,cap,width==2)
                if n==3 and width==1:  # no odd-length single-flip cycles
                    continue
                groups = {}
                for path in product(vertices,repeat=length):
                    if any((a^b).bit_count() not in (1,width)
                           for a,b in zip(path,path[1:]+path[:1])):
                        continue
                    cells,value,_ = observe(n,cap,list(path),width)
                    key = tuple(v for i,v in enumerate(cells) if i.bit_count()<=k)
                    assert groups.setdefault(key,value)==value
                assert groups


if __name__=='__main__':
    if not __debug__:
        raise SystemExit('Run with assertions enabled')
    short_walks()
    for parity,expected in [(0,Fraction(5,6)),(1,Fraction(11,12))]:
        visits = [x for x in range(16) for _ in range(1+(x.bit_count()%2==parity))]
        assert Fraction(sum(x not in (0,15) for x in visits),len(visits))==expected
        assert all(sum(x&subset==subset for x in visits)*2**subset.bit_count()==len(visits)
                   for subset in range(15))
    output = csv.writer(sys.stdout,lineterminator='\n')
    output.writerow(['labels','max_held','single_order','hybrid_order'])
    output.writerows(check(n,c) for n in range(2,13) for c in range(1,n+1))
