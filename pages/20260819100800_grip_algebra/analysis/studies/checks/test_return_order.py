"""Cross-check complete labels, continuous intervals and cut effects."""
from collections import Counter
import unittest

from return_order import example, ranks


class Returns(unittest.TestCase):
    def test_equal_means_and_multisets_without_equal_feasibility(self):
        self.assertEqual(len(ranks([2,3,4])[1]), 3)
        with self.assertRaises(ValueError):
            ranks([2,4,3])

    def test_immediate_returns_and_a_long_crossing(self):
        self.assertEqual(ranks([0,0,9]), ((4,4,1), [7,4,1], [15,18,12], [1]*9))

    def test_age_bins_count_waits_reaching_each_threshold(self):
        self.assertEqual(ranks([6,6,1,1,1])[3], [5,2,2,2,2,2])

    def test_means_can_oscillate_despite_every_return_being_finite(self):
        # Four props. At powers of two catch the oldest, otherwise the younger.
        ages = [2,1]
        total = 0
        for j in range(1,1025):
            reset = j & (j-1) == 0
            if j>=4 and reset:
                self.assertEqual(total,3*j//2-1)
            total += ages.pop(0 if reset else 1)
            ages = [ages[0]+1,1]
            self.assertEqual(total+sum(ages),3+2*j)
            if reset:
                self.assertEqual(total,2*j)

    def test_irregular_clock(self):
        # Integer milliseconds. Distinct gaps and delays, independent of prop order.
        gaps = [210,360,240,310,270,440,340]
        delays = [70,200,90,110,130,160,80]
        starts = [0]
        for j in range(365):
            starts.append(starts[-1]+gaps[j%7])
        catches = [starts[j]+delays[j%7] for j in range(364)]
        baseline = None
        for word in ([3]*5, [6,6,1,1,1], [11,1,1,1,1]):
            trace = example(word)
            repeats = 350//trace['cycle']+2
            releases = trace['released']*repeats
            returns = trace['caught']*repeats
            self.assertEqual(Counter((j%2,c) for j,c in enumerate(releases[:50])),
                             {(h,c):5 for h in range(2) for c in 'ABCDE'})
            observations = []
            for label in 'ABCDE':
                holds, free, counts = [], [], []
                for i,c in enumerate(releases[:350]):
                    if c != label:
                        continue
                    j = returns.index(c,i)
                    self.assertEqual(releases.index(c,i+1),j+2)
                    holds.append(starts[j+2]-catches[j])
                    free.append(catches[j]-starts[i])
                    counts.append(j-i)
                self.assertEqual(Counter(counts),Counter(word*14))
                self.assertEqual(sum(free),10*(3*sum(gaps)+sum(delays)))
                self.assertEqual(sum(free),70*1050)
                self.assertEqual(sum(holds),70*500)
                observations.append((sorted(holds),sum(free)))
            if baseline is None:
                baseline = observations
            self.assertEqual(observations,baseline)
