"""Cross-check closed intervals against direct integer millisecond trials."""
import json
from itertools import product
from pathlib import Path
import unittest

import sweep


class Contracts(unittest.TestCase):
    def test_return_needs_first_valid_intervention(self):
        # Direct grip, no intervention, passive floor, active steering.
        for n in range(1, 6):
            for trace in product("H.FG", repeat=n):
                for deadline in range(n):
                    hits = [j for j, x in enumerate(trace) if x in "HG"]
                    first = hits[0] if hits else None
                    expected = first is not None and 0 < first <= deadline
                    self.assertEqual(sweep.booked(trace, deadline), expected)
                    self.assertFalse(sweep.booked(trace, deadline, accepted=lambda j: j != first))
        self.assertFalse(sweep.booked("FFH", 2, prior=False))
        self.assertFalse(sweep.booked("FFH", 2, planned=False))
        self.assertTrue(sweep.booked("FFH", 2))
        self.assertTrue(sweep.booked("..G", 2))
        self.assertFalse(sweep.booked("G.G", 2))

    def test_direct_trial_matches_interval_intersection(self):
        for beat, reset, mass, gravity, jitter in sweep.cases():
            dwell = sweep.admissible(beat, reset, mass, gravity, jitter)
            low = max(230, 3 * beat - sweep.upper_flight(mass, gravity)) + jitter
            high = min(2 * beat - reset, 3 * beat - 400) - jitter
            self.assertEqual(dwell, list(range(low, high + 1)))

    def test_tied_constraints_and_boundary(self):
        self.assertEqual(sweep.upper_flight(130, 10), 800)
        self.assertEqual(sweep.admissible(600, 200, 130, 10, 0), [1000])
        self.assertEqual(sweep.admissible(600, 200, 130, 10, 1), [])
        self.assertEqual(sweep.admissible(620, 200, 130, 10, 0), [])

    def test_freeze(self):
        self.assertEqual(sweep.results(), json.loads(Path("results.json").read_text()))


if __name__ == "__main__":
    unittest.main()
