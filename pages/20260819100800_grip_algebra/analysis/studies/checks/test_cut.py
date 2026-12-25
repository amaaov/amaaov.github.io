"""Reverse rank codes, cut stability and a Latin crossing counterexample."""
from itertools import product
from unittest import TestCase
from route_checks import queue


def decode(code,b,offset=1):
    p = len(code)
    k = b-min(code)
    q = list(range(k*p+offset+k,k*p+offset,-1))
    w = [0]*p
    for i in reversed(range(-p,k*p)):
        q.append(i)
        w[i%p] = q.pop(code[i%p]-min(code))-i
    return tuple(w)


def encode(w,b):
    p = len(w)
    return tuple(b-sum(w)//p + sum(j+w[j%p]>i+h for j in range(i-max(w),i))
                 for i,h in enumerate(w))


class Cuts(TestCase):
    def test_reverse(self):
        for p,b in product(range(1,7),range(5)):
            seen = set()
            for code in product(range(b+1),repeat=p):
                w = decode(code,b)
                self.assertEqual(decode(code,b,7),w)
                self.assertTrue(queue(w))
                self.assertEqual(encode(w,b),code)
                self.assertEqual(sum(w),p*(b-min(code)))
                seen.add(w)
            self.assertEqual(len(seen),(b+1)**p)

    def test_unknown_cut(self):
        for w,expected in [((5,3,1),[(0,1,2),(0,1,4),(0,2,3)]),
                           ((4,2,3),[(0,1,2),(0,1,3),(0,1,2)])]:
            cuts = [tuple(sorted(i+w[(i+j)%3] for i in range(-max(w),0)
                                 if i+w[(i+j)%3]>=0)) for j in range(3)]
            self.assertEqual(cuts,expected)

    def test_grid(self):
        rows = ['012537486','236751804','124603578','375814062','460285317',
                '581362740','603478251','758140623','847026135']
        for board in (rows,[rows[1],rows[0],*rows[2:]]):
            for line in [*board,*zip(*board)]:
                self.assertEqual(len(set(line)),9)
            for row in board:
                self.assertEqual(len({(i+int(x)+1)%9 for i,x in enumerate(row)}),9)
        self.assertTrue(all(int(a)%2==int(b)%2 for a,b in zip(*rows[:2])))
