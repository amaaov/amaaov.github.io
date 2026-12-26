"""One physical record, several operational definitions of holding."""
from fractions import Fraction as Q
import unittest

from criteria import durations, rhythm_cost


class Criteria(unittest.TestCase):
    def test_handoff_and_overlap(self):
        record = [('A', 'grip', 0, 1), ('A', 'jet', 1, 2),
                  ('A', 'magnetic', Q(2, 3), Q(4, 3)), ('B', 'viscous', 0, 2)]
        self.assertEqual(durations('AB', record, {'grip'}, 2), {(1, 0): 1, (0, 0): 1})
        self.assertEqual(durations('AB', record, {'grip', 'jet', 'magnetic'}, 2),
                         {(1, 0): 2})
        self.assertEqual(durations('AB', record, {row[1] for row in record}, 2),
                         {(1, 1): 2})

    def test_unseen_gap_and_empty_domain(self):
        rows = [('A', 'radiation', 0, Q(1, 3)), ('A', 'jet', Q(2, 5), 1)]
        self.assertEqual(durations('A', rows, {'radiation', 'jet'}, 1)[(0,)], Q(1, 15))
        self.assertEqual(durations([], [], set(), 1), {(): 1})

    def test_reject_bad_intervals_and_labels(self):
        for row in [('A', 'jet', 1, 0), ('B', 'jet', 0, 1), ('A', 'jet', 0, 2),
                    ('A', 'jet', 0, 0.1)]:
            with self.assertRaises(ValueError):
                durations('A', [row], {'jet'}, 1)
        with self.assertRaises(ValueError):
            durations('AA', [], set(), 1)

    def test_real_phase_bounds(self):
        from itertools import permutations
        for d in [Q(0), Q(2, 5), Q(1), Q(13, 11), Q(3, 2), Q(2)]:
            s, p = min(2*d, 3-d), 2*min(d, 1)
            self.assertEqual(rhythm_cost(d, 0)[0], s)
            self.assertEqual(rhythm_cost(d, 1, (4, 0, 2))[1], p)
            for shift in [Q(-1, 3), Q(1, 7), Q(5, 6), Q(7, 3), Q(29, 6)]:
                for order in permutations((0, 2, 4)):
                    a, b = rhythm_cost(d, shift, order)
                    self.assertGreaterEqual(a, s)
                    self.assertGreaterEqual(b, p)

    def test_advance_independent_ruby_grid(self):
        import json
        from pathlib import Path
        import subprocess
        results = json.loads(subprocess.check_output(
            ['ruby', str(Path(__file__).with_name('criteria.rb'))]))
        self.assertEqual(results['whole'], [0, 0, 0, 0, 10])
        self.assertEqual(results['quarters'], [0, 0, 0, 8, 60])
        for key, word, ticks in [('five', 'GGFJF', 1), ('four', 'GJGF', 4)]:
            for i in range(len(word) * ticks):
                measured = self.mixed(word, Q(i, ticks), 1)
                self.assertEqual([x * ticks for x in measured], results[key][i])

    def test_partial_qualification(self):
        for x in (Q(0), Q(1, 7), Q(1, 2), Q(4, 5), Q(1)):
            self.assertEqual(self.mixed('GGFJF', 1, x), [2, 2 + 2*x])
            self.assertEqual(self.mixed('GGFJF', 2, x), [4, 4 - 2*x])

    @staticmethod
    def mixed(word, shift, extra_length):
        rows = []
        n = len(word)
        for label, advance in enumerate((0, shift)):
            for beat, mode in enumerate(word):
                length = {'F': 0, 'G': 1, 'J': extra_length}[mode]
                if not length:
                    continue
                start = (beat - advance) % n
                end = start + length
                rows.append((label, mode, start, min(end, n)))
                if end > n:
                    rows.append((label, mode, 0, end - n))
        return [sum(t for (a, b), t in durations(range(2), rows, accepted, n).items() if a != b)
                for accepted in ('G', 'GJ')]
