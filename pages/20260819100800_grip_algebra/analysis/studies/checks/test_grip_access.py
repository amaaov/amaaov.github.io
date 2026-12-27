"""Compare the two access bounds with searches on complete grip assignments."""
from itertools import accumulate, product
import unittest

from grip_access import pass_reads, window_reads
from grip_search import minimum_grips, worst_reads
from grip_modes import routes


def binary(length):
    return minimum_grips([(0, 1)]*(length-1) + [(1, 0)])


class GripAccess(unittest.TestCase):
    def test_passes_count_the_initial_viewing(self):
        for length in range(1, 13):
            rows = binary(length)
            for passes in range(1, 5):
                self.assertEqual(pass_reads(length, passes),
                                 worst_reads(rows, passes=passes), (length, passes))
        self.assertEqual([pass_reads(8, p) for p in (1, 2, 3)], [8, 5, 4])
        self.assertEqual(pass_reads(2**30, 30), 31)

    def test_unequal_gaps_and_inclusive_boundary(self):
        for length in range(1, 8):
            rows = binary(length)
            for gaps in product((1, 3), repeat=length-1):
                times = tuple(accumulate(gaps, initial=0))
                for width in range(times[-1]+1):
                    self.assertEqual(window_reads(times, width),
                                     worst_reads(rows, window=(times, width)), (times, width))

    def test_actual_ternary_routes(self):
        word = (1, 1, 1, 7, 1, 7)
        rule = {1: (1, 0, 2), 7: (0, 2, 1)}
        paths = routes(word, 18)
        totals = [0]*5
        for path in paths:
            rows = minimum_grips([rule[word[i % 6]] for i in path])
            self.assertEqual(len(rows), 18)
            self.assertEqual(worst_reads(rows, passes=2), 4)
            for i, width in enumerate((0, 1, 2, 6, 7)):
                cost = worst_reads(rows, window=(path, width))
                self.assertEqual(window_reads(path, width), cost)
                totals[i] += cost
        self.assertEqual(totals, [18, 15, 13, 13, 12])

    def test_interleaving_independent_routes_on_a_shared_clock(self):
        rows = [tuple(g for pair in zip(a, b) for g in pair)
                for a, b in product(binary(4), binary(4))]
        for passes in (1, 2):
            self.assertEqual(worst_reads(rows, passes=passes), 2*pass_reads(4, passes))
        for width in range(4):
            self.assertEqual(worst_reads(rows, window=(range(8), width)),
                             2*window_reads(range(0, 8, 2), width))

    def test_restricted_transitions_may_change_the_answer_or_prevent_closure(self):
        swap, stay = (1, 0), (0, 1)
        follow = {(0, 0), (1, 1)}
        invert = {(0, 1), (1, 0)}
        steps = [stay, stay, swap]
        with self.assertRaises(ValueError):
            minimum_grips(steps, [follow, follow, invert])
        rows = minimum_grips(steps, [follow, follow, follow])
        self.assertEqual(set(rows), {(0, 0, 0), (1, 1, 1)})
        self.assertEqual(worst_reads(rows, passes=1), 1)
        self.assertEqual(worst_reads(rows, window=((0, 1, 2), 0)), 1)
        rows = minimum_grips(steps, [invert, invert, follow])
        self.assertEqual(set(rows), {(0, 1, 0), (1, 0, 1)})

    def test_reject_invalid_access(self):
        for length, passes in [(0, 2), (4, 0), (3, 1.5)]:
            with self.assertRaises(ValueError):
                pass_reads(length, passes)
        for times, width in [((), 1), ((1, 1), 2), ((2, 1), 0), ((0, 1), -1)]:
            with self.assertRaises(ValueError):
                window_reads(times, width)
