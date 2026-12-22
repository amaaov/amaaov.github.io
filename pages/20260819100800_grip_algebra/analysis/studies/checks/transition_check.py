"""When can the hands' score give way to the objects' score?

Run with Python 3.10+ and no dependencies. Optional --csv prints all 3600 cut pairs.
'python3 transition_check.py --csv > cuts.csv' exports the comparison.

H and O are the two 2-second scores in clocks.py. Read the state
immediately after all events at a tick. The release terminating a dwell is
excluded from that dwell, the catch starting one is included. Each in-flight
ball must keep its next catch tick and its receiver. Each held ball keeps its
release deadline. Later throws may be reprogrammed freely. Fixed dwell is four
ticks, one hand holds at most one ball, tick = 1/30 s. No multiplex, handoff,
midflight correction, constraints on reach or collisions, or measured data.
A stricter optional test also compares vertical velocities for balls in flight,
assuming uniform gravity, equal launch and catch heights, and no air resistance.
"""
from collections import Counter
import csv
from itertools import permutations, product
from fractions import Fraction
import sys

PERIOD, DWELL, HZ = 60, 4, 30
H = {'L':[(0,'A'),(10,'A'),(20,'A'),(30,'C'),(40,'B'),(50,'B')],
     'R':[(0,'C'),(15,'B'),(30,'A'),(45,'A')]}
O = {'L':[(0,'A'),(6,'C'),(12,'A'),(26,'B'),(36,'A'),(46,'B')],
     'R':[(6,'B'),(24,'A'),(36,'C'),(48,'A')]}
PROPS='ABC'

def read_state(score, t, dwell=DWELL):
    events = [(r,h,p) for h,row in score.items() for r,p in row]
    state=[]
    for p in PROPS:
        # Age since preceding release, remaining time to next release.
        age=min((t-r)%PERIOD for r,h,q in events if p==q)
        wait,hand=min((((r-t)%PERIOD or PERIOD),h) for r,h,q in events if p==q)
        flight=age+wait-dwell
        assert flight>0
        if wait<=dwell:
            # hand, next event, ticks to event, total flight length if still airborne
            state.append((hand,'release',wait,None))
        else:
            state.append((hand,'catch',wait-dwell,flight))
    held=[h for h,ev,dt,f in state if ev=='release']
    assert len(held)==len(set(held))
    return tuple(state)

def grip(state):
    return tuple(h if ev=='release' else '-' for h,ev,dt,f in state)

def pending(state):
    return tuple(row[:3] for row in state)

def next_flight(score, t, p):
    wait,h=min((((r-t)%PERIOD or PERIOD),hand) for hand,row in score.items() for r,q in row if q==p)
    return h,wait-DWELL

def check():
    Hs=[read_state(H,t) for t in range(PERIOD)]
    Os=[read_state(O,t) for t in range(PERIOD)]
    for s in (H,O):
        assert Counter((h,p) for h,row in s.items() for _,p in row)=={
            ('L','A'):3,('L','B'):2,('L','C'):1,('R','A'):2,('R','B'):1,('R','C'):1}
    counts=Counter()
    cuts=[]
    data=[]
    for i,j in product(range(PERIOD),repeat=2):
        a,b=Hs[i],Os[j]
        ga,gb=grip(a),grip(b)
        pa,pb=pending(a),pending(b)
        # Permute the incoming object's role only at this cut, then maintain that assignment.
        names=[''.join(PROPS[k] for k in perm) for perm in permutations(range(3))
               if tuple(pb[k] for k in perm)==pa]
        flags={'same_occupancy':ga.count('-')==gb.count('-'),
               'same_grips':ga==gb,
               'same_allowed_events_with_relabelling':bool(names),
               'same_labelled_events':pa==pb,
               'also_same_airborne_vertical_speeds':a==b}
        counts.update(flags)
        if names:cuts.append((i,j,names))
        data.append([i,j,*map(int,flags.values()),'|'.join(names)])
    assert list(counts.values())==[1376,1024,12,2,0]
    assert cuts==[(i,i+6,['CBA']) for i in range(20,30)]+[(48,24,['ABC']),(49,25,['ABC'])]
    assert pending(Hs[49])==pending(Os[25])==(('L','catch',7),('L','release',1),('R','catch',7))
    assert next_flight(H,50,'B')==('R',21)
    assert next_flight(O,26,'B')==('L',16)
    assert grip(Hs[55])==grip(Os[55])==('-','-','-')
    assert pending(Hs[55])!=pending(Os[55])
    # At equal catch heights in the ideal model, downward arrival speed is g times F / 2.
    g=Fraction(981,100)
    speed_difference=g*abs(Hs[49][0][3]-Os[25][0][3])/(2*HZ)
    assert speed_difference==Fraction(981,2000)
    if '--csv' in sys.argv:
        writer=csv.writer(sys.stdout)
        writer.writerow(['H_tick','O_tick',*counts.keys(),'O_roles_for_H_ABC'])
        writer.writerows(data)
    else:
        print('Pairs of phases',len(data))
        for key,value in counts.items():print(key,value)
        print('Admissible (H tick, O tick, O roles for H labels A B C)',*cuts,sep=chr(10))
        for i,j in ((55,55),(49,25)):
            print('H',i,pending(Hs[i]),'O',j,pending(Os[j]))
        print('At 49 to 25, A has a downward arrival speed difference of',float(speed_difference),'m/s.')
        print('The timing window is [48,50) on H aligned to [24,26) on O.')
        print('This is one phase alignment with a two-tick interval of eligible cuts.')
        print('The first outgoing throw that must change is B at H tick 50, O tick 26.')
        print('No estimate of human success probability is implied.')

if __name__=='__main__':
    check()
