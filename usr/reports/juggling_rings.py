import argparse
import json
import math
import subprocess
import sys


def close_mask(mask, width, height):
    rows = [int.from_bytes(mask[start:start + width], "little") for start in range(0, len(mask), width)]
    dilated = [0]
    for row in range(height):
        expanded = rows[row] | (rows[row - 1] if row else 0) | (rows[row + 1] if row + 1 < height else 0)
        dilated.append(expanded | (expanded << 8) | (expanded >> 8))
    dilated.append(0)
    bounds = (1 << (width * 8)) - 1
    for row in range(height):
        reduced = dilated[row] & dilated[row + 1] & dilated[row + 2]
        reduced &= (reduced << 8) & (reduced >> 8) & bounds
        mask[row * width:(row + 1) * width] = reduced.to_bytes(width, "little")
    return mask


def remove_region(mask, first, width, height, previous_value):
    found = [first]
    mask[first] = 1 - previous_value
    for position in found:
        horizontal, vertical = position % width, position // width
        for neighbor in (
            position - 1 if horizontal > 0 else -1,
            position + 1 if horizontal + 1 < width else -1,
            position - width if vertical > 0 else -1,
            position + width if vertical + 1 < height else -1,
        ):
            if neighbor >= 0 and mask[neighbor] == previous_value:
                mask[neighbor] = 1 - previous_value
                found.append(neighbor)
    return found


class RingDetector:
    def __init__(self, width, height, region, colors):
        self.width = width
        self.height = height
        self.left, self.top, right, bottom = [
            round(amount * size) for amount, size in zip(region, (width, height, width, height))
        ]
        self.crop_width = right - self.left
        self.crop_height = bottom - self.top
        self.scale = max(width, height) / 448
        self.colors = [color for color in (colors if isinstance(colors, list) else [])
                       if isinstance(color, list) and len(color) == 3 and
                       all(isinstance(channel, (int, float)) and 0 <= channel <= 255 for channel in color)
                       and max(color) > 0][:8]
        self.lookup = self.color_lookup() if self.colors else None

    def color_lookup(self):
        samples = [[channel / max(color) for channel in color] for color in self.colors]
        lookup = bytearray(32768)
        for red in range(32):
            for green in range(32):
                for blue in range(32):
                    maximum = max(red, green, blue)
                    if maximum >= 10 and any(
                        sum(abs(channel / maximum - value) for channel, value in zip((red, green, blue), sample)) < 0.27
                        for sample in samples
                    ):
                        lookup[(red << 10) | (green << 5) | blue] = 1
        return lookup

    def mask(self, pixels):
        channels = zip(pixels[0::3], pixels[1::3], pixels[2::3])
        if self.lookup:
            mask = bytearray(self.lookup[((red >> 3) << 10) | ((green >> 3) << 5) | (blue >> 3)]
                             for red, green, blue in channels)
        else:
            mask = bytearray(green >= 125 and green - blue >= 52 and green - red >= -25
                             for red, green, blue in channels)
        return close_mask(mask, self.crop_width, self.crop_height)

    def rings_in(self, component, pixels):
        x = [position % self.crop_width for position in component]
        y = [position // self.crop_width for position in component]
        left, top = min(x) - 1, min(y) - 1
        width, height = max(x) - left + 2, max(y) - top + 2
        if width < 11 * self.scale or height < 16 * self.scale or len(component) > width * height * 0.62:
            return
        rim = bytearray(width * height)
        for horizontal, vertical in zip(x, y):
            rim[(vertical - top) * width + horizontal - left] = 1
        remove_region(rim, 0, width, height, 0)
        sample_count = min(16, len(component))
        swatches = [component[len(component) * index // sample_count] * 3 for index in range(sample_count)]
        color = [sum(pixels[position + channel] for position in swatches) / sample_count for channel in range(3)]
        for position in range(len(rim)):
            if rim[position]:
                continue
            hole = remove_region(rim, position, width, height, 0)
            if len(hole) < 60 * self.scale ** 2:
                continue
            ring = self.fit(hole, width, left, top, color)
            if ring:
                yield ring

    def fit(self, hole, width, left, top, color):
        x = [position % width for position in hole]
        y = [position // width for position in hole]
        horizontal = max(x) - min(x) + 1
        vertical = max(y) - min(y) + 1
        if not 9 * self.scale <= horizontal <= 85 * self.scale or not 15 * self.scale <= vertical <= 80 * self.scale:
            return None
        if len(hole) < horizontal * vertical * 0.54:
            return None
        center_x, center_y = sum(x) / len(hole), sum(y) / len(hole)
        xx = sum((value - center_x) ** 2 for value in x) / len(hole)
        yy = sum((value - center_y) ** 2 for value in y) / len(hole)
        xy = sum((a - center_x) * (b - center_y) for a, b in zip(x, y)) / len(hole)
        spread = math.hypot(xx - yy, 2 * xy)
        major = (2 * math.sqrt((xx + yy + spread) / 2) + 2 * self.scale) / self.height
        minor = (2 * math.sqrt(max(0, (xx + yy - spread) / 2)) + 2 * self.scale) / self.height
        return {
            "x": (self.left + left + center_x) / self.width,
            "y": (self.top + top + center_y) / self.height,
            "area": len(hole), "rgb": color,
            "halfWidth": (horizontal + 4 * self.scale) / (2 * self.width),
            "halfHeight": (vertical + 4 * self.scale) / (2 * self.height),
            "rim": [major, minor, math.atan2(2 * xy, xx - yy) / 2],
        }

    def detect(self, pixels):
        colors = self.mask(pixels)
        rings = []
        for position in range(len(colors)):
            if not colors[position]:
                continue
            component = remove_region(colors, position, self.crop_width, self.crop_height, 1)
            if 32 * self.scale ** 2 <= len(component) <= 4500 * self.scale ** 2:
                rings.extend(self.rings_in(component, pixels))
        return sorted(rings, key=lambda ring: ring["area"], reverse=True)[:16]


def main():
    parser = argparse.ArgumentParser(description="Extract ring centers from a video.")
    parser.add_argument("video")
    parser.add_argument("width", type=int)
    parser.add_argument("height", type=int)
    parser.add_argument("start", type=float)
    parser.add_argument("end", type=float)
    parser.add_argument("settings")
    args = parser.parse_args()
    settings = json.loads(args.settings)
    region = settings.get("region", [0, 0, 1, 1])
    if len(region) != 4 or not all(isinstance(value, (int, float)) and 0 <= value <= 1 for value in region):
        parser.error("Use a valid tracking area.")
    detector = RingDetector(args.width, args.height, region, settings.get("colors", []))
    width, height = detector.crop_width, detector.crop_height
    if min(width, height) < 8:
        parser.error("Use a larger tracking area.")
    filters = f"fps=30,scale={args.width}:{args.height},format=rgb24,crop={width}:{height}:{detector.left}:{detector.top}"
    command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", "-ss", str(args.start),
               "-i", args.video, "-an", "-t", str(args.end - args.start), "-vf", filters,
               "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    with subprocess.Popen(command, stdout=subprocess.PIPE) as decoder:
        while True:
            pixels = decoder.stdout.read(width * height * 3)
            if not pixels:
                break
            if len(pixels) != width * height * 3:
                raise ValueError("The decoder returned a partial frame.")
            print(json.dumps(detector.detect(pixels), separators=(",", ":")))
    return decoder.returncode


if __name__ == "__main__":
    sys.exit(main())
