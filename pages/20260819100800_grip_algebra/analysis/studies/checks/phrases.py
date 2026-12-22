"""An exact two-state example. Run with Python 3.10+ without extra packages.
The state 0 uses slots 0,1,3. State 1 uses slots 0,1,2. A block depends on BOTH
its own mask and the next mask. No claim is made about physical playability.
"""
from fractions import Fraction as Q
from itertools import product
from random import Random
import json

block = {(0,0):'55050',(0,1):'55040',(1,0):'55600',(1,1):'55500'}

def transition(i,j,p):
    return p if i!=j else 1-p

def check(w):
    return sum(map(int,w))==3*len(w) and len({(i+int(h))%len(w) for i,h in enumerate(w)})==len(w)

def bridge(n,p,rng):
    # Start and finish at the spaced mask. Compute all return probabilities backwards.
    reach=[[Q(1),Q(0)]]
    for _ in range(n):
        reach.append([sum(transition(i,j,p)*reach[-1][j] for j in (0,1)) for i in (0,1)])
    if not reach[n][0]: raise ValueError('zero probability of returning at this length')
    seq=[0]
    for t in range(n,0,-1):
        i=seq[-1]
        q=transition(i,1,p)*reach[t-1][1]/reach[t][i]
        seq.append(int(rng.randrange(q.denominator)<q.numerator))
    word=''.join(block[a,b] for a,b in zip(seq,seq[1:]))
    assert seq[0]==seq[-1] and check(word)
    return dict(masks=seq,word=word,close_chance=str(reach[n][0]))

def risk(p):
    # Unconditioned two observations, started at equilibrium. The risk is fictitious.
    survive=[Q(1), Q(4,5)]
    s=sum(Q(1,2)*survive[i]*transition(i,j,p)*survive[j] for i,j in product((0,1), repeat=2))
    assert 1-s==Q(9,50)+p/50
    return str(1-s)

def audit():
    samples={}
    for p in (Q(1,4),Q(3,4)):
        samples[str(p)]=dict(two_observation_failure=risk(p),conditional_eight=bridge(8,p,Random(27)))
    assert not check('5505055500') and check('5504055600')
    assert [v['two_observation_failure'] for v in samples.values()]==['37/200','39/200']
    return samples
if __name__=='__main__':print(json.dumps(audit(),indent=2))
