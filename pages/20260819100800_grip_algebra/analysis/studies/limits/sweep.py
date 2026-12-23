"""Exact integer scenarios. The trial clock is one millisecond."""
from itertools import product
import json
from math import isqrt


# J, P in sources.md. Other values are hypothetical apparatus settings.
BEATS = list(range(260, 621, 40))
BAGS = [(62, 85), (67, 125), (76, 185)]
MASS = 130
DIAMETER = 66
FORCE_MN = 6500
STOP_MS = 100
HEIGHT_MM = 800


def booked(trace, deadline, *, prior=True, planned=True, accepted=lambda _: True):
    """L111–L112 on one complete labelled trace, before any censoring."""
    if not prior or not planned:
        return False
    for j, state in enumerate(trace):
        if state in "HG":
            return 0 < j <= deadline and accepted(j)
        if state not in ".F":
            raise ValueError(state)
    return False


def upper_flight(mass, gravity):
    # Constant-force stop and equal-height apex bounds, rounded down to the grid.
    weight = mass * gravity
    ceiling = isqrt(8 * HEIGHT_MM * 1000 // gravity)
    braking = 2 * STOP_MS * (FORCE_MN - weight) // weight
    return min(ceiling, braking)


def admissible(beat, reset, mass, gravity, jitter):
    allowed = []
    for dwell in range(2 * beat + 1):
        for actual in (dwell - jitter, dwell + jitter):
            flight = 3 * beat - actual
            if actual < 230 or actual + reset > 2 * beat or flight < 400:
                break
            if gravity * flight**2 > 8 * HEIGHT_MM * 1000:
                break
            if mass * gravity * (2 * STOP_MS + flight) > 2 * STOP_MS * FORCE_MN:
                break
        else:
            allowed.append(dwell)
    return allowed


def cases():
    return product(BEATS, [160, 200, 240], [MASS, *[m for _, m in BAGS]], [2, 10, 15], [0, 10])


def results():
    counts = {}
    for beat, reset, mass, gravity, jitter in cases():
        key = f"{mass} g, {gravity} m/s², {jitter} ms"
        bucket = counts.setdefault(key, [0, 0])
        bucket[bool(admissible(beat, reset, mass, gravity, jitter))] += 1
    windows = {}
    for beat in sorted([*BEATS, 600]):
        ds = admissible(beat, 200, MASS, 10, 0)
        windows[beat] = [ds[0], ds[-1]] if ds else None
    return {
        "cases": sum(map(sum, counts.values())),
        "mass_gravity_jitter_to_counts_empty_nonempty": counts,
        "reference_beat_ms_to_dwell_ms_inclusive": {str(k): v for k, v in windows.items()},
        "diameter_mm_mass_g_min_span_mm_at_2mm_error": [
            [diameter, mass, diameter + 4] for diameter, mass in [*BAGS, (DIAMETER, MASS)]
        ],
        "first_return_after_floor_wait": [
            [w, booked("F" * w + "H", w), booked("F" * w + "H", w - 1)] for w in (1, 10, 100)
        ],
    }


if __name__ == "__main__":
    print(json.dumps(results(), indent=2, ensure_ascii=False))
