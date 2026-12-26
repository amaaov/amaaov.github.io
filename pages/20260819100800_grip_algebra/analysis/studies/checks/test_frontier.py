"""Check the cyclic examples on the lifted time line, including the seam."""
from itertools import product
import unittest

from signed_events import schedules


def flights(width, delay, waits):
    """Trace each label from its first release through a full hand cycle."""
    n = 2 + sum(waits)//len(waits)
    p = 2*n*len(waits)
    assert len(width) == len(delay) == len(waits)
    assert all(0 < v < w for w, v in zip(width, delay))
    time = [0]
    for i in range(2*p):
        time.append(time[-1]+width[i % len(width)])
    pending = set(range(p))
    histories = []
    while pending:
        start = i = min(pending)
        turns = []
        while i < p:
            pending.remove(i)
            j = i + waits[i % len(waits)]
            caught = time[j] + delay[j % len(delay)]
            turns.append((i % 2, caught-time[i], time[j+2]-caught))
            i = j+2
        assert i == start+p
        histories.append(turns)
    assert len(histories) == n
    return histories


class Frontier(unittest.TestCase):
    def test_pooled_bound_at_every_catch(self):
        for m in range(2, 21):
            for turns in flights([2, 2*m], [1, m], [2*m-1, 1]):
                self.assertEqual({f for _, f, _ in turns}, {2*m+1, m*(2*m+1)})

    def test_identical_distributions(self):
        for waits in ([6, 1, 1, 2, 3, 6, 2], [6, 1, 3, 1, 6, 3, 1]):
            histories = flights([2]*6+[4], [1]*7, waits)
            for turns in histories:
                for hand in (0, 1):
                    visits = [(f, h) for side, f, h in turns if side == hand]
                    self.assertEqual(sorted(f for f, _ in visits), [3, 3, 5, 7, 9, 13, 15])
                    self.assertEqual(sorted(h for _, h in visits), [3]*5+[5]*2)

    def test_two_erased_distances(self):
        for p in range(2, 7):
            for s in product(range(1, 7), repeat=p):
                if max(s) == 1 or len({(i+h) % p for i, h in enumerate(s)}) < p:
                    continue
                j = next((i+h-1) % p for i, h in enumerate(s) if h > 1)
                bits = tuple(int(i == j) for i in range(p))
                a, b = [r.flights for r in schedules(s) if r.held == bits]
                self.assertEqual(sorted(x-y for x, y in zip(a, b) if x != y), [-1, 1])

    def test_routing(self):
        for rows, radius2 in [(("01000000","11110000","00011110","11111011"), 1),
                              (("00000010","11110000","01111000","11011111"), 2)]:
            self.assertEqual([r.count('0') for r in rows], [7, 4, 4, 1])
            self.assertEqual([col.count('1') for col in zip(*rows)], [2,3,2,3,2,1,2,1])
            self.assertTrue(all('0' in col for col in zip(rows[0], rows[2])))
            for r in rows:
                self.assertEqual(sum(a != b for a,b in zip(r,r[1:]+r[0])), 2)
            def safe(length):
                return all(any((r+r)[i:i+length] == bit*length for r in rows)
                           for i in range(8) for bit in '01')
            self.assertTrue(safe(radius2+1))
            self.assertFalse(safe(radius2+2))

    def test_two_cheap_excursions(self):
        # Catch at even event indices, release at odd indices.
        events = "ADDBCAEEBC"
        t = [0,2,3,5,7,9,11,12,14,16]
        for x in set(events):
            i, j = [k for k,y in enumerate(events) if y == x]
            self.assertEqual((j-i) % 2, 1)
            self.assertEqual(min(t[j]-t[i], 18-t[j]+t[i]), 1 if x in "DE" else 9)
        self.assertEqual(min(b-a for i,(a,b) in enumerate(zip(t,t[1:]+[18]))
                             if events[i] != events[(i+1) % 10]), 2)
