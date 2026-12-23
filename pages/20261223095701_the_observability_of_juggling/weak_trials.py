"""Reproducible simulation of the contact signal after the receiver."""
from collections import Counter
import json
from math import sqrt
from random import Random

from weak_signal import align, decision, pool, roll, score, split_score, template, project, rotations, search_score

UNIT = 4
TRIALS = 2000
SEED = 5550050505
N = 5*UNIT


def plus(a,b):
    return [x+y for x,y in zip(a,b)]


def noise(rng,scale):
    return [rng.gauss(0,scale) for _ in range(N)]


def mean_trace(signal,background,cycle):
    # A balanced block has the same deterministic mean however many times it repeats.
    rows = [plus(roll(signal,UNIT*k if cycle else 0),background) for k in range(5)]
    return align(rows,cycle)


def simulate():
    rng = Random(SEED)
    a,b = [pool(word,[0.25]*6,UNIT) for word in ('55500','50505')]
    blank = [0]*N
    conditions = {'blank':blank, '55500':a, '50505':b}
    for name,signal in [('blank',blank),('55500',a)]:
        for cycle in (False,True):
            label = name + ('_rotated' if cycle else '_fixed')
            conditions[label] = mean_trace(signal,b,cycle)
    conditions['50505_late'] = roll(b,UNIT)
    weights = template(a,b)
    bank = rotations(a,b)
    # Under a white Gaussian blank, multiplying both inputs by 1/sqrt(m)
    # scales every cross score by 1/m. Calibrate once using disjoint noise.
    def statistics(x,y):
        mean = [(a+b)/2 for a,b in zip(x,y)]
        return split_score(x,y), project(weights,mean), search_score(bank,mean)

    null = [statistics(noise(rng,1),noise(rng,1)) for _ in range(999)]
    cutoffs = [sorted(map(abs,column))[989] for column in zip(*null)]
    methods = ['lags','template','search']
    results = []
    for m in (5,20,80,320,1280):
        counts = {name:[Counter() for _ in methods] for name in conditions}
        limits = [cutoffs[0]/m,cutoffs[1]/sqrt(m),cutoffs[2]/sqrt(m)]
        for _ in range(TRIALS):
            # Directly sample independent means of m records. Reuse this pair
            # across scenarios for paired comparisons, never for calibration.
            u,v = noise(rng,1/sqrt(m)),noise(rng,1/sqrt(m))
            for name,mean in conditions.items():
                scores = statistics(plus(mean,u),plus(mean,v))
                for total,q,limit in zip(counts[name],scores,limits):
                    total[decision(q,limit)] += 1
        for i,method in enumerate(methods):
            results.append(dict(cycles=2*m,method=method,threshold=round(limits[i],9),
                                decisions={name:[pair[i][k] for k in ('55500','open','50505')]
                                           for name,pair in counts.items()}))
    return dict(seed=SEED,trialsPerCondition=TRIALS,samplesPerBeat=UNIT,
                dwell=1.5,pulseHeight=0.25,noiseSD=1,calibrationBlanks=999,rank=990,
                methods=methods,noiseFree={k:[round(x,9) for x in statistics(v,v)] for k,v in conditions.items()},
                order=['55500','open','50505'],results=results)


if __name__ == '__main__':
    print(json.dumps(simulate(),indent=2))
