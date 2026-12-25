"""Cubical chains over F2 vs permutation descent sets. Standard library only.
This checks finite cases. Homology alone cannot certify a homeomorphism.
"""
import csv, sys
from itertools import product, permutations
from collections import Counter
from math import comb
from functools import lru_cache

@lru_cache(None)
def descents(n):
    return Counter(tuple(i for i in range(1,n) if p[i-1]>p[i])
                   for p in permutations(range(n)))

def rank(columns):
    pivots={}
    for col in columns:
        while col:
            lead=col.bit_length()-1
            if lead not in pivots:
                pivots[lead]=col
                break
            col ^= pivots[lead]
    return len(pivots)

def column(face,index):
    mask=0
    for i,x in enumerate(face):
        if x==2:
            for endpoint in [0,1]:
                mask ^= 1 << index[face[:i]+(endpoint,)+face[i+1:]]
    return mask

def compute(n,s,count=None):
    d=n-2*s-2
    faces=[{} for _ in range(d+1)]
    for q in product([0,1,2],repeat=n): # 2 means variable
        if min(q.count(1),q.count(0))>s:
            f=faces[q.count(2)]
            f[q]=len(f)
    counts=list(map(len,faces))
    assert counts==[comb(n,k)*sum(comb(n-k,j) for j in range(s+1,n-k-s)) for k in range(d+1)]
    r=[0]+[rank(column(q,faces[k-1]) for q in faces[k]) for k in range(1,d+1)]+[0]
    reduced=[size-r[k]-r[k+1]-int(k==0) for k,size in enumerate(counts)]
    R=tuple(range(s+1,n-s))
    descent_number=descents(n)[R] if count is None else count(n,R)
    assert reduced==[0]*d+[descent_number],(n,s,reduced,descent_number)
    return [n,s,d,' '.join(map(str,counts)),' '.join(map(str,reduced)),descent_number]

if __name__=='__main__':
    out=csv.writer(sys.stdout,lineterminator='\n')
    out.writerow(['n','s','dimension','face_counts_low_to_high','reduced_betti_F2_low_to_high','permutations_exact_descents'])
    for n in range(2,10):
        for s in range((n-2)//2+1):
            out.writerow(compute(n,s))
