"""Run from studies with python3 -B -m unittest discover -s checks -p test_polytempo.py."""
import unittest
from fractions import Fraction as Q
from itertools import product

from polytempo import exchange, cycle, stage, rates
from polytempo_clocks import merge, sign, clock_trial
from math import isqrt


class Exchanges(unittest.TestCase):
    def test_example_restores_both_slots(self):
        word = 'LLRRLLRRLL'
        self.assertEqual(exchange(word), ('ABC', 'ACBCACBCAC'))
        self.assertEqual(rates(word, 2400), [150, 100, 75, 50, 125])

    def test_all_three_blocks_restore_the_slots(self):
        self.assertEqual(exchange('LRLRLR'), ('ABC', 'ABCABC'))
        for m in range(1, 80):
            state, props = exchange(stage(m))
            self.assertEqual(state, 'ABC')
            self.assertLessEqual(max(props.count(c) for c in 'ABC'), len(props)//2)

    def test_pooled_ratio_is_not_the_mean_of_relative_margins(self):
        result = cycle([2, 6], [1, 3], 3)
        self.assertEqual(result['flight'], [7, 5])
        self.assertEqual(result['pooled'], Q(1, 3))
        self.assertEqual(result['worst'], Q(1, 7))
        self.assertEqual(result['unweighted'], Q(13, 35))

    def test_a_and_b_keep_their_flights_when_a_fourth_label_joins(self):
        for incoming,expected in [('CACB',dict(A=[3],B=[3],C=[3,3])),
                                  ('CADB',dict(A=[3],B=[3],C=[7],D=[7]))]:
            slots = dict(L='A',R='B')
            released = {}
            flights = {}
            for t,(hand,prop) in enumerate(zip('LLRR'*2,incoming*2)):
                self.assertNotIn(prop,slots.values())
                out = slots.pop(hand)
                released[out] = 2*t
                if t>=4:
                    flights.setdefault(prop,[]).append(2*t+1-released[prop])
                slots[hand] = prop
            self.assertEqual(slots,dict(L='A',R='B'))
            self.assertEqual(flights,expected)

    def test_midpoint_equivalence_including_multiple_laps(self):
        for n in range(3, 10):
            for waits in product(range(1, 4), range(1, 6)):
                result = cycle([4, 6], waits, n)
                bound = Q(1, 2*n-3)
                self.assertLessEqual(result['pooled'], bound)
                self.assertEqual(result['pooled']==bound, waits==(2, 3))

    def test_separate_events_exclude_ties(self):
        for waits in [[0, 1], [1, 6], [1, 7]]:
            with self.assertRaises(ValueError):
                cycle([2, 6], waits, 3)


class Clocks(unittest.TestCase):
    def test_close_pairs_are_ordered_exactly(self):
        self.assertEqual(sign((0, 0)), 0)
        a,b = 2,1
        for _ in range(35):
            self.assertEqual(sign((a,-b)), 1)
            self.assertEqual(sign((-a,b)), -1)
            a,b = 2*a+3*b,a+2*b

    def test_half_offset_excludes_the_origin_tie(self):
        self.assertEqual(list(merge(4)), [('L',(0,0)), ('R',(0,200)),
                                         ('L',(400,0)), ('L',(800,0))])

    def test_merged_order_against_separately_sorted_clocks(self):
        # Independent fine-grid floors suffice here only after ruling out ties.
        count = 100001
        ticks = [(400*i*10**9,'L') for i in range(count)]
        ticks += [(isqrt(3*((400*i+200)*10**9)**2),'R') for i in range(count)]
        order = sorted(ticks)[:count]
        self.assertEqual(len({t for t,_ in order}),count)
        for (_, expected),(hand, _) in zip(order,merge(count)):
            self.assertEqual(expected,hand)

    def test_timing_budget_against_earliest_feasible_schedule(self):
        # Greedily give each release its earliest allowed time after the last.
        # With whole-ms budgets, 59 fails here while 60 suffices.
        scale = 10**9
        times = [a*scale+isqrt(3*(b*scale)**2) for _,(a,b) in merge(10001)]
        def feasible(budget):
            last = -1000*scale
            for t in times:
                last = max(t-budget*scale, last+120*scale)
                if last>t+budget*scale:
                    return False
            return True
        self.assertFalse(feasible(59))
        self.assertTrue(feasible(60))

    def test_fixed_vacancy_and_midpoint_differ(self):
        row = clock_trial(3)
        self.assertEqual(row['overlaps'], 1)
        self.assertEqual(row['minimum_gap'], [400,-200])
        self.assertEqual(row['empty_time'], [-340,200])


if __name__ == '__main__':
    unittest.main()
