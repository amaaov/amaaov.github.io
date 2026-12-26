"""Marked release scores. Compare the inverse with chronological event orders."""
from collections import defaultdict
from itertools import product
import unittest

from flight_inverse import recover, probes
from signed_events import schedules, projection, trace


class FlightInverse(unittest.TestCase):
    def test_two_identical_release_words(self):
        for f, signed in [(3, (-3, 3)), (5, (-5, 1))]:
            s = (3, 3)
            row, = recover(s, (f, f))
            self.assertEqual(row.signed, signed * 2)
            self.assertEqual(projection(row.signed), s)

    def test_clap_and_seam(self):
        s = (3,) * 6
        options = [row for row in schedules(s) if row.held == (0, 1, 1, 1, 1, 1)]
        self.assertEqual(len(options), 2)
        self.assertEqual(len({trace(row.signed) for row in options}), 1)
        self.assertEqual(sum(a != b for a, b in zip(*(row.signed for row in options))), 4)
        self.assertEqual({row.signed[1] for row in options}, {2, 4})

    def test_ambiguity_and_partial_measurements(self):
        s, f = (3,) * 4, (4,) * 4
        self.assertEqual(probes(s), (0, 1))
        self.assertEqual(len(list(recover(s, f))), 4)
        self.assertEqual(len(list(recover(s, f, {0: 0, 2: 1}))), 2)
        self.assertEqual(len(list(recover(s, f, {0: 0, 1: 1}))), 1)
        self.assertEqual(list(recover(s, f, {0: 0, 2: 0})), [])
        self.assertEqual(probes((3,) * 6), ())

    def test_reject_bad_data_and_inconsistent_readings(self):
        for s, f in [((), ()), ((2, 1), (2, 1)), ((3, 3), (2,)), ((3, 3), (0, 2)),
                     ((3.0, 3), (3, 3)), ((3, 3), (3, False))]:
            with self.assertRaises(ValueError):
                list(recover(s, f))
        for f in [(4, 4), (2, 3), (6, 6), (1, 1)]:
            self.assertEqual(list(recover((3, 3), f)), [])
        with self.assertRaises(ValueError):
            list(recover((3, 3), (3, 3), {2: 0}))

    def test_no_spurious_completions(self):
        for s in [(1, 1), (2, 2), (3, 3), (4, 4, 1), (3,) * 4]:
            expected = defaultdict(set)
            for row in schedules(s):
                expected[row.flights].add(row)
            for f in product(*(range(1, 2*h + 1) for h in s)):
                self.assertEqual(set(recover(s, f)), expected.get(f, set()), (s, f))

    def test_multiwrap_and_forced_phases(self):
        for s in [(1,), (3,), (13, 3, 3, 3, 3), (5, 3, 1)*2, (4, 4, 1)*2]:
            for row in schedules(s):
                self.assertIn(row, recover(s, row.flights))
                self.assertEqual(projection(row.signed), s)

    def test_empty_hands_and_exponential_family(self):
        from flight_inverse import openings
        self.assertEqual(openings((3,)*4, (4,)*4), {
            'scores': 4, 'empty_count': 2, 'guaranteed': [], 'possible': [0,1,2,3],
            'probe_at': [0,1]})
        self.assertEqual(openings((3,)*4, (4,)*4, {0:0})['guaranteed'], [0])
        self.assertIsNone(openings((3,)*6, (4,)*6))
        # Shift by half a period. Each orbit is an independent unresolved pair.
        self.assertEqual(openings((101,)*200, (200,)*200)['scores'], 2**100)

    def test_general_event_projection(self):
        for word in [(), (0,1), (-1,2), (-2,2)]:
            with self.assertRaises(ValueError):
                projection(word)
        self.assertEqual(trace((-3,-3,-3,3,3,3)), (2,1,0,1,2,3))
