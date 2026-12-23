"""Finite checks for the two-lag result and its failure modes."""
from itertools import product
from unittest import TestCase

from weak_signal import (align, decision, energy, pool, roll, score, split_score,
                         template, project, rotations, search_score)


class WeakSignal(TestCase):
    def test_pulse_shape_and_offset(self):
        for pulse in product(range(3), repeat=6):
            if not any(pulse):
                continue
            r = sum(x*x for x in pulse)/3
            s = sum(x*y for x,y in zip(pulse,pulse[3:]))/3
            for word,expected in [('55500',r+3*s),('50505',-7*r+12*s)]:
                trace = pool(word,pulse,3)
                for k in range(15):
                    shifted = [x+17 for x in roll(trace,k)]
                    self.assertAlmostEqual(score(shifted),expected)
                    self.assertGreaterEqual(abs(score(shifted))+1e-10,r)

    def test_unequal_gains_and_delays_can_reverse_a_decision(self):
        self.assertGreater(score(pool('55500',[1],1)),0)
        self.assertLess(score(pool('50505',[1],1)),0)
        self.assertLess(score([1,0,1,0,0]),0)  # 55500, middle channel missing
        self.assertGreater(score([1,1,0,0,1]),0)  # 50505, middle release reported a beat early

    def test_balanced_rotation_cancels_fixed_background(self):
        signal = pool('55500',[1]*6,4)
        interference = [i*i-4*i for i in range(20)]
        records = [[x+y for x,y in zip(roll(signal,4*k),interference)] for k in range(5)]
        clean = align(records)
        for lag in (1,2):
            self.assertAlmostEqual(energy(clean,clean,lag),energy(signal,signal,lag))
        self.assertAlmostEqual(split_score(clean,signal),score(signal))
        self.assertEqual(score(align([interference]*5)),0)
        self.assertNotEqual(score(align([interference]*5,cycle=False)),0)

    def test_incomplete_or_invalid_observations(self):
        for records in ([[1]*10]*4, [[1]*10]*4+[[1]*9], [[1]*9]*5,
                        [[1]*9+[None]]*5, [[float('nan')]*10]*5):
            with self.assertRaises(ValueError):
                align(records)
        self.assertEqual(decision(2,2),'open')
        self.assertEqual(decision(-2,2),'open')

    def test_phase_and_polarity(self):
        a,b = [pool(word,[0.25]*6,4) for word in ('55500','50505')]
        weights,bank = template(a,b), rotations(a,b)
        self.assertGreater(project(weights,a),0)
        self.assertLess(project(weights,b),0)
        self.assertGreater(project(weights,roll(b,4)),0)
        for k in range(20):
            self.assertGreater(search_score(bank,roll(a,k)),0)
            self.assertLess(search_score(bank,roll(b,k)),0)
        self.assertLess(project(weights,[-x for x in a]),0)
        self.assertEqual(score(a),score([-x for x in a]))

    def test_repeated_contamination_follows_its_clock(self):
        a,b = [pool(word,[0.25]*6,4) for word in ('55500','50505')]
        fixed = [x+y for x,y in zip(a,b)]
        self.assertLess(score(fixed),0)
        self.assertAlmostEqual(score(align([roll(fixed,4*i) for i in range(5)])),score(fixed))
        for fraction in (0.25, 0.5, 1, 2):
            self.assertAlmostEqual(score([fraction*x for x in a]),score(a)*fraction**2)
