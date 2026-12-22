"""Finite audit for the literature notes. Python >= 3.10, standard library only."""
from collections import Counter, defaultdict
from itertools import combinations
from math import comb
from fractions import Fraction as Q
import json

X, Y = 'AABBBABBABABBBBB','AABBABBBBABABBBB'
E, C = 'ABABABBABABB','ABABABABBABB'
def blocks(w,k):
    return [(w+w)[i:i+k] for i in range(len(w))]
def hist(w,k): return tuple(sorted(Counter(blocks(w,k)).items()))
def ac(w):
    # Independent route from the indicator product in Lean. Count directed differences.
    a=[i for i,c in enumerate(w) if c=='A']
    d=Counter((i-j)%len(w) for i in a for j in a)
    return tuple(d[i] for i in range(len(w)))
def load(w,k=5): return [s.count('A') for s in blocks(w,k)]
def necklaces(n,k):
    words={''.join('A' if i in a else 'B' for i in range(n)) for a in combinations(range(n),k)}
    assert len(words)==comb(n,k)
    return sorted({min(blocks(w,n)) for w in words})
def details(w):
    L=load(w)
    return dict(word=w,active=[i for i,l in enumerate(w) if l=='A'],fourgrams=dict(hist(w,4)),
                ac=ac(w),load=L,peak=max(L),moments=[sum(i**k for i in L) for k in range(1,5)])
def audit():
    # A and B have fixed roles. Quotient only by rotation.
    assert all(hist(X,i)==hist(Y,i) for i in range(1,5))
    assert ac(X)==ac(Y) and hist(X,5)!=hist(Y,5)
    assert details(X)['moments']==[25,45,85,165]
    assert details(Y)['moments']==[25,45,91,201]
    assert max(load(X))==2 and max(load(Y))==3 and load(Y).count(3)==1
    assert ac(E)[4]==1 and ac(C)[4]==2
    assert all(hist(E,i)==hist(C,i) for i in range(1,5)) and hist(E,5)!=hist(C,5)
    assert all(Counter(E[i:i+j] for i in range(13-j))==Counter(C[i:i+j] for i in range(13-j)) for j in range(1,5))
    groups=defaultdict(list)
    for w in necklaces(12,5): groups[hist(w,4)].append(w)
    assert len(groups)==40 and sorted(groups[hist(E,4)])==sorted([E,C])
    # Smallest cycle length for EXACTLY five active positions, matching BOTH statistics
    # and differing in maximum count over a five-step window.
    census=[]
    for n in range(5,17):
        bins=defaultdict(list)
        for w in necklaces(n,5): bins[hist(w,4),ac(w)].append(w)
        examples=[(a,b) for g in bins.values() for a,b in combinations(g,2)
                    if max(load(a))!=max(load(b))]
        if n<16: assert not examples
        else: assert (X,Y) in examples or (Y,X) in examples
        census.append(dict(length=n,words=comb(n,5),rotation_classes=sum(map(len,bins.values())),
                           matched_classes=len(bins),different_peak_pairs=len(examples)))
    assert all(hist(a,k)==hist(b,k) for k in range(1,5)
               for a,b in [('AAABBAABABBB','AAABABBAABBB')])
    assert ac('AAABBAABABBB')==ac('AAABABBAABBB')
    assert [max(load(w)) for w in ['AAABBAABABBB','AAABABBAABBB']]==[3,4]
    # Check the nine-label cyclic witness from validation/symmetry.md in the pinned project.
    seed='125643815942675948'
    word=''.join(str(1+(int(t)-1+i)%7) if t<'8' else t for i in range(7) for t in seed)
    for k in [4,5]:
        assert {frozenset(b) for b in blocks(word,k)}=={frozenset(x) for x in combinations('123456789',k)}
    # Forward and inverse coordinates for the sphere, on a small rational example only.
    x=[Q(0),Q(1,3),Q(1),Q(3,5)]
    u=[p-sum(x)/len(x) for p in x]
    assert [ (p-min(u))/(max(u)-min(u)) for p in u ]==x
    return dict(pair=[details(X),details(Y)],five_hits=census,
                twelve_step_fourgram_classes=len(groups),EC_peers=groups[hist(E,4)],
                nine_label_witness_word_length=len(word),active_is='A')
if __name__=='__main__': print(json.dumps(audit(),indent=2))
