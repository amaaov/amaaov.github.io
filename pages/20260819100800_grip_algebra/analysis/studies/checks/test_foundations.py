"""Independent finite checks for foundations.md and recognition.md."""
from fractions import Fraction as Q
from math import comb
from unittest import TestCase

from holding_topology import compute, descents
from compare import X, Y, ac, hist, load
from hybrid_rows import product_rows


def first_steps(weights):
    # For three labels the singleton i and its complement have the same wait.
    a,b,c = weights
    det = 1-a*a-b*b-c*c-2*a*b*c
    waits = [(1-x*x+y+z+x*(y+z))/det for x,y,z in
             [(a,b,c),(b,a,c),(c,a,b)]]
    for i,j,k in [(0,1,2),(1,0,2),(2,0,1)]:
        assert waits[i] == 1+weights[j]*waits[k]+weights[k]*waits[j]
    return waits


def descent_count(n, ranks):
    counts = [1]
    for i in range(1,n):
        # Insert a last value of rank j and renumber the previous values.
        counts = [sum(counts[j:] if i in ranks else counts[:j]) for j in range(i+1)]
    return sum(counts)


def fixed(n,p,k):
    for cycles in range(1,n//p+1):
        yield sum(comb(cycles,j)*comb(n-p*cycles,k-p*j)
                  for j in range(min(cycles,k//p)+1))


class Foundations(TestCase):
    def test_return(self):
        weights = Q(1,2),Q(1,3),Q(1,6)
        waits = first_steps(weights)
        self.assertEqual(len(set(waits)),3)
        self.assertEqual(sum(p*(1+w) for p,w in zip(weights,waits)),4)
        survival = Q(1)
        for k in range(1,101):
            survival *= 1-Q(1,k+1)
            self.assertEqual(survival,Q(1,k+1))

    def test_descent(self):
        for n in range(2,10):
            for ranks, count in descents(n).items():
                self.assertEqual(descent_count(n,ranks),count)
        for n in (10,11):
            for s in range((n-2)//2+1):
                if n==11 and s<2:
                    continue
                compute(n,s,descent_count)

    def test_symmetry(self):
        self.assertEqual([min(fixed(8,p,4)) for p in (2,3)],[6,4])
        self.assertEqual([p for p in (2,3,7,11) if min(fixed(11,p,5))==0],[7,11])

    def test_dilation(self):
        for step in range(1,11):
            a,b = [''.join(c+'B'*(step-1) for c in w) for w in (X,Y)]
            self.assertEqual(ac(a),ac(b))
            self.assertEqual(hist(a,4*step),hist(b,4*step))
            self.assertEqual([max(load(w,4*step+1)) for w in (a,b)],[2,3])

    def test_product(self):
        row = product_rows([0,1,5,3,4,8,6,7,2],7)
        self.assertEqual(row["moves"],861)

    def test_longer(self):
        from longer import census
        expected = [(4,1),(8,2),(25,7),(20,5),(35,10),(24,6),(24,6)]
        for n in range(16,29):
            self.assertEqual(census(n)[2:],(0,0) if n%2 else expected[(n-16)//2])

    def test_degree_bound_arithmetic(self):
        from math import gcd
        successes = 63+3*1082
        misses = 2*(63**2-successes)//63
        self.assertLess(3*misses,63)
        self.assertLess(50**2+13**2,63*(63-misses))
        g = max(gcd(63,a*a+a+1) for a in range(63))
        self.assertLess(63*g+3*12*g+3*12**2,successes)
