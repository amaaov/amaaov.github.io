"""Count distinct-height words and elementary reassignments on marked beats."""
from collections import Counter
from itertools import combinations
from math import gcd, prod


def move_count(row):
    n = len(row)
    directed = sum(i!=j and row[(j+hj-hi)%n] == (i+hi-j)%n
                   for j,hj in enumerate(row) for i,hi in enumerate(row))
    assert directed%3==0
    return directed//3


def ambiguity(row):
    n = len(row)
    step = n//3
    twice = 0 if n%3 else sum(
        (row[i+step]-row[i])%n == (row[i+2*step]-row[i+step])%n == step
        for i in range(step))
    return move_count(row)-twice,twice


def product_rows(seed,r):
    m = len(seed)
    n = m*r
    a = next(a for a in slopes(r) if (a*a+a+1)%r==0)
    inverse = pow(m,-1,r)
    row = []
    for i in range(n):
        low = seed[i%m]
        row.append(low+m*((a*i-low)*inverse%r))
    assert len(set(row)) == len({(i+h)%n for i,h in enumerate(row)}) == n
    moves = move_count(row)
    assert n+3*moves == (m+3*move_count(seed))*r*r
    ceiling = max(n*(gcd(n,b*b+b+1)-1)//3 for b in slopes(n))
    assert moves>ceiling
    if n<=100:
        assert brute(row)[0]==moves
    return dict(period=n,multiplier=a,moves=moves,affine_max=ceiling)


def normalized(n):
    # Fix the only zero at beat zero. Rotate the available landing mask back by i.
    full = (1 << n) - 1

    degrees, erasures = Counter(), Counter()
    row = [0]*n
    best = None

    def visit(i, unused, free):
        nonlocal best
        if not unused:
            missing, twice = ambiguity(row)
            degree = missing + twice
            total, _, doubled = brute(row)
            assert (degree,twice)==(total,doubled)
            erasures[missing]+=1
            degrees[degree] += 1
            if best is None or degree>best[0]:
                best = (degree, row.copy())
            if 3*degree==n*(n-1) and n>1:
                assert all(row[k]==row[1]*k%n for k in range(n))
            return 1
        choices = unused & ((free >> i) | (free << (n-i)))
        count = 0
        while choices:
            bit = choices & -choices
            choices ^= bit
            row[i] = bit.bit_length()-1
            target = 1 << ((i+row[i])%n)
            count += visit(i+1, unused ^ bit, free ^ target)
        return count
    count = visit(1, full-1, full-1)
    return dict(count=count, degrees=dict(sorted(degrees.items())),
                ambiguous_triples=dict(sorted(erasures.items())), best=best)


def factors(n):
    p = 2
    while n > 1:
        if n % p == 0:
            power = 1
            while n % p == 0:
                n //= p
                power *= p
            yield p, power
        p += 1


def slopes(n):
    return [a for a in range(n) if gcd(n, a*(a+1)) == 1]


def brute(h):
    """Both cycles on every support. Only these three landing residues can change."""
    n = len(h)
    land = [(i+x) % n for i,x in enumerate(h)]
    assert len(set(land)) == len(set(h)) == n
    total = mixed = doubled = 0
    for i,j,k in combinations(range(n), 3):
        before = total
        targets = {land[i], land[j], land[k]}
        for u,v in ((j,k),(k,j)):
            if {(i+h[u]) % n, (u+h[v]) % n, (v+h[i]) % n} == targets:
                total += 1
                mixed += i == 0
        doubled += total-before==2
    return total, mixed, doubled


def audit():
    # OEIS A003111 starts at n=1. Even sizes are searched as controls.
    complete = [normalized(n) for n in range(1,14)]
    assert [row["count"] for row in complete] == [1,0,1,0,3,0,19,0,225,0,3441,0,79259]
    counts = Counter()
    samples = {}
    for n in range(2,1001):
        choices = slopes(n)
        factors_n = list(factors(n))
        assert len(choices) == prod((power//p)*(p-2) for p,power in factors_n)
        assert len(choices) == sum(gcd(n,a)==gcd(n,a+1)==1 for a in range(n))
        radical = prod(p for p,_ in factors_n)
        assert choices == [a+i for i in range(0,n,radical) for a in slopes(radical)]
        attainable = prod(3 if p==3 else power if p%3==1 else 1 for p,power in factors_n)
        inventory = Counter()
        for a in choices:
            kernel = gcd(a*a+a+1,n)
            inventory[kernel] += 1
            counts["slopes"] += 1
            if n<=45 or n in (49,63,81,91):
                moves, mixed, doubled = brute([a*i % n for i in range(n)])
                assert doubled==(0 if n%3 else n//3)
                assert (3*moves,mixed)==(n*(kernel-1),kernel-1)
                counts["exhaustive_rows"] += 1
                counts["cycles"] += n*(n-1)*(n-2)//3
                counts["moves"] += moves
                counts["mixed"] += mixed
        if choices:
            assert max(inventory)==attainable
        if n<=15 or n in (21,25,27,35,49,63,81,91,125,343,729,997):
            samples[n] = dict(sorted(inventory.items()))
    products = [product_rows(complete[m-1]["best"][1],r)
                for m in (9,11) for r in (7,13,49,343)]
    return dict(normalized=complete, checked=dict(counts), slopes_by_kernel=samples,
                products=products)


if __name__ == "__main__":
    import json
    if not __debug__:
        raise SystemExit("Run with assertions enabled")
    print(json.dumps(audit(), indent=2))
