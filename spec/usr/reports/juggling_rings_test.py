import math
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "usr" / "reports"))
from juggling_rings import RingDetector


class RingDetectorTest(unittest.TestCase):
    def draw(self, width, height, shapes):
        pixels = bytearray(width * height * 3)
        for y in range(height):
            for x in range(width):
                for center_x, center_y, radius_x, radius_y, solid in shapes:
                    distance = math.hypot((x - center_x) / radius_x, (y - center_y) / radius_y)
                    if distance <= 1 and (solid or distance >= 0.79):
                        offset = (y * width + x) * 3
                        pixels[offset:offset + 3] = bytes([179, 223, 54])
        return pixels

    def test_detects_the_empty_center_and_rejects_a_solid_patch_of_the_same_colour(self):
        width, height = 168, 140
        detector = RingDetector(width, height, [0, 0, 1, 1], [])
        pixels = self.draw(width, height, [(45, 70, 15, 19, False), (112, 75, 16, 19, True)])
        rings = detector.detect(pixels)
        self.assertEqual(len(rings), 1)
        self.assertAlmostEqual(rings[0]["x"], 45 / width, delta=0.018)
        self.assertAlmostEqual(rings[0]["y"], 70 / height, delta=0.018)
        self.assertGreater(rings[0]["halfHeight"], rings[0]["halfWidth"] * width / height)

    def test_preserves_two_centers_when_the_rims_touch(self):
        width, height = 208, 176
        pixels = self.draw(width, height, [(58, 70, 16, 18, False), (89, 70, 16, 18, False)])
        rings = RingDetector(width, height, [0, 0, 1, 1], []).detect(pixels)
        self.assertEqual(len(rings), 2)
        self.assertAlmostEqual(abs(rings[1]["x"] - rings[0]["x"]), 31 / width, delta=0.025)


if __name__ == "__main__":
    unittest.main()
