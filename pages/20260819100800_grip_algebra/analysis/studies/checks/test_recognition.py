"""Enumerate menus and check cyclic contact shares directly in integer ticks."""
from fractions import Fraction as Q
from itertools import combinations, product
from unittest import TestCase


def moves(s,c):
    for action in product(*(range(c-x+1) for x in s[1:]+(0,))):
        if sum(action)==s[0]:
            yield action,tuple(x+y for x,y in zip(s[1:]+(0,),action))


def equal(s,t,r,c):
    total = sum(s[:r])
    return s[:r]==t[:r] and all(x==y or max(x,y)+total<=c for x,y in zip(s[r:],t[r:]))


def isolated(d):
    # The only variable tracks in the six blocks are C and D.
    u,v = (1/(2-d)).as_integer_ratio()
    rows = [([6,10,15],11,-u),([6,10,15],12,u),([6,11,15],11,u+v),
            ([6,11,15],12,-u),([7,11,15],11,-2*v),([7,12,16],11,v)]
    for sign in (-1,1):
        yield [([0,4,8,13],[1,5,9,14],[2]+c,[3,7,z,16])
               for c,z,w in rows for _ in range(sign*w)]


def double(parity):
    return [([4,-a],[4,-b],[6,1+c],[6,1+e])
            for a,b,c,e in product(range(2),repeat=4) if (a+b+c+e)%2==parity]


def inspect(blocks,width,d,rests):
    p = width*len(blocks)
    q = d.denominator
    states = [0]*(p*q)
    active = [0]*p
    for j in range(4):
        times = sorted((i*width+t)%p for i,b in enumerate(blocks) for t in b[j])
        assert {(t-times[i-1])%p for i,t in enumerate(times)} == {4,5}
        for t in times:
            active[t] += 1
            for k in range(d.numerator):
                states[t*q-1-k] |= 1<<j
    assert max(active)<=2 and all(any(active[i-k] for k in range(rests+1)) for i in range(p))
    shares = tuple(sum(s&mask==mask for s in states) for mask in range(1,16))
    mixed = sum(0<s<15 for s in states)
    return shares,Q(mixed,p*q),active.count(0)


class Recognition(TestCase):
    def test_orders(self):
        for d in [Q(3,2),Q(5,4),Q(7,4),Q(17,11)]:
            (a,x,r),(b,y,s) = [inspect(w,18,d,1) for w in isolated(d)]
            self.assertNotEqual(r,s)
            self.assertNotEqual(x,y)
            self.assertTrue(all(u==v for i,(u,v) in enumerate(zip(a,b),1) if bin(i).count("1")<=2))
            (a,x,_),(b,y,_) = [inspect(double(i),9,d,2) for i in (0,1)]
            self.assertEqual(a[:-1],b[:-1])
            self.assertEqual(y-x,2*(d-1)/72)

    def test_menus(self):
        for c,Dmax in [(1,7),(2,5),(3,4),(4,4)]:
            for D in range(1,Dmax+1):
                states = list(product(range(c+1),repeat=D))
                graph = {s:list(moves(s,c)) for s in states}
                classes = dict.fromkeys(states,0)
                for r in range(1,D+1):
                    index = {}
                    classes = {s:index.setdefault(tuple((a,classes[t]) for a,t in graph[s]),len(index))
                               for s in states}
                    for k in range(1,c*D):
                        group = [s for s in states if sum(s)==k]
                        for s,t in combinations(group,2):
                            self.assertEqual(classes[s]==classes[t],equal(s,t,r,c))
                        if D>=2:
                            self.assertEqual(len(set(classes[s] for s in group))==len(group),
                                             r>=min(D-1,D-k//c))
