"""A tracking break cannot supply a hand label or join two episodes."""
import unittest
from forecast_input import shape, breaks


class ForecastInput(unittest.TestCase):
    def test_reflection_and_permutation(self):
        a = {k: (i, i*i, i+1) for i,k in enumerate("123LR")}
        b = {k: (20-x, y, z) for k,(x,y,z) in zip("321RL", a.values())}
        self.assertEqual(shape(a), shape(b))
        self.assertNotEqual(shape(a), shape({**b, "1": (0,0,0)}))

    def test_isolate_boundary_entries(self):
        zero = {k: (0,0,0) for k in "123LR"}
        row = {k: (x,0,0) for k,x in zip("123LR", [0.01,2,4,0,5])}
        far = {**row, "1": (1,0,0)}
        result = breaks([far, row, zero, zero, row, far, row], 0.14)
        self.assertEqual(result["zero_frames"], 2)
        self.assertEqual(result["runs"], 1)
        self.assertEqual(result["interior_entries"], 2)
        self.assertEqual(result["to_zero"], 2)
        self.assertEqual(result["from_zero"], 0)

    def test_tie_choice_does_not_change_interiors(self):
        zero = {k: (0,0,0) for k in "123LR"}
        row = {k: (x,0,0) for k,x in zip("123LR", [0.01,2,4,0,5])}
        from forecast_input import hands
        self.assertEqual(hands([row, zero, row], 0.14), (2, 0))
        self.assertEqual(hands([row, zero, row], 0.14, right_first=True), (1, 3))
