"""Small independent boundary and queue checks, without calling Lean. Python 3.10+."""
from itertools import product, combinations_with_replacement
from collections import Counter
import json

def queue(w):
    # All prior throws still due on or after beat zero form the only candidate multiset.
    p, longest=len(w), max(w)
    q=sorted(t+w[t%p] for t in range(-longest,0) if w[t%p]>0 and t+w[t%p]>=0)
    initial=q
    for h in w:
        if len(set(q))!=len(q) or q.count(0)!=int(h>0):
            return False
        q=sorted([u-1 for u in q if u]+([h-1] if h else []))
    return q==initial

def cuts(n):
    if n==0: yield ()
    for h in range(2,n+1):
        for tail in cuts(n-h): yield (h,)+tail

def routes(p):
    for heights in cuts(p):
        for held in product([True,False],repeat=len(heights)):
            for step in range(p):
                # Empty routes below mean continuous holds, erasing irrelevant subdivisions.
                yield tuple(sorted(((step+sum(heights[:j]))%p,h)
                              for j,h in enumerate(heights) if not held[j]))

def signals(p,actions):
    R={t for t,h in actions}
    C={(t+h-1)%p for t,h in actions}
    series=[[not any((tick-2*t)%(2*p)<2*h-d for t,h in actions)
            for tick in range(2*p)] for d in [1,2,3]]
    return R,C,series

def changes(xs):return sum(u!=v for u,v in zip(xs,xs[1:]+xs[:1]))

def audit():
    counts=Counter()
    for p in range(1,6):
        for w in product(range(7),repeat=p):
            ok=len({(i+h)%p for i,h in enumerate(w)})==p
            assert queue(w)==ok
            counts['vanilla_words_checked']+=1
            counts['valid_words']+=ok
    for p in range(2,11):
        ss=[signals(p,r) for r in sorted(set(routes(p)))]
        for (r,c,u),(s,d,v) in combinations_with_replacement(ss,2):
            # Two independent prop tracks can share a beat. Lanes play no role in changes.
            expected=len((r|s)&(c|d))
            x,y,z=[changes(list(zip(i,j))) for i,j in zip(u,v)]
            assert x==z and x-y==expected
            counts['track_pairs']+=1
            counts['positive_clash_pairs']+=bool(expected)
    return dict(counts)

if __name__=='__main__': print(json.dumps(audit(),indent=2))
