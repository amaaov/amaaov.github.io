"""Independent finite census. Standard Python 3.9+. No imports from the JS module."""
import csv, io, json, math, sys
from pathlib import Path
from itertools import product
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
def plain(a,k=1):
    n=len(a)
    return len({(i+k*h)%n for i,h in enumerate(a)})==n
def any_scale(a):
    n=len(a)
    return all((j-i)%math.gcd(a[i]-a[j],n) for j in range(n) for i in range(j))
def digi(n):
    while n>9:n=sum(map(int,str(n)))
    return n
def main():
    rows=[]; signatures=[]; results={}
    for n in range(1,6):
        totals=Counter()
        for a in product(range(10),repeat=n):
            S=sum(a)
            if S==0:continue
            mask=sum(int(plain(a,k))<<(k-1) for k in range(1,n+1))
            universal=mask==2**n-1
            assert bool(mask & (1<<(n-1)))
            assert any_scale(a)==universal
            if n in [2,3,5]:assert universal==(len({h%n for h in a})==1)
            if n==4:assert universal==(len({h%2 for h in a})==1 and a[0]%4==a[2]%4 and a[1]%4==a[3]%4)
            valid=bool(mask&1)
            if valid:
                assert S%n==0
                assert digi(int(''.join(map(str,a))))==digi(n*(S//n))
                assert sum(h*(2*i+h) for i,h in enumerate(a))%n==0
            totals[mask]+=1
        rows.append(dict(ticks=n,nonempty=10**n-1,closed=sum(v for k,v in totals.items() if k&1),all_scales=totals[2**n-1],invalid=sum(v for k,v in totals.items() if not k&1)))
        results[str(n)]=dict(totals)
        for mask,count in sorted(totals.items()):
            signatures.append(dict(ticks=n,mask=mask,works_at_k=' '.join(str(i+1) for i in range(n) if (mask>>i)&1),words=count))
    for name,data in [('census',rows),('scale-classes',signatures)]:
        f=io.StringIO()
        w=csv.DictWriter(f,fieldnames=data[0].keys(),lineterminator='\n')
        w.writeheader()
        w.writerows(data)
        target=ROOT/'data'/(name+'.csv')
        if '--write' in sys.argv:
            target.write_text(f.getvalue())
        else:
            assert f.getvalue()==target.read_text(), name
    print(json.dumps(results) if '--json' in sys.argv else '\n'.join(map(str,rows)))
if __name__=='__main__':main()

