"""Reconstruct the article counts without Gravilator or the JS scheduler."""
from itertools import product
from pathlib import Path
import json
import unittest


def words(labels):
    keys = sorted(set(labels))
    return {''.join(s[keys.index(k)] for k in labels)
            for s in product('+-', repeat=len(keys))}


def restrictions(language, start, width):
    return {(s+s)[start:start+width] for s in language}


class PoiWindows(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads((Path(__file__).parents[1]/'poi_windows.json').read_text())

    def test_spin(self):
        for word, period in [('53', 8), ('534', 18)]:
            row = self.data[word]
            heights = word*(period//len(word))
            # Follow next-release edges, assigning fresh labels to disjoint cycles.
            labels = [None]*period
            for i in range(period):
                j = i
                while labels[j] is None:
                    labels[j] = i
                    j = (j+int(heights[j])) % period
            self.assertEqual(len(set(labels)), 4)
            self.assertEqual(len(row['labels']), period)
            for i, j in product(range(period), repeat=2):
                self.assertEqual(labels[i] == labels[j], row['labels'][i] == row['labels'][j])
            by_label, by_height = words(labels), words(heights)
            language = by_label | by_height
            self.assertEqual(sorted(language), row['words'])
            self.assertEqual(len(by_label & by_height), row['shared'])
            expected = [20 if h == '4' else 16 for h in heights] if word == '534' else [18]*period
            self.assertEqual(row['five'], expected)
            self.assertEqual(row['five'], [len(restrictions(language, i, 5)) for i in range(period)])
            for start in range(period):
                need = next(k for k in range(1, period+1)
                            if len(restrictions(language, start, k)) == len(language))
                self.assertEqual(need, row['minimum'][start])
            self.assertEqual(min(sum(a != b for a,b in zip(u,v)) for u in language
                                 for v in language if u != v), row['distance'])
            for key, switches in row['switches'].items():
                signs = [key[word.index(h)] for h in heights]
                self.assertEqual(switches, sum(s != signs[(i+int(heights[i])) % period]
                                               for i,s in enumerate(signs)))

    def test_mirror(self):
        from math import pi, sqrt
        rows = self.data['mirror']
        self.assertEqual([(r['seed'], r['launch'], r['turns']) for r in rows],
                         [(1,45,0.5), (16,-45,-0.5)])
        for row in rows:
            self.assertAlmostEqual(row['rise'], 0.36*pi/(0.78*sqrt(2)), places=5)

    def test_packets(self):
        rows = self.data['pairs']
        self.assertEqual([(r['n'],r['sprung']) for r in rows],
                         [(4,False),(4,True),(6,True),(8,True),(10,True)])
        for row in rows:
            n = row['n']
            self.assertIn(n, (4,6,8,10))
            waits = [2*(n-2),0] if row['sprung'] else [2,2]
            self.assertEqual(sorted(waits*row['pairs']), row['waits'])
            self.assertEqual(sum(row['waits']), len(row['waits'])*(n-2))
            self.assertEqual(row['freeTicks']*2, row['period'])
            self.assertEqual(row['splitTotal'], sum(row['waits']) + row['pairs'])
