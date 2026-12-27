"""Cross-check grip return against assignments on the actual release slots."""
import csv
from itertools import permutations, product
from pathlib import Path
import unittest

from grip_modes import routes, profile
from grip_search import worst_reads


ONE, SEVEN = (1, 0, 2), (0, 2, 1)
RULE = {1: ONE, 7: SEVEN}
PAIR = [(1, 1, 1, 1, 7, 7), (1, 1, 1, 7, 1, 7)]


class GripModes(unittest.TestCase):
    def test_follow_next_release_not_preceding_cut(self):
        with (Path(__file__).resolve().parents[2] / 'siteswap_protocols.csv').open() as source:
            rows = list(csv.DictReader(source))
        for notation in ('3', '441', '531'):
            score = [r for r in rows if r['notation'] == notation]
            expected = [[int(r['event_beat']) for r in score if int(r['object_id']) == label]
                        for label in range(3)]
            self.assertEqual(sorted(routes(tuple(map(int, notation)), len(score))), sorted(expected))

    def test_refuse_collisions_short_period_and_noninvertible_maps(self):
        for word, period in [((1, 2), 6), ((3,), 2), ((3,), 3), (PAIR[0], 10)]:
            with self.assertRaises(ValueError):
                routes(word, period)
        for rule in [{1: ONE}, {1: ONE, 7: (0, 1)}, {1: ONE, 7: (1, 1, 2)}]:
            with self.assertRaises(ValueError):
                profile(PAIR[0], 18, rule)

    def test_same_height_counts_different_closure(self):
        for word, closed, edits, ways in zip(PAIR, (27, 0), (0, 3), (27, 5832)):
            result = profile(word, 18, RULE)
            self.assertEqual(result['closed'], closed)
            self.assertEqual(result['min_edits'], edits)
            self.assertEqual(result['optimal'], ways)
            for path in routes(word, 18):
                self.assertEqual(sorted(word[i % 6] for i in path), [1]*4 + [7]*2)
        self.assertEqual([profile(PAIR[1], 18*k, RULE)['closed'] for k in (1, 2, 3)], [0, 0, 27])

    def test_all_ternary_permutations_against_exhaustive_assignments(self):
        for word in PAIR:
            for a, b in product(permutations(range(3)), repeat=2):
                rule = {1: a, 7: b}
                # Each label follows a rotation of this six-letter word.
                errors = [sum(rule[h][g[i]] != g[(i+1) % 6] for i, h in enumerate(word))
                          for g in product(range(3), repeat=6)]
                result = profile(word, 18, rule)
                self.assertEqual(result['closed'], errors.count(0)**3)
                self.assertEqual(result['min_edits'], 3*min(errors))
                self.assertEqual(result['optimal'], errors.count(min(errors))**3)

    def test_fixed_and_adaptive_readings_for_one_edit(self):
        word = PAIR[1]
        best = [g for g in product(range(3), repeat=6)
                if sum(RULE[h][g[i]] != g[(i+1) % 6] for i, h in enumerate(word)) == 1]
        for i in range(6):
            self.assertEqual(len({g[:i]+g[i+1:] for g in best}), len(best)-3)

        result = profile(word, 18, RULE)
        self.assertEqual(result['fixed_reads'], 18)
        self.assertEqual(result['fixed_reads'], 3*worst_reads(best, passes=1))
        self.assertEqual(result['adaptive_reads'], 3*worst_reads(best))

    def test_forced_seed_needs_no_reading(self):
        result = profile((1, 1, 4), 6, {1: ONE, 4: SEVEN})
        self.assertEqual(result['closed'], 1)
        self.assertEqual(result['fixed_reads'], 0)
        self.assertEqual(result['adaptive_reads'], 0)
