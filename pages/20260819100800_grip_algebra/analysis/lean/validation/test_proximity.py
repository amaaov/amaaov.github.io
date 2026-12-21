import unittest

from proximity import entries, frames


class ProximityTest(unittest.TestCase):
    def test_grouping_uses_named_hands_and_excludes_initial_contacts(self):
        for hands in ["LR", "RL"]:
            columns = [axis + label for label in "123" + hands for axis in "XYZ"]
            rows = [",".join(columns)]
            for a, b, c in [(0, 5, 6), (0, 1, 9), (0, 0, 10), (10, 0, 10)]:
                x = {"1": a, "2": b, "3": c, "L": 0, "R": 10}
                rows.append(",".join(str(x[col[1]] if col[0] == "X" else 0) for col in columns))
            self.assertEqual(entries(frames("\n".join(rows).encode()), 1), (("2L", "3R"), ("1R",)))

    def test_nearest_hand_can_change_without_an_empty_frame(self):
        def frame(position):
            return {k: (v, 0, 0) for k, v in zip("123LR", [position, 6, 6, 0, 2])}
        self.assertEqual(entries(map(frame, [1, 1.5, 1.5, 1]), 2), (("1R",), ("1L",)))
