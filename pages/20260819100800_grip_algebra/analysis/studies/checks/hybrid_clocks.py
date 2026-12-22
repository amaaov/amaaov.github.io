"""Half-open windows. Integer sweeps for rational clocks and enclosures for radicals."""
from fractions import Fraction as Q
from heapq import merge
from math import gcd, isqrt, lcm

SCALE = 10**15


def sweep(streams, end):
    times = [0]*8
    mask = last = 0
    for tick, bit in merge(*streams):
        if tick >= end:
            break
        times[mask] += tick-last
        mask ^= bit
        last = tick
    times[mask] += end-last
    assert min(times)>=0 and sum(times)==end
    return times


def rational(p,q,k,phase=0):
    # A and B have p and q cycles. C runs at their sum, with phase in sixths.
    scale = lcm(6,k)*lcm(p,q,p+q)
    def events(f,bit,shift):
        step = scale//f
        for i in range(-1,f+1):
            t = i*step - shift*step//6
            # Reconstruct the state at zero by clipping the initial interval.
            if t+step//k > 0:
                yield max(t,0),bit
                yield t+step//k,bit
    return sweep([events(p,1,0),events(q,2,0),events(p+q,4,phase)],scale)


def prediction(p,q,k):
    def correction(n):
        r = Q(n%k,k)
        return r*(1-r)/n
    return Q(1,2*k*k)+(correction(p)+correction(q))/(2*(p+q))


def radical(horizon, phases, third):
    # Each edge is floor(SCALE * (j-phase)/f) with an exact integer square root.
    # Inverse frequencies 1, sqrt(2)/2, sqrt(2)-1, sqrt(3)/3, sqrt(8)/8.
    end = horizon*SCALE
    def edges(bit,root,minus,den,phase):
        for j in range(0, 4*horizon+2):
            for edge in (0,2):
                t = (6*j+edge-phase)*SCALE
                if t<0 or (t==0 and edge==2):
                    if edge==0 and 2-phase>0:
                        yield 0,bit
                    continue
                stamp = (isqrt(root*t*t)-minus*t)//(6*den)
                if stamp >= end:
                    return
                yield stamp,bit
    return sweep([edges(1,1,0,1,0), edges(2,2,0,2,0), edges(4,*third,phases)],end)


def extrema(m,n):
    # Double the resolution so the two centering phases are grid points.
    size = 2*n
    counts = [0]*size
    for i in range(2*m):
        for j in range(2*m):
            counts[(i+j)%size] += 1
            counts[(i+j+1)%size] += 1
    areas = [sum(counts[(k-phase)%size] for k in range(2*m))
             for phase in range(size)]
    d = Q(m,n)
    low = max(3*d-1,0)**2*Q(1,4)
    high = 3*d*d/4 if 3*d<=2 else 1-3*d+3*d*d
    assert min(areas)==areas[n-m]==low*(2*size**2)
    assert max(areas)==areas[-m]==high*(2*size**2)
    return low,high


def audit():
    envelope = [[str(x) for x in extrema(i,60)] for i in range(61)]
    rational_table = []
    for phase in (0,2,5):
        times = rational(5,7,3,phase)
        rational_table.append(str(Q(times[7],sum(times))))
    assert rational_table==["37/630","0","53/630"]
    assert rational(1,2,3,3)[7]==0
    count = 0
    for p in range(1,65):
        for q in range(1,65):
            if gcd(p,q)>1:
                continue
            for k in (3,4,5,7,11,13):
                times = rational(p,q,k)
                assert Q(times[7],sum(times)) == prediction(p,q,k)
                assert rational(p,q,k,2)[7] == 0
                count += 1
    examples = []
    for p,q in ((1,1),(2,3),(5,7),(12,17),(29,41),(70,99),(169,239),(408,577),(985,1393)):
        overlap = prediction(p,q,3)
        times = rational(p,q,3)
        assert Q(times[7],sum(times)) == overlap
        examples.append([p,q,str(overlap),str(overlap-Q(1,18))])
    data = {}
    for family,third in [('sum',(2,1,1)), ('independent',(3,0,3)), ('locked',(8,0,8))]:
        for phase in (0,2,5):
            key = family+'_'+str(phase)
            data[key] = {}
            for horizon in (10,100,1000,10000):
                times = radical(horizon,phase,third)
                if family=='sum' and phase==2:
                    assert times[7]==0
                data[key][horizon]=times
    return dict(rational_cases=count, approximants=examples, phase_table=rational_table,
                extrema_per_sixtieth=envelope, scale=SCALE, durations=data)


if __name__ == "__main__":
    import json
    if not __debug__:
        raise SystemExit("Run with assertions enabled")
    print(json.dumps(audit(), indent=2))
