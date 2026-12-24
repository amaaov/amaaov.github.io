"""Model witnesses for the transition register. Exact rationals except where noted."""
from fractions import Fraction as Q
from math import prod
from continuations import cuts, tracks
from transition_check import H, O, read_state, grip, pending, next_flight


def run(offsets, word):
    for k in map(int, word):
        assert 0 in offsets and k not in offsets
        offsets = {i-1 for i in offsets-{0}} | {k-1}
    return offsets


def check():
    # T01–T04. Equality of named events, with and without arrival speeds.
    by_dwell = [cuts(d) for d in range(1, 7)]
    assert all(c['fixed'][-2:] == [2,0] and c['renamed'] == 12 for c in by_dwell)
    assert [c['fixed'][3] for c in by_dwell] == [2715,1980,1449,1024,705,548]
    a, b = read_state(H,55), read_state(O,55)
    assert grip(a) == grip(b) and pending(a) != pending(b)

    # T05. Constant velocity across one unit against unit viscous drag.
    assert [duration*Q(1,duration)**2 for duration in (1,2)] == [1,Q(1,2)]

    # T06. Each map vanishes after two applications.
    def left(x, y): return 2*y, 0
    def right(x, y): return 0, 2*x
    for v in [(1,0), (0,1)]:
        assert left(*left(*v)) == right(*right(*v)) == (0,0)
    assert left(*right(1,0)) == (4,0)

    # T07 has no participant data. T08 includes travel and service.
    assert min(tracks(1))[0] > 0 and min(tracks(Q(1001,1000)))[0] < 0

    # T09. At launch the future receiver changes without changing the held set.
    assert pending(read_state(H,49)) == pending(read_state(O,25))
    assert next_flight(H,50,'B') != next_flight(O,26,'B')
    assert grip(read_state(H,50)) == grip(read_state(O,26))

    # T10. Loss of 71 can still leave a route to 4.
    state = {0,1,3,5}
    assert run(state, '71') == state
    assert run(state, '23') == run(state, '41') == {0,1,2,3}

    # T11. At a contact, exchange one fifth of the difference.
    def transfer(order):
        x = dict(A=1, B=0, P=0)
        for hand in order:
            change = (x[hand]-x['P']) * Q(1,5)
            x[hand] -= change
            x['P'] += change
        assert sum(x.values()) == 1
        return x['B']
    assert [transfer(h) for h in ('AB','BA')] == [Q(1,25),0]

    # T12. Any concatenation of these return blocks is legal.
    ground = {0,1,2}
    for block in ['33','42']:
        assert run(ground,block) == ground

    # Conditional hazards and two interpretations of multiplex [23].
    for n in range(1,101):
        assert prod(1-Q(1,(i+2)**2) for i in range(n)) == Q(n+2,2*(n+1))
    assert (2+Q(2,5), 2*Q(2,5)) == (Q(12,5), Q(4,5))
    for phase in [450,500]:
        gaps = [phase-400, 1000-phase-400]
        assert sum(gaps) == 200 and (max(gaps) >= 120) == (phase == 450)


if __name__ == '__main__':
    check()
