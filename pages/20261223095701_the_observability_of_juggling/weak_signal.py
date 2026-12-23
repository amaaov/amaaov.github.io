"""Five-beat contact traces. Each sample represents an equal fraction of a beat."""
from math import isfinite


def roll(row, ticks):
    k = ticks % len(row)
    return row[-k:] + row[:-k]


def pool(word, pulse, unit):
    """Place a common pulse at each active slot. A common time shift is immaterial."""
    if word not in ('55500', '50505') or not 1 <= len(pulse) <= 2*unit:
        raise ValueError('Expected a study word and a pulse no longer than two beats')
    row = list(pulse) + [0]*(5*unit-len(pulse))
    copies = [roll(row, unit*i) for i,x in enumerate(word) if x=='5']
    return [sum(col) for col in zip(*copies)]


def validate(rows):
    if not rows or not rows[0] or len(rows[0]) % 5:
        raise ValueError('Use a whole number of samples per beat')
    size = len(rows[0])
    for row in rows:
        if len(row) != size or any(x is None or not isfinite(x) for x in row):
            raise ValueError('Use only complete, equally sampled records')
    return size//5


def align(records, cycle=True):
    """Undo imposed start offsets 0,1,2,3,4 in order, then average the aligned rows."""
    unit = validate(records)
    if cycle and len(records) % 5:
        raise ValueError('Use complete blocks of five phases')
    rows = [roll(row, -unit*(i%5)) for i,row in enumerate(records)] if cycle else records
    return [sum(col)/len(rows) for col in zip(*rows)]


def energy(x, y, lag):
    """Cross product of circular differences. For x=y this gives half their energy."""
    unit = validate([x,y])
    k = lag*unit
    return sum((a-b)*(c-d) for a,b,c,d in zip(x,roll(x,k),y,roll(y,k)))/(2*unit)


def split_score(x,y):
    return 3*energy(x,y,2) - 5*energy(x,y,1)


def score(x):
    return split_score(x,x)


def decision(q,threshold):
    if not isfinite(q) or not isfinite(threshold) or threshold<0:
        raise ValueError('Expected a finite score and nonnegative cutoff')
    if abs(q)<=threshold:
        return 'open'
    return '55500' if q>0 else '50505'


def remove_period_one(x):
    unit = validate([x])
    baseline = [sum(x[i::unit])/5 for i in range(unit)]
    return [v-baseline[i%unit] for i,v in enumerate(x)]


def normalize(row):
    norm = sum(v*v for v in row)**0.5
    if not norm:
        raise ValueError('No contrast between beats')
    return [v/norm for v in row]


def template(a,b):
    """Unit length difference of two calibrated, unit length score templates."""
    validate([a,b])
    left,right = [normalize(remove_period_one(row)) for row in (a,b)]
    return normalize([x-y for x,y in zip(left,right)])


def project(weights,trace):
    validate([weights,trace])
    return sum(a*b for a,b in zip(weights,remove_period_one(trace)))


def rotations(a,b):
    validate([a,b])
    patterns = [normalize(remove_period_one(row)) for row in (a,b)]
    return [[roll(row,k) for k in range(len(row))] for row in patterns]


def search_score(bank,trace):
    # Maximize each correlation separately before comparing. The entire
    # search, including both maxima, must be repeated on the blanks.
    validate([bank[0][0],bank[1][0],trace])
    x = remove_period_one(trace)
    left,right = [max(sum(w*v for w,v in zip(row,x)) for row in group) for group in bank]
    return left-right
