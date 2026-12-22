"""Independent experiments on release clocks. Python 3.10+ standard library.
Run without -O. Data files go in a new or existing output/ folder in the working directory.
All cyclic times are exact integer ticks except a marked illustrative logistic sequence.
"""
from collections import Counter
from fractions import Fraction as Q
from itertools import product, combinations
from pathlib import Path
from math import lcm
import csv

# Time tick, hand and prop. An event (0, "LA") means that L releases A at 0.
H=[(0,"LA"),(0,"RC"),(10,"LA"),(15,"RB"),(20,"LA"),(30,"LC"),(30,"RA"),(40,"LB"),(45,"RA"),(50,"LB")]
O=[(0,"LA"),(6,"RB"),(6,"LC"),(12,"LA"),(24,"RA"),(26,"LB"),(36,"LA"),(36,"RC"),(46,"LB"),(48,"RA")]
# In M, L and R carry packets. A packet starts every 2 ticks on L and every 6 ticks on R.
M=[(t, ('L' if t%2==0 else 'R')+x) for t in range(24)
   for x,p,q in zip("ABCDE",[3,4,8,12,24],[1,0,2,2,6]) if t%p==q]
out=Path('output')
def log(s):
    print(s)
    summary.append(str(s))
def write(name,rows):
    with open(out/name,'w',encoding='utf-8',newline='') as f:csv.writer(f).writerows(rows)
def ticks(z,k):
    return sorted({t for t,pair in z if k in pair})
def gaps(w,n=60):
    return [b-a for a,b in zip(w,w[1:]+[w[0]+n])]
def previous(z,t,k,n):
    return min((t-a)%n or n for a in ticks(z,k))
def following(z,t,k,n):
    return min((a-t)%n or n for a in ticks(z,k))
def inventory(z,n,d):
    assert 0<d<n
    assert len({(t,x) for t,(h,x) in z})==len(z)
    # Intervals [release-d, release). An integer unit cell is read at its left edge.
    return [[h+p for t,(h,p) in z if (i-(t-d))%n<d] for i in range(n)]
def inspect(z,n,d,cap=1,guard=0):
    rows=inventory(z,n,d)
    assert all(len({p for h,p in w})==len(w) for w in rows)
    # A hand must be vacant for guard ticks after a packet before the next catch.
    ok=all(previous(z,t,h,n)>=d+guard and previous(z,t,p,n)>d for t,(h,p) in z)
    ok=ok and all(max(Counter(h for h,p in w).values(),default=0)<=cap for w in rows)
    cnt=Counter(map(len,rows))
    assert sum(i*x for i,x in cnt.items())==len(z)*d
    return ok,tuple(cnt[i] for i in range(3)),rows
def schedule_data():
    rows=[['score','ticks_loop','ticks_second','throw_tick','from_hand','prop','to_hand','flight_ticks','next_dwell_ticks','next_catch_tick_mod','next_release_tick_mod','departures_in_packet']]
    occ=[['score','tick','tained_hand_prop','held_count','hands_empty']]
    for name,z,n,d,hz,cap in [('H',H,60,4,30,1),('O',O,60,4,30,1),('M',M,24,1,10,2)]:
        valid,counts,states=inspect(z,n,d,cap)
        assert valid
        channels='LRABC'+('DE' if name=='M' else '')
        rates=[Q(len(ticks(z,k))*60*hz,n) for k in channels]
        log(f'{name}   {channels} rates {list(map(int,rates))}   ticks with 0,1,2 held {counts}')
        for i,s in enumerate(states):occ.append([name,i,' '.join(s),len(s),int(not s)])
        for t,(h,p) in z:
            gap=following(z,t,p,n)
            receiver=next(a for u,(a,b) in z if u==(t+gap)%n and b==p)
            rows.append([name,n,hz,t,h,p,receiver,gap-d,d,(t+gap-d)%n,(t+gap)%n,sum(v==t and hh==h for v,(hh,_) in z)])
        for k in channels:log(f'  {k}  ticks {ticks(z,k)}  gaps {gaps(ticks(z,k),n)}')
        if name=='M':
            assert len(set(rates))==7 and len(z)==20
            assert all(len(set(gaps(ticks(z,k),n)))==1 for k in channels)
            assert ticks(z,'L')==list(range(0,24,2)) and ticks(z,'R')==list(range(1,24,6))
            assert Counter(Counter((t,h) for t,(h,_) in z).values())=={1:12,2:4}
        else:assert rates==[180,120,150,90,60]
    write('events.csv',rows)
    write('holding.csv',occ)
    assert Counter(w for t,w in H)==Counter(w for t,w in O)=={'LA':3,'RA':2,'LB':2,'RB':1,'LC':1,'RC':1}
    for z,signature in [(H,(28,24,8)),(O,(32,16,12))]:
        assert inspect(z,60,4)[1]==signature
    assert inspect(H,60,7)[0] and not inspect(O,60,7)[0]
    assert inspect(H,60,2)[1]==inspect(O,60,2)[1]==(44,12,4)
    def sq(z,d):return sum(Q((following(z,t,k,60)-d)**2,30**2) for t,(h,k) in z)
    assert all(sq(H,d)-sq(O,d)==Q(1,5) for d in range(1,7))
    log(f'Flight seconds squared H {sq(H,4)}  O {sq(O,4)}  difference {sq(H,4)-sq(O,4)}')
    log('Vertical launch energy difference for 0.12 kg each and g=9.81, J '+str(0.12*9.81**2/8*.2))
    write('dwell-sweep.csv',[['score','dwell_ticks','valid_unit_capacity','raw_number_of_slots_0','raw_slots_1','raw_slots_2','raw_slots_3']]+
          [[name,d,int(inspect(z,60,d)[0]),*[sum(len(w)==k for w in inventory(z,60,d)) for k in range(4)]]
          for name,z in [('H',H),('O',O)] for d in range(1,10)])

def strict_check():
    # 10 * 15 * 12 * 20 * 30 possible phases on the 60-tick grid.
    # A common rotation sets the left phase to 0 without loss.
    def union(a):return tuple(sorted(t for p,s in a for t in range(s,60,p)))
    handsets={union([(10,0),(15,b)]) for b in range(15)}
    tested=0
    for a,b,c in product(range(12),range(20),range(30)):
        assert union([(12,a),(20,b),(30,c)]) not in handsets
        tested+=len(handsets)
    log(f'Grid test after removing common rotation, {tested} cases and 0 exact matches at unit capacity')
    # The general obstruction in the note does not rely on this grid.
    assert tested==108000

def cadence():
    # All times in milliseconds. One throw every gap. Alternating hands and A B C routing.
    # At t_i the preceding three intervals are x,y,z in chronological order.
    def event(x,y,z,F=520):
        D=x+y+z-F
        V=F-x
        return D,V,100<=D<=360 and V>=60 and 380<=F<=620
    def admissible(a,b):
        return max(380,3*b-360,b+60),min(620,3*a-100)
    assert admissible(210,290)==(510,530)
    assert admissible(200,300)==(540,500)
    tests=0
    for x,y,z in product(range(210,291),repeat=3):
        assert event(x,y,z)[2]
        tests+=1
    log(f'Checked all {tests} integer-ms triples from 210 to 290. All fit at F=520.')
    examples=[('alternate',[200,300]*3),('cluster',[200]*3+[300]*3)]
    def logistic(A):
        x=.231717
        result=[]
        for _ in range(600):
            x=4*x*(1-x)
            result.append(250+A*(2*x-1))
        return result
    rows=[['stream','index','oldest_gap_ms','middle_gap_ms','newest_gap_ms','dwell_ms','vacancy_ms','fits']]
    for name,seq in examples+[('logistic40',logistic(40)),('logistic50',logistic(50))]:
        # Periodic examples include their seams. For the numerical trajectory take only internal triples.
        arr=seq+seq[:2] if name in ['alternate','cluster'] else seq
        dd=[];nfailed=0
        for i,(x,y,z) in enumerate(zip(arr,arr[1:],arr[2:])):
            d,v,ok=event(x,y,z)
            dd.append(d);nfailed+=int(not ok)
            rows.append([name,i,x,y,z,d,v,int(ok)])
            # With the three future intervals known at launch, choose F within an allowed range.
            choice=x+y+z-min(360,max(100,x+y+z-520))
            assert event(x,y,z,choice)[2]
        if name=='alternate':assert dd==[180,280]*3
        if name=='cluster':assert nfailed==2
        if name=='logistic40':assert nfailed==0
        log(f'{name}   {len(dd)} triples   {nfailed} violations   D range {min(dd):.3f} to {max(dd):.3f} ms')
    write('tempo.csv',rows)
    assert Q(4)/(1-Q(1,2))==8<10
    # Compare column holding overlap when shifted over one second.
    for offset in (0,250,500):
        overlap=sum(i<400 and (i-offset)%1000<400 for i in range(1000))
        assert overlap==max(0,400-offset)+max(0,400+offset-1000)
    log('All assertions passed. No spatial or biomechanical feasibility test.')
if __name__=='__main__':
    if not __debug__:raise SystemExit('Run without -O so assertions are active.')
    out.mkdir(exist_ok=True)
    summary=[]
    schedule_data()
    strict_check()
    cadence()
    (out/'checks.txt').write_text('\n'.join(summary)+'\n',encoding='utf-8')

