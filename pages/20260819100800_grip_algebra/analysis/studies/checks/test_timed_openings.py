"""Cross-check timing requests without using the inverse to construct witnesses."""
from itertools import product, combinations
import unittest

from signed_events import schedules
from timed_openings import assess


class Timed(unittest.TestCase):
    def test_same_empty_count_different_lengths(self):
        s, f, gaps = (3,)*4, (4,)*4, (4,)*4
        self.assertEqual(assess(s, f, gaps, {0:3})['status'], 'possible')
        self.assertEqual(assess(s, f, gaps, {0:3, 1:3})['status'], 'impossible')
        self.assertEqual(assess(s, f, gaps, {0:3, 1:2})['status'], 'possible')
        self.assertEqual(assess(s, f, (2,)*4, {0:1})['status'], 'infeasible')

    def test_timing_deadline_and_swapped_catches(self):
        s = (3,)*6
        # Compare the same two early/late rows with the two catches reversed.
        for r in schedules(s):
            if r.held != (0,1,1,1,1,1):
                continue
            result = assess(s, r.flights, (4,)*6, {0:1})
            self.assertEqual(result['status'], 'guaranteed')
            self.assertEqual(result['witness']['catches'][0][0][0],
                             1 if r.signed[1] == 2 else 2)
            self.assertEqual(assess(s, r.flights, (4,)*6, {0:2})['status'], 'possible')

    def test_exponential_and_erased(self):
        self.assertEqual(assess((101,)*200, (200,)*200, (4,)*200,
                               {0:2,100:1})['status'], 'impossible')
        self.assertEqual(assess((3,)*6, (None,5,4,5,4,5), (3,)*6,
                               {1:1,3:1,5:1})['status'], 'guaranteed')

    def test_compare_to_direct_tick_assignments(self):
        for s in [(3,)*4, (2,)*4, (4,4,1)]:
            p = len(s)
            groups = {}
            for row in schedules(s):
                slots = [j for j,x in enumerate(row.signed) if x < 0]+[2*p]
                sizes = [b-a-1 for a,b in zip(slots,slots[1:])]
                for gaps in [(4,)*p, tuple(range(2,2+p))]:
                    times = [list(combinations(range(1,t), n)) for t,n in zip(gaps,sizes)]
                    for assignments in product(*times):
                        waits = tuple(0 if q else gap[0] for q,gap in zip(row.held, assignments))
                        for loss in (None,0):
                            f = list(row.flights)
                            if loss is not None:
                                f[loss] = None
                            groups.setdefault((tuple(f),gaps),set()).add(waits)
            for (f,gaps), rows in groups.items():
                for a,b in product([1,2,3],repeat=2):
                    outcomes = {r[0] >= a and r[1] >= b for r in rows}
                    want = 'possible' if len(outcomes)==2 else (
                        'guaranteed' if True in outcomes else 'impossible')
                    actual = assess(s, f, gaps, {0:a,1:b})
                    self.assertEqual(actual['status'], want)
                    if True in outcomes:
                        w = actual['witness']
                        produced = tuple(0 if q else gap[0][1]
                                         for q,gap in zip(w['held'],w['catches']))
                        self.assertIn(produced, rows)
                        self.assertTrue(produced[0] >= a and produced[1] >= b)
