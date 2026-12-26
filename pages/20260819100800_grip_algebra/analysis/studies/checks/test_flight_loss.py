"""One erased flight, with release index and all event boundaries retained."""
import unittest

from flight_loss import alternatives, plan, report


class FlightLoss(unittest.TestCase):
    def test_six_turn_clap(self):
        s = (3,)*6
        f = (None, 5, 4, 5, 4, 5)
        self.assertEqual(report(s, f), dict(scores=2, missing=0, distances=[3, 5],
            empty_counts=[4, 5], guaranteed=[1, 3, 5], possible=list(range(6)),
            probe_at=[2]))
        self.assertEqual(report(s, f, {0: 0})['distances'], [5])
        self.assertIsNone(report(s, f, {1: 1}))
        self.assertEqual(len(plan(s)), 2)
        self.assertEqual(len(plan(s, 0)), 1)

    def test_even_cycle_recovers_flight_but_not_order(self):
        s = (3,)*4
        info = report(s, (None, 4, 4, 4))
        self.assertEqual(info['distances'], [4])
        self.assertEqual(info['scores'], 4)
        self.assertEqual(info['empty_counts'], [2])
        self.assertEqual(len(plan(s)), 2)

    def test_forced_late_and_multiwrap(self):
        self.assertEqual(plan((1,1)), ())
        self.assertEqual(report((1,), (None,))['distances'], [1])
        self.assertEqual(report((101,), (None,))['distances'], [199,201])
        self.assertEqual(report((101,)*200, (None,)+(200,)*199)['scores'], 2**100)

    def test_reject_bad_mask(self):
        for f in [(None,), (None,None), (1,1), (None,-1), (None,1.5)]:
            with self.assertRaises(ValueError):
                list(alternatives((3,3), f))
        with self.assertRaises(ValueError):
            plan((3,3), 2)
        self.assertIsNone(report((3,3), (None, 9)))

    def test_lost_value_can_change_a_swap(self):
        self.assertEqual(report((2,)*4, (None, 2, 2, 3))['distances'], [1, 3])
        self.assertEqual(plan((2,)*4), (0,1,2,3))

    def test_constant_heights(self):
        from math import gcd
        for p in range(2, 33):
            for h in range(2, p+3):
                g = gcd(h-1, p)
                if g == 1:
                    d = pow(h-1, -1, p)
                    width = min(n for n in (d, p-d) if n % 2)
                    expected = (p+width-1)//width
                else:
                    expected = g
                self.assertEqual(len(plan((h,)*p)), expected)
