"""Cross-check age walks against direct release words and lifted return pairs."""
from collections import Counter
from itertools import product
import unittest

from return_order import ranks
from return_spread import maximum, spectrum, inversions, recover


class ReturnSpread(unittest.TestCase):
    def test_deadline_hole_and_residual(self):
        bins = spectrum(5, 3, 1, 5)
        self.assertEqual(sorted({v for v, _ in bins}), [0, 10, 20, 30, 40, 50, 70, 80])
        peak, count, word = maximum(5, 3, 1, 5)
        self.assertEqual((peak, count), (80, 5))
        self.assertEqual(sorted(word), [1, 1, 3, 5, 5])
        self.assertEqual(maximum(6, 3, 1, 5)[:2], (144, 2))
        # Two complete orbits plus a partial one. The exceptional step matters.
        peak, count, word = maximum(12, 6, 1, 9)
        self.assertEqual((peak, count), (1968, 36))
        self.assertEqual(Counter(word), {1: 4, 5: 1, 9: 7})
        ranks(word)

    def test_lost_names_preserve_order_only_with_ordered_age_sums(self):
        for word, overtakes in [((1, 3, 5, 2, 4), 3), ((1, 4, 2, 5, 3), 4)]:
            _, _, sums, pooled = ranks(word)
            self.assertEqual(pooled, [5, 4, 3, 2, 1])
            self.assertEqual(recover(sums, 3), word)
            self.assertEqual(inversions(word), (overtakes, 5, 5))

    def test_multiple_seams_and_zero_waits(self):
        self.assertEqual(recover([15, 18, 12], 3), (0, 0, 9))
        self.assertEqual(inversions((0, 0, 9)), (6, 27, 27))
        self.assertEqual(spectrum(1, 3, 1, 10), {(0, 0): 1})
        self.assertEqual(spectrum(4, 1, 1, 1), {(0, 0): 1})

    def test_bad_parameters_and_impossible_observations(self):
        for args in [(0, 2, 1, 3), (3, 4, 0, 3), (3, 0, 1, 2), (3, 2, 2, 3)]:
            for fn in (spectrum, maximum):
                with self.assertRaises(ValueError):
                    fn(*args)
        for sums in [(), (2, 2), (3, 6), (3, 4, 3, 4, 4)]:
            with self.assertRaises(ValueError):
                recover(sums, 2)

    def test_full_frontier_by_direct_words(self):
        cells = total = 0
        for p, cap in product(range(1, 7), range(1, 9)):
            observed = Counter()
            for word in product(range(cap+1), repeat=p):
                if len({(i+k) % p for i, k in enumerate(word)}) != p:
                    continue
                m = sum(word)//p
                variance = p*sum((k-m)**2 for k in word)
                count, starts, ends = inversions(word)
                self.assertEqual((2*p*starts, starts), (variance, ends))
                sums = ranks(word)[2]
                self.assertEqual(recover(sums, m), word)
                for u in range(min(1, min(word))+1):
                    observed[u, m, variance, count] += 1
            for u in (0, 1):
                for m in range(u, cap+1):
                    direct = {(v, o): n for (floor, mean, v, o), n in observed.items()
                              if (floor, mean) == (u, m)}
                    self.assertEqual(spectrum(p, m, u, cap), direct, (p, m, u, cap))
                    marginal = Counter()
                    for (v, o), n in direct.items():
                        marginal[v] += n
                    cells += len(marginal)
                    total += sum(marginal.values())
                    peak, count, word = maximum(p, m, u, cap)
                    self.assertEqual((peak, count), (max(marginal), marginal[max(marginal)]))
                    self.assertEqual((len(word), sum(word)), (p, p*m))
                    self.assertTrue(u <= min(word) <= max(word) <= cap)
                    self.assertEqual(p*sum((k-m)**2 for k in word), peak)
                    ranks(word)
        self.assertEqual((cells, total), (2405, 34398))
