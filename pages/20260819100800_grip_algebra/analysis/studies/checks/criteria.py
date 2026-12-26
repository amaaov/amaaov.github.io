"""Exact event sweeps on a bounded record and a circular five-beat score."""
from fractions import Fraction


def exact(value):
    if type(value) not in (int, Fraction):
        raise ValueError("use integers or fractions")
    return Fraction(value)


def durations(labels, record, accepted, stop):
    """Complete, half-open intervals. Overlapping modes still count one label."""
    stop = exact(stop)
    labels = tuple(labels)
    if stop <= 0 or len(set(labels)) != len(labels):
        raise ValueError("expected distinct labels and a positive horizon")
    events = {Fraction(0): [], stop: []}
    for label, mode, start, end in record:
        start, end = exact(start), exact(end)
        if label not in labels or not 0 <= start < end <= stop:
            raise ValueError("invalid label or interval")
        if mode in accepted:
            events.setdefault(start, []).append((label, 1))
            events.setdefault(end, []).append((label, -1))
    count = dict.fromkeys(labels, 0)
    times = sorted(events)
    result = {}
    for start, end in zip(times, times[1:]):
        for label, delta in events[start]:
            count[label] += delta
        state = tuple(int(value > 0) for value in count.values())
        result[state] = result.get(state, 0) + (end - start)
    return result


def rhythm_cost(dwell, shift, order=(0, 2, 4)):
    """Mixed disagreement in beats and labelled disagreement in ball-beats."""
    d, shift = exact(dwell), exact(shift)
    if not 0 <= d <= 2 or sorted(order) != [0, 2, 4]:
        raise ValueError("expected 0 ≤ dwell ≤ 2 and a permutation of 0, 2, 4")
    ends = [0, 1, 2] + [(release + shift) % 5 for release in order]
    rows = []
    for label, end in enumerate(ends):
        if end < d:
            rows.append((label, 'hold', end - d + 5, 5))
        if end and d:
            rows.append((label, 'hold', max(0, end - d), end))
    sign = channels = Fraction(0)
    for state, length in durations(range(6), rows, {'hold'}, 5).items():
        a, b = state[:3], state[3:]
        sign += length * ((0 < sum(a) < 3) != (0 < sum(b) < 3))
        channels += length * sum(i != j for i, j in zip(a, b))
    return sign, channels
