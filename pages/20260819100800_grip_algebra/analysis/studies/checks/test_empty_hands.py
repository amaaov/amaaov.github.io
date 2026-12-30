"""Cross-check the empty-hand comparisons without the gap or pulse formulas."""
from fractions import Fraction as Q
from itertools import product
import unittest

from empty_hands import (HOLDS, WITNESS, exposure, schedules, load, timing,
                         comparisons, packets)


class EmptyHands(unittest.TestCase):
    def test_calendar_by_occupying_quarter_beats(self):
        for period in (10, 12, 14):
            count = 0
            for paths in schedules(period):
                count += 1
                calendar = packets(period, paths)
                for ticks in (2, 4, 6, 7):
                    occupied = {(4 * beat - t) % (4 * period)
                                for path in paths for beat in path
                                for t in range(1, ticks + 1)}
                    self.assertEqual(exposure(calendar, Q(ticks, 4)),
                                     1 - Q(len(occupied), 4 * period))
            self.assertEqual(count, (7 if period == 14 else 5) ** 4)

    def test_counterexample_and_seam(self):
        for paths, expected in zip(WITNESS, (Q(1, 8), Q(3, 40)), strict=True):
            for i, path in enumerate(paths):
                self.assertEqual({b % 2 for b in path}, {i // 2})
                self.assertEqual(sorted([(path[0] - path[1]) % 10, path[1] - path[0]]), [4, 6])
            calendar = packets(10, paths)
            for k in range(10):
                rotated = calendar[k:] + calendar[:k]
                self.assertEqual(exposure(rotated, Q(3, 2)), Q(3, 20))
                self.assertEqual(exposure(rotated, Q(7, 4)), expected)

    def test_pair_count_by_direct_comparison(self):
        rows = [packets(10, paths) for paths in schedules(10)]
        values = [(p.count(2), exposure(p, Q(7, 4))) for p in rows]
        counts = [0, 0, 0]
        for x, a in values:
            for y, b in values:
                if x < y:
                    counts[1 + (b > a) - (b < a)] += 1
        self.assertEqual(comparisons(10, False)[-1], counts)

    def test_force_by_simpson_integration(self):
        for h, shift in product((Q(1, 10), Q(1, 2), Q(1), Q(2)), (1, 2)):
            def pulse(t):
                x = min(t, 4 - t)
                return max(0, x) if x <= 1 else 1 + (h - 1) * (x - 1)
            samples = [10 * (pulse(t) + pulse(t - shift)) / (2 + h)
                       for t in (Q(i, 2) for i in range(21))]
            def mean(power):
                return sum((4 if i % 2 else 2) * x ** power
                           for i, x in enumerate(samples)) / 60
            self.assertEqual(mean(1), 2)
            self.assertEqual(load(h, shift), (max(samples), mean(2)))

    def test_table_two_by_frame(self):
        occupied = {i for a, b in HOLDS for i in range(a, b)}
        self.assertEqual(set(range(14, 61)) - occupied, {48})
        self.assertEqual(timing()['observed'], [1])
        self.assertEqual(timing()['common_dwell'], [Q(1, 7), Q(15, 7)])

    def test_force_order_boundary(self):
        for i in range(1, 41):
            h = Q(i, 20)
            (one, a), (two, b) = (load(h, s) for s in (1, 2))
            self.assertEqual((one - two) * (2 + h), 10 * (h - 1))
            self.assertEqual((a - b) * 30 * (2 + h)**2, 100 * (h*h + 6*h - 1))

    def test_second_crossover_and_hand_control(self):
        from empty_hands import crossovers
        self.assertEqual(crossovers(14), {'3/2': 43904, '5/3': 4704})
        self.assertEqual(timing()['other_same_hand'], [1])
        self.assertEqual(timing()['permuted_empty_ticks'], {0: 24, 1: 24, 2: 24})
        self.assertEqual(timing()['expanded'], [])
        self.assertEqual(timing()['contracted'], [3])

    def test_same_hand_rhythms_different_longest_opening(self):
        from empty_hands import phase_control
        reference, shifted = phase_control()
        self.assertEqual(reference['calendar'], '0002200022')
        self.assertEqual(shifted['calendar'], '0000220022')
        for row in (reference, shifted):
            self.assertEqual(sum(row['gaps']), 5)
            self.assertEqual(len(row['gaps']), 2)
        self.assertEqual(max(reference['gaps']), Q(5, 2))
        self.assertEqual(max(shifted['gaps']), Q(7, 2))
