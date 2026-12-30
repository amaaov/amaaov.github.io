"""Directly enumerate the null rotations on small examples."""
import unittest
from itertools import product
from phase_counts import intact_segments, independent, split, score


class PhaseCounts(unittest.TestCase):
    def test_all_shifts(self):
        for rows in [[(0,0,1)], [(1,0,0),(0,1,1),(0,0,1),(0,1,0)]]:
            n = len(rows)
            counts = [0]*4
            for b,c in product(range(n),repeat=2):
                for i,(a,_,_) in enumerate(rows):
                    counts[a + rows[(i+b)%n][1] + rows[(i+c)%n][2]] += 1
            self.assertEqual(independent(rows), [x/n**2 for x in counts])

    def test_breaks_and_endpoints(self):
        row = dict.fromkeys('123LR',(1,2,3))
        zero = dict.fromkeys('123LR',(0,0,0))
        data = [row]*40 + [zero] + [row]*41 + [zero] + [row]*44
        self.assertEqual([len(s) for s in intact_segments(data) if len(s)>=41], [41,44])

    def test_two_groups(self):
        self.assertEqual(split([-4,-3,2,3]), -0.5)
        with self.assertRaises(ValueError):
            split([1,1])
        values = [(i*i,i,0) for i in range(-2,3)]
        self.assertEqual(score(values,(1,0,0),2),0)

    def test_pair_costs_recover_all_rotations(self):
        from phase_counts import rotation_costs
        rows = [(0,1,1),(1,1,1),(0,0,1),(0,1,0),(1,0,0)]
        n = len(rows)
        expected = [sum(rows[i][0]==rows[(i+b)%n][1]==rows[(i+c)%n][2] for i in range(n))
                    for b,c in product(range(n),repeat=2)]
        self.assertEqual(list(rotation_costs(rows)), expected)
