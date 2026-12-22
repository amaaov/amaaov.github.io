"""Recompute the finite observations using Python 3.10+ and its standard library.

No Lean outputs are read here. Each generator yields a Boolean per case, and the
rendered result records the actual number consumed. Rational and integer checks
are exact. Explicit 'float' entries use the tolerances in close(). Finite
prefixes illustrate a limit. The universal and limiting arguments are in Lean.
"""
from fractions import Fraction as F
from itertools import combinations as comb, product as prod
from math import gcd, isqrt, sqrt, exp, log, isclose
from collections import Counter
import json
from pathlib import Path

OUT = Path(__file__).resolve().parent
rows = {}
def test(i, cases, example, kind="exact"):
    key = f'H{i:03}' if isinstance(i,int) else i
    if key in rows:
        raise ValueError(f'duplicate {key}')
    count=0
    for count, result in enumerate(cases,1):
        if result is not True:
            raise AssertionError(f'{key} failed at case {count}: {result!r}')
    if not count:
        raise ValueError('empty test '+key)
    rows[key]=dict(cases=count,example=example,kind=kind)

def close(x,y):
    return isclose(x,y,abs_tol=1e-10,rel_tol=2e-10)

def hitting(n):
    # Thomas elimination on (I - Q)t = 1 with Dirichlet endpoints.
    top=[F(0)]*n
    rhs=top[:]
    for i in range(1,n):
        pivot=n+i*top[i-1]
        top[i]=F(i-n,pivot)
        rhs[i]=F(n+i*rhs[i-1],pivot)
    y=[F(0)]*(n+1)
    for i in reversed(range(1,n)):
        y[i]=rhs[i]-top[i]*y[i+1]
    return y

def shoot(n,first):
    a=[F(0),F(first)]
    for i in range(1,n):
        a.append((n*(a[i]-1)-i*a[i-1])/(n-i))
    return a

def independent(n,p):
    return sum((p**x.bit_count()*(1-p)**(n-x.bit_count())
                for x in range(1,2**n-1)),F(0))

def cube_ok(n,l):
    f=lambda i:(i+1)**l
    a=sum(f((x^(1<<j)).bit_count()) for x in range(2**n) for j in range(n))
    return a==n*sum(f(x.bit_count()) for x in range(2**n))

def packet(n,q,r,c):
    return all(0<q-i+j<n for i in range(r+1) for j in range(c+1))

def inventory(init,seq):
    x=init
    for add,lose in seq:
        x+=add-lose
    return x+sum(b for a,b in seq)==init+sum(a for a,b in seq)

def landing(word):
    return [(i+h)%len(word) for i,h in enumerate(word)]

def valid(word):
    return len(word)>0 and len(set(landing(word)))==len(word)

def transfer(states):
    # Compute routes from actual positions, including last-to-first. No block lookup.
    occ={'C':(0,1,2),'E':(0,1,3)}
    score=[]
    for a,b in zip(states,states[1:]+states[:1]):
        line=[0]*5
        for old,new in zip(occ[a],occ[b]):
            line[old]=5+new-old
        score.extend(line)
    return score

def loops():
    for m in range(1,13):
        for state in prod("CE",repeat=m):
            sc=transfer(state)
            yield valid(sc) and sum(sc)==15*m and sum(u>0 for u in sc)==3*m

def route_ok(n):
    # Enumerate admissible flight heights directly, no slot formula in search.
    for a,b in prod(range(n),repeat=2):
        yield [h for h in range(1,2*n) if a+h==n+b]==[n+b-a]

def multiplex(xs):
    requested=Counter((y,j) for x,y,j in xs)
    arrivals=Counter()
    for x,y,j in xs:
        # Simulate the countdown to the next frame.
        time=x
        for _ in range(4-x+y):
            time+=1
        arrivals[time-4,j]+=1
    return requested==arrivals

def hands():
    P=[F(i,8) for i in range(9)]
    test(1,(hitting(n)[1]+1==2**(n-1) for n in range(2,65)),
         'n=5 gives 15 further flips after entry and 16 for a complete excursion. Checked n=2…64.')
    test(2,(cube_ok(n,l) for n in range(10) for l in range(5)),
         'At n=3, f(q)=q² has total 24 before flipping and 72 across all directed flips.')
    test(3,(shoot(n,hitting(n)[1])==hitting(n)==hitting(n)[::-1] for n in range(2,46)),
         'At n=5 both solvers give [0,15,35/2,35/2,15,0]. Checked n=2…45.')
    test(4,(independent(n+1,p)-independent(n,p)==p**n*(1-p)+(1-p)**n*p
            for n,p in prod(range(1,9),P)),
         'At p=1/2, adding a fourth prop increases mixed share from 3/4 to 7/8.')
    test(5,(F(3,4)-independent(3,p)==3*(p-F(1,2))**2 for p in P),
         'At p=1/4 the share is 9/16, down 3/16 from its maximum.')
    test(6,(packet(n,q,r,c)==(r<q and q+c<n) for n in range(1,15) for q in range(n+1)
            for r in range(q+1) for c in range(n-q+1)),
         'With four props, two held, one release and one capture in either order stay mixed.')
    test(7,(inventory(10,seq) for seq in prod(list(prod(range(3),repeat=2)),repeat=4)),
         'Stock 10, enter 2 and lose 3 across stages, terminal stock 9.')
    test(8,(all(not ((x^y).bit_count()<=k and (y^z).bit_count()<=k) for y in range(32))
            for x,z,k in prod(range(32),range(32),range(3)) if (x^z).bit_count()>2*k),
         '00000 and 11111 have no shared observation after up to two bit errors each.')
    intervals=[(i,j) for i in range(8) for j in range(i,8)]
    test(9,(all(x<y for x in range(a,b+1) for y in range(c,d+1))==(b<c)
            for (a,b),(c,d) in prod(intervals,repeat=2)),
         'Intervals [1,3] and [3,5] permit a tie, while [1,2] and [3,5] force order.')
    test(10,(weight-j<=max(force)*sum(dur)
             for force,dur,j in prod(list(prod(range(4),repeat=3)),list(prod(range(1,4),repeat=3)),[0,2])
             for weight in [sum(a*b for a,b in zip(force,dur))+j]),
         'Total impulse 12 N·s, other support 2 N·s and 2 s active require peak ≥5 N.')
    test(11,(ok for n in range(1,21) for ok in route_ok(n)),
         'N=5, slot 2 to slot 3 in the next frame requires height 6.')
    test(12,(multiplex(xs) for xs in prod(list(prod(range(4),range(4),range(2))),repeat=3)),
         'Two routes to next slot 2 on lane 1 require a multiplex capacity of two there.')
    test(13,(sum(7+b-a for a,b in zip(seq,seq[1:]+seq[:1]))==7*len(seq)
             for seq in prod(range(7),repeat=5)), 'Slots 0→4→2→0 at N=7 give heights 11,5,5 for a total of 21.')
    test(14,(((8+y-a)**2+(8+x-b)**2)-((8+x-a)**2+(8+y-b)**2)==2*(b-a)*(y-x)
             for (a,b),(x,y) in prod(comb(range(9),2),repeat=2)),
         'At N=8, sources 1,4 and targets 2,6 incur 24 extra squared ticks when crossed.')
    test(15,(min(8+y-a,8+x-b)<=8+v-u<=max(8+y-a,8+x-b)
             for (a,b),(x,y) in prod(comb(range(8),2),repeat=2) for u,v in [(a,x),(b,y)]),
         'For the preceding routing, crossed heights 13,6 enclose the ordered heights 9,10.')
    test(16,(sum(g)==sum(t) for g,t in prod(list(prod(range(4),repeat=3)),repeat=2)
             if sum(b-a for a,b in zip(g,t))==0), 'Passes 2,0,1 out and 0,1,2 back balance over three frames.')
    test(17,(((q+c-r<=K<q+c)==(K<q+c<=K+r)) for K in range(8) for q in range(K+1)
             for r in range(q+1) for c in range(8)), 'K=2 and q=c=r=2 fit only when releases free space in time.')
    test(18,((n+u-s)+(n+t-u)==2*n+t-s for n in range(1,10) for s,u,t in prod(range(n),repeat=3)),
         'From 1 via 4 to 0, two five-tick frames require 8+1 ticks versus 4 direct.')
    test(19,(any(a+f+b<=T for f in range(1,T+1))==(a+b<T) for a,b,T in prod(range(16),repeat=3)),
         'A 10-tick window with holds 4 and 5 allows one flight tick. Holds 4 and 6 leave none.')
    test(20,loops(),'The cyclic word 55600 55040 has mean three. All 8,190 closed choices through 12 phrases passed the landing test.')

E='ABABABBABABB'
C='ABABABABBABB'
def eu(n,k):
    # Accumulate phase instead of computing a floor for each note.
    phase=n-1
    seq=[]
    for j in range(n):
        phase+=k
        if phase>=n:
            seq.append(j)
            phase-=n
    return seq

def hist(w,k):
    return Counter((w+w)[i:i+k] for i in range(len(w)))

def bursts(w):
    return [i for i in range(12) if w[i:i+7].count('A')>=4]

def overlap(shift):
    return len({(i+shift)%16 for i in eu(16,5)} & set(eu(16,7)))

def evolve(p,q,x,n):
    a,b=1-x,x
    for _ in range(n):
        a,b=a*(1-p)+b*q,a*p+b*(1-q)
    return b

def hazards(seq):
    # Enumerate first failures by moving probability out of the surviving pool.
    s=F(1);m=[]
    for h in seq:
        m.append(s*h)
        s-=m[-1]
    return s,m

def pulse_tests():
    P=[F(j,8) for j in range(9)]
    def even():
        for n in range(1,36):
            for k in range(1,n+1):
                e=eu(n,k)
                if e!=[j*n//k for j in range(k)]:
                    raise ValueError('Euclidean rotation mismatch')
                for i in range(k):
                    for r in range(k+1):
                        turns,j=divmod(i+r,k)
                        yield (turns*n+e[j]-e[i])-(r*n//k) in (0,1)
    test(21,even(),'For E(5,12), two consecutive gaps always span 4 or 5 slots.')
    test(22,(len(gs)*min(gs)<=sum(gs) for gs in prod(range(1,7),repeat=5)),
         'Five cyclic gaps in 12 slots cannot all have length 3.')
    test(23,((q*m%p==0)==(m%p==0) for p,q in prod(range(1,34),repeat=2)
             if gcd(p,q)==1 for m in range(65)), 'The 5-grid meets the 7-grid at every fifth A step when both start together.')
    merged=''.join(v for _,v in sorted([(14*i,'A') for i in range(5)]+[(9+10*j,'B') for j in range(7)]))
    test(24,[merged==E,eu(12,5)==[i for i,v in enumerate(E) if v=='A'],
             {(i+5)%12 for i in eu(12,7)}=={i for i,v in enumerate(E) if v=='B'}],
         'The two clocks spell ABABABBABABB. Equalizing the event intervals leaves this order unchanged.')
    test(25,((hist(E,k)==hist(C,k))==(k<=4) for k in range(6)),
         'ABABA occurs once in cyclic E and twice in cyclic C. All four-letter counts agree.')
    test(26,(bursts(a+b)==([0] if a==C else []) for a,b in prod([C,E],repeat=2)),
         'Only C starts a window of seven ticks with four A strikes, independent of the next phrase.')
    v=[overlap(j) for j in range(16)]
    test(27,[x>=1 for x in v]+[v[14]==1],'Overlap counts for positive lookup shifts 0…15 are '+','.join(map(str,v))+'.')
    def phase():
        for D in range(1,26):
            for a,b in prod(range(D+1),repeat=2):
                yield (any(a<=r and b<=D-r for r in range(D+1))==(a+b<=D))
    test(28,phase(),'A 120 ms window exactly fits 90 and 30 ms of directed recovery.')
    test(29,(max(min(F(r,2)-a,D-F(r,2)-b) for r in range(2*D+1))==F(D-a-b,2)
             for D in range(1,20) for a in range(D+1) for b in range(D-a+1)),
         'For D=1000/7 ms and needs 90 and 30 ms the best directed waits are 710/7 and 290/7 ms.')
    def gaps(w,d):
        a=[i for i,v in enumerate(w) if v=='1']
        return [y-x-d for x,y in zip(a,a[1:]+[a[0]+5])]
    test(30,(sum(gaps('11010',d))==sum(gaps('11100',d)) and
             max(gaps('11100',d))-max(gaps('11010',d))==1 for d in P),
         'At d=1/2 beat and b=250 ms, both give 70% free time. Longest free intervals are 375 and 625 ms.')
    params=[(p,q) for p,q in prod(P,repeat=2) if p+q]
    test(31,((evolve(p,q,x,1)==x)==(x==p/(p+q)) for p,q in params for x in P+[p/(p+q)]),
         'At p=1/4, q=3/4 the fixed C fraction is 1/4.')
    test(32,(evolve(p,q,F(3,4),n)-evolve(p,q,F(1,4),n)==(1-p-q)**n/2
             for p,q in params for n in range(14)),
         'For p=q=3/4, an initial difference of 1/2 becomes −1/4 then 1/8.')
    test(33,((1-p/(p+q))*p==p/(p+q)*q==p*q/(p+q) for p,q in params),
         'At p=1/4, q=3/4 each direction carries 3/16 of stationary boundaries.')
    test(34,((k*p)/(k*p+k*q)==p/(p+q) and k*p*k*q/(k*p+k*q)==k*p*q/(p+q)
             for p,q in params for k in [F(1,3),2,3] if k*max(p,q)<=1),
         'Scaling both rates from 1/4 to 3/4 preserves one-half occupancy and triples flux.')
    test(35,(s+sum(d)==1 for seq in prod(P[::2],repeat=5) for s,d in [hazards(seq)]),
         'Two successive conditional hazards 1/2,1/3 give first-loss masses 1/2,1/6 and survival 1/3.')
    test(36,(hazards([(a+b)/2]*2)[0]-hazards([a,b])[0]==(a-b)**2/4 for a,b in prod(P,repeat=2)),
         'Balancing risks 1/4 and 3/4 raises two-step survival from 3/16 to 1/4.')
    test(37,(sum(hazards([p]*n)[1])==1-(1-p)**n for p in P for n in range(18)),
         'For p=1/4, four boundaries give a 175/256 chance of at least one entry from E.')
    test(38,(sum((1-q)**i for i in range(n))+(1-q)**n/q==1/q for q in P[1:] for n in range(24)),
         'Recovery with q=1/4 has mean four phrases. Tested partial sums plus exact tails.')
    test(39,(hazards([p]*n)[0]==(1-p)**n and (1-p)**n<F(1,10**6)
             for p in P[1:] for n in [128,256]), 'For p=1/8 or higher, survival by 128 opportunities is below one in a million.')
    test(40,(hazards(F(1,(j+2)**2) for j in range(n))[0]==F(n+2,2*n+2) for n in range(101)),
         'After 100 exposures survival is 51/101. Its excess above one half is exactly 1/202.')

def height(y,v,g,t):
    return y+t*(v-g*t/2)

def kinetic(m,L,g,t):
    # Recover initial velocity from the two fixed endpoints.
    u=L/t
    v=g*t*F(1,2)
    return m*F(1,2)*(u*u+v*v)

def vertical(m,g,b,d,h):
    return kinetic(m,F(0),g,(h-d)*b)

def motion():
    vals=[F(i,3) for i in range(-5,7)]
    pos=[v for v in vals if v>0]
    test(41,((height(3,v,g,t)==3)==(v==g*t/2) for v,g,t in prod(vals,vals,pos)),
         'A 600 ms return at 9.81 m/s² needs a vertical launch speed of 2.943 m/s.')
    test(42,(max(height(0,g*T/2,g,T*i/20) for i in range(21))==g*T*T/8
             for g,T in prod(pos+[F(0)],pos)), 'A 600 ms flight has 0.44145 m rise on Earth.')
    test(43,(height(1,u,g,t)-height(-2,v,g,t)==3+(u-v)*t
             for u,v,g,t in prod(vals,vals,pos,pos)), 'For initial separation 3 m and relative speed −1 m/s, separation reaches zero in 3 s at any shared g.')
    test(44,(height(-1,u,0,t)!=-1 for u,t in prod(vals,pos) if u),
         'For u=2 m/s and g=0 the centre is 6 m away after 3 s.')
    test(45,((height(0,v,g,t)==u*t)==(v==u+g*t/2)
             for u,v,g,t in prod(vals,vals,pos,pos)), 'Raising the receiver at 1 m/s makes the 600 ms launch require 3.943 m/s.')
    test(46,((kinetic(1,L,g,t)==kinetic(1,L,g,u))==(g*t*u==2*L)
             for L,g,t,u in prod(pos,repeat=4) if t!=u),
         'At L=0.3924 m, m=120 g, g=9.81, times 0.20 s and 0.40 s both cost 0.2887083 J.')
    test(47,(kinetic(m,L,g,t)-m*g*L/2==m*(L/t-g*t/2)**2/2
             for m,L,g,t in prod(pos,repeat=4)), 'For m=1, g=2 and L=1 the minimum energy is 1 J, attained at 1 s.')
    test(48,((h<=g*(a/f)**2/8<=H)==(8*h*f*f<=g*a*a<=8*H*f*f)
             for h,H in comb(pos,2) for g,a,f in prod(pos,pos[:3],pos)),
         'With g=8 and a=1/2, a 1/16 to 1 m rise band permits 0.5…2 cycles/s.')
    test(49,(g*L**2<=8*H*V**2 for g,V,t in prod(pos,repeat=3)
             for L in [V*t/2,V*t] for H in [g*t*t/8,g*t*t/4]),
         'At g=8, H=1 and V=2 the range cannot exceed 2 m.')
    test(50,(((m*u+m*g*t)/t-(m*u+m*g*s)/s)==m*u*(s-t)/(t*s)
             for m,u,g in prod(pos,repeat=3) for t,s in comb(pos,2)),
         'Stopping 120 g from 2 m/s over 20 and 80 ms changes mean force by 9 N.')
    test(51,(vertical(m,g,b,d,6)+vertical(m,g,b,d,4)-2*vertical(m,g,b,d,5)==m*g*g*b*b/4
             for m,g,b,d in prod(pos,repeat=4)), 'At 120 g, 9.81 m/s² and 250 ms, the pair costs an extra 0.1804426875 J.')
    test(52,(vertical(1,g,b,x,6)+vertical(1,g,b,y,4)-vertical(1,g,b,x,5)-vertical(1,g,b,y,5)
             ==g*g*b*b*(1-x+y)/4 for g,b,x,y in prod(pos,repeat=4)),
         'At dwells 3/2 and 1/2 beats, the two matched 5s tie the 6 and 4.')
    test(53,(sum(vertical(1,2,F(1,2),F(1,2),h) for h in hs)-4*vertical(1,2,F(1,2),F(1,2),3)
             ==F(sum((h-3)**2 for h in hs),8) for hs in prod(range(1,6),repeat=4) if sum(hs)==12),
         'At m=1, g=2 and b=1/2, heights 1,3,3,5 cost 1 J more vertically than four 3s at equal dwell.')
    test(54,(kinetic(1,L,a*g,t)-kinetic(1,L,g,t)==(a*a-1)*g*g*t*t/8
             for L,g,t,a in prod(pos,pos,pos,pos+[0])),
         'Halving g at fixed timing leaves one quarter of vertical energy.')
    test(55,(vertical(m,g,a*b,F(1,2),5)/(a*b)==a*vertical(m,g,b,F(1,2),5)/b
             for m,g,b,a in prod(pos,repeat=4)), 'Halving beat length at fixed height digit halves vertical power.')
    test(56,(kinetic(m,L,0,t/2)/(t/2)==8*kinetic(m,L,0,t)/t for m,L,t in prod(pos,repeat=3)),
         'For m=L=1 and flight equal to the beat, 1 s to 0.5 s raises horizontal power from 0.5 to 4 W.')
    test(57,(close(kinetic(m,L,g,t)/t-kinetic(m,L,g,s)/s,
                    m*g*g*(t-s)**2*(3*t*t+2*s*t+s*s)/(24*t**3))
             for m,L,g in prod([.12,1.,2.],repeat=3) for s in [(12*L**2/g**2)**.25]
             for t in [.5*s,.9*s,s,1.1*s,2*s]),
         'At L=1, g=2 the minimum-energy time is 1 s and minimum-power time is about 1.316 s.', 'float')
    test(58,(2*(a+b)*((x+y)/2-(a*x+b*y)/(a+b))==(b-a)*(x-y)
             for a,b,x,y in prod(pos,pos,vals,vals)), 'Masses 1 and 3 at 0 and 4 give midpoint 2 versus centre of mass 3.')
    test(59,(sum((x+y)**2 for x,y in zip(a,b))==sum(x*x for x in a+b)
             for a,b in prod(list(prod(range(3),repeat=4)),repeat=2) if all(x*y==0 for x,y in zip(a,b))),
         'Pulses (2,0,0) and (0,3,0) give squared sum 13. Aligning the peaks gives 25.')
    test(60,(sum(x*x for x in a)<=max(a)*sum(a) for a in prod(range(5),repeat=5)),
         'Samples 0,1,3 imply peak at least 10/4, tighter than the mean 4/3.')

def material():
    p=[F(i,4) for i in range(1,10)]
    def steady(k,m,w,l):
        a=k-m*w*w
        if not a:
            return k*l>0
        r=k*l/a
        return k*(r-l)==m*w*w*r and (r>0)==(a>0)
    test(61,(steady(*x) for x in prod(p,p,p,p[:2])),
         'With k=10, m=1, ω=2 and rest length 0.6, equilibrium radius is 1 m. No positive solution at k=4.')
    test(62,((x+y)**2-abs(x-y)**2==4*x*y for x,y in prod(p,repeat=2)),
         'For 3 and 4 N the aligned and opposed resultants are 7 and 1 N.')
    test(63,((m*r*w*w-m*g>=0)==(r*w*w>=g) for m,r,w,g in prod(p,repeat=4)),
         'At r=0.5 m and g=8 m/s², 4 rad/s is the top zero-tension boundary.')
    test(64,((m*((r-d)*w)**2/4+m*((r+d)*w)**2/4-m*(r*w)**2/2)==m*w*w*d*d/2
             for m,w in prod(p,repeat=2) for d,r in comb(p,2)),
         'With m=2, r=1, d=0.5, ω=2 the split adds 1 J.')
    test(65,((v**2*(m*z)/2)/m==(v**2*(n*z)/2)/n for v,m,n,z in prod(p,repeat=4)),
         'Doubling both mass and drag area leaves quadratic deceleration unchanged at fixed speed.')
    test(66,(any(x<=u*a and f-x<=u*b for x in range(f+1))==(f<=u*(a+b))
             for u,a,b,f in prod(range(4),range(5),range(5),range(27))),
         'With μ=1/2 and normal loads 4 and 6 N, a tangential demand of 5 N just fits.')
    test(67,((exp(-t/tau)<=e)==(t>=-tau*log(e)) for t,tau,e in prod(
         [.01,.03,.07,.2,1.],[.05,.2,1.],[.03,.1,.25,.5,.75])),
         'A 50 ms exponential recovery reaches 10% residual after about 115.13 ms.', 'float')
    test(68,((r*(r*x+a)+b)-(r*(r*x+b)+a)==(1-r)*(b-a)
             for x,a,b,r in prod(p,p,p,p[:4])),
         'At r=1/2, increments 2 then 4 leave one unit more than 4 then 2.')
    def kick():
        for r,a,x in prod([F(i,10) for i in range(10)],p,p[:3]):
            y=x
            for n in range(31):
                yield y-a/(1-r)==r**n*(x-a/(1-r))
                y=r*y+a
    test(69,kick(),'With a=2 and r=1/2, starting at zero gives 2,3,7/2,… approaching 4.')
    test(70,(F(a,A)+F(b,B)+F(c,A)+F(d,B)==F(a+c,A)+F(b+d,B)
             for a,b,c,d,A,B in prod(range(4),range(4),range(4),range(4),[10,20],[30,40])),
         'Two cycles of lifetime 10 and three of lifetime 30 give damage 0.3 in any order in this additive model.')
    test(71,(2*v/g<2*w/g and L/v>L/w for g,L in prod(p,repeat=2) for v,w in comb(p,2)),
         'At g=2, L=1, changing speed from 2 to 1 halves floor time and doubles wall time.')
    test(72,((2*v/g)*(L/v)==2*L/g for g,L,v in prod(p,repeat=3)),
         'At L=0.875892857 m and g=9.81, the interval product is approximately 0.178571 s².')
    test(73,((e*T+b)/(T+a)-e==(b-e*a)/(T+a) for e,T,a,b in prod(p[:4],p,p,p)),
         'With e=1/2, T=10 ms and 2 ms contacts, the onset ratio is 7/12.')
    test(74,((h*e*e<h*f*f)==(e<f) for h,e,f in prod(p,[F(0)]+p[:4],[F(0)]+p[:4])),
         'At h=20 cm, coefficients 0.5 and 0.8 imply rebounds 5 and 12.8 cm.')
    def bounce():
        for u,g,e in prod(p[:4],p[:4],[F(i,10) for i in range(10)]):
            t=F(0);v=u
            for _ in range(20):
                v*=e
                t+=2*v/g
                yield t+2*v*e/(g*(1-e))==2*u*e/(g*(1-e))
    test(75,bounce(),'At u=3, g=10, e=1/2 the sum after first impact is 0.6 s. Exact remaining tails included.')
    test(76,(sum((F(1,2**i)+d for i in range(n)),F(0))>=n*d
             for n,d in prod([1,4,50,100,500],p[:4])),
         'One ms per contact forces at least 1000 seconds for a million contacts, ignoring every flight.')
    test(77,((L/(u*e**n))==(L/u)*(1/e)**n and L/(u*e**n)>L/u
             for e,n,L,u in prod(p[:3],[1,5,20,50],p[:3],p)),
         'At e=1/2 a 1 s first wall interval becomes 1024 s after ten more impacts.')
    test(78,(sum(K*(1-e*e)*e**(2*i) for i in range(n))+K*e**(2*n)==K
             for e,K,n in prod([F(i,10) for i in range(10)],p,[1,3,8,32])),
         'For K=1 J and e=1/2, the first two impacts remove 15/16 J in total.')
    test(79,(60/(e*T)==60/T/e and 60/(e*T+c)<60/c for e,T,c in prod(p[:4],p,p)),
         'At c=10 ms, finite positive flight forces fewer than 6,000 observed impacts/min.')
    test(80,(sum((T/2**i)**2 for i in range(n))+F(4,3)*(T/2**n)**2==4*T*T/3
             and sum(T/2**i for i in range(n))+2*T/2**n==2*T for T,n in prod(p,[1,5,30])),
         'Starting with 3 s yields a total time of 6 s and squared-duration sum of 12 s².')

def inv(E,pc):
    return E**2-pc**2

def radiation():
    p=[F(i,3) for i in range(1,10)]
    p0=[F(0)]+p
    test(81,(inv(a+b,a-b)==4*a*b and inv(a+b,a+b)==0 for a,b in prod(p0,repeat=2)),
         'Two opposite 1 J packets give 2 J rest energy in total. Co-directed packets give zero.')
    test(82,(inv(a+b,a-b)<=(a+b)**2 and (inv(a+b,a-b)==(a+b)**2)==(a==b)
             for a,b in prod(p0,repeat=2)), 'At total energy 4, splitting 3+1 gives squared rest energy 12. Splitting 2+2 gives 16.')
    def pair():
        # Rational unit vectors, with coordinates (cos θ, sin θ).
        for a,b,X,(x,y) in prod(p,p,p,[(F(-1),0),(F(3,5),F(4,5)),(F(0),1),(F(1),0)]):
            s=(a+b)**2-(a+b*x)**2-(b*y)**2
            yield (s>=(2*X)**2)==(a*b*(1-x)>=2*X**2)
    test(83,pair(),'At a=b=X the threshold requires opposite directions. Co-propagating rays cannot reach it.')
    test(84,(inv(x-u,u)==y*y for x in p for y in p0 if y<x for u in [(x*x-y*y)/(2*x)]),
         'For X=10 and Y=8 the photon takes 1.8 energy units. The remnant carries 0.2 kinetic units.')
    test(85,(x*x<inv(x+u,u)<(x+u)**2 for x,u in prod(p,repeat=2)),
         'A free absorber starting at rest energy 4 and receiving U=1 has final rest energy √24.')
    test(86,(v<u and inv(x+u-v,u+v)==x*x for x,u in prod(p,repeat=2) for v in [x*u/(x+2*u)]),
         'When X=U, a freely recoiling perfect reflector returns one third of the incident energy.')
    test(87,(((P/c)+(P*R/c)>=m*g)==(P>=m*g*c/(1+R))
             for P,m,g,c,R in prod(p,p,p[:3],p[:3],p0[:4])),
         'For an ideal stationary mirror, supporting 1 mg at 9.81 m/s² would require about 1.47 kW incident.')
    test(88,((-u/c+(u/c+v/c)-v/c)==0 for u,v,c in prod(p,p,p)),
         'Energies 3 and 2 give impulse numerators −3, +5 and −2, summing to zero.')
    test(89,((E-u)*y+u*(y+L)==E*x for u,E in comb(p,2)
             for L,x in prod(p,p) for y in [x-u*L/E]),
         'Moving one part per million of the box energy by 1 m shifts the housing back by 1 μm.')
    def mirrors():
        for a,b,E in prod(p0[:4],p0[:4],p):
            x=E
            for n in range(16):
                yield x==E*(a*b)**n
                x*=a
                x*=b
    test(90,mirrors(),'Mirrors with reflectivities 1 and 1/4 leave the same round-trip energies as two with 1/2.')
    ticks=9192631770*5
    test(91,[divmod(ticks,70)==(656616555,0),divmod(ticks,12)==(3830263237,6)],
         'Twelve equal slots would each require 3,830,263,237½ reference periods. Seventy equal slots need integral counts.')
    def sched():
        for r,n in prod([1,7,100,941,ticks],[3,7,12,16,70]):
            clock=carry=0
            for j in range(1,201):
                step,carry=divmod(carry+r,n)
                clock+=step
                yield 0<=r*j-n*clock<n
    test(92,sched(),'For the 12-slot atomic grid alternate 3,830,263,237 and 3,830,263,238 cycles. The end of the phrase is exact.')
    test(93,(isqrt(2*b*b)**2!=2*b*b for b in range(1,100001)),
         '99² and 2·70² differ by just 1. Checked the first 100,000 denominators with integer square roots.')
    test(94,((2*L/c<=1/f)==(2*L*f<=c) for L,c,f in prod(p,repeat=3)),
         'At one metre each way and vacuum light speed the ideal round-trip limit is 149,896,229 decisions/s.')
    h=F(662607015,10**42)
    test(95,(N*h*f*F(1,f)==N*h for N,f in prod([1,2,99,10**9],[9192631770,10**12,10**15])),
         'One photon at 10¹⁵ Hz has 6.62607015×10⁻¹⁹ J and a 10⁻¹⁵ s carrier period.')
    test(96,(60/F(60,B+1)>B for B in [0,1,60,10**6,10**24,10**100]),
         'For the abstract bound 10¹⁰⁰, t=60/(10¹⁰⁰+1) seconds exceeds it by one event/min.')
    test(97,(Q/C-Q/H>0 and Q-Q==0 for C,H in comb(p,2) for Q in p),
         'Transferring 100 J from 400 to 300 K produces 1/12 J/K of reservoir entropy.')
    test(98,(Q-R<=Q*(1-C/H) for C,H in comb(p,2) for Q,R in prod(p,repeat=2) if R/C>=Q/H),
         'A cycle drawing 100 J at 400 K and rejecting to 300 K has a 25 J work ceiling.')
    test(99,(a*a+b*b-2*a*b==(a-b)**2 and isqrt(a*a*b*b)==a*b
             for a,b in prod(range(1,41),repeat=2)),
         '400 and 225 K give 25 K of work per unit heat capacity. Two bodies at 312.5 K have the same energy and no temperature difference.')
    test(100,(U>=m*g*n*t*c/2 for m,g,n,t,c,r in prod(p,p[:3],range(1,8),p[:4],p[:4],p0[:4])
              for U in [m*g*n*t*c/(1+r),2*m*g*n*t*c/(1+r)]),
         'At 1 mg over one second under g=9.81, even perfect reflection requires roughly 1,470 J.')

def rejected():
    def reject(k,*conditions):
        test(f'R{k:03}',conditions,'Witness reproduced.')
    reject(1,hitting(2)[1]==1, hitting(2)[1]!=2)
    obs=[[(0,0),(1,1)],[(1,0),(0,1)]]
    reject(2,[tuple(map(sum,zip(*s))) for s in obs]==[(1,1)]*2,
           [sum(a==b for a,b in s) for s in obs]==[2,0])
    reject(3,1+1-1<=1<1+1)
    reject(4,sum([2,1,0])==3,landing([2,1,0])==[2]*3)
    a=[5,5,5,0,0];b=[5,5,0,5,0]
    reject(5,valid(a),valid(b),not valid(a+b),valid(transfer('CE')))
    reject(6,5+7<16,min(map(overlap,range(16)))>0)
    reject(7,overlap(2)==2,overlap(14)==1)
    reject(8,hist(E,4)==hist(C,4),bursts(E+E)!=bursts(C+C))
    reject(9,'BBB' not in E+E,F(hist(E,2)['BB'],E.count('B'))**2==F(4,49))
    reject(10,hazards([1,0])[0]==0,hazards([F(1,2)]*2)[0]==F(1,4))
    reject(11,*(hazards(F(1,(i+2)**2) for i in range(n))[0]>F(1,2) for n in [1,10,100,1000]))
    reject(12,F(500,7)<90,F(1000,7)-100>=30)
    reject(13,kinetic(1,F(1),2,F(1))<kinetic(1,F(1),2,F(1,2)))
    reject(14,sum([2,0])==sum([1,1]),max(2,0)!=max(1,1))
    reject(15,vertical(1,1,1,F(2),6)+vertical(1,1,1,F(1,2),4)
           <vertical(1,1,1,F(2),5)+vertical(1,1,1,F(1,2),5))
    reject(16,*(r-1!=r for r in range(1,101)))
    reject(17,F(7,12)!=F(1,2))
    reject(18,1**2<2**2,2*1<2*2)
    reject(19,sum(F(1,2**i) for i in range(100))+F(1,2**99)==2)
    reject(20,inv(2,0)==4)
    reject(21,inv(2-F(1,3),1+F(1,3))==1,inv(1,2)!=1)
    reject(22,9+1==5+5,9+1-2*isqrt(9)!=5+5-2*isqrt(25))
    reject(23,*(evolve(p,p,F(1,2),1)==F(1,2) for p in (F(1,4),F(3,4))),F(3,8)==3*F(1,8))
    reject(24,5*9192631770%70==0,5*9192631770%12==6)
    reject(25,len([0,1])==len([0,0]),Counter([0,1])!=Counter([0,0]))

def run():
    rows.clear()
    hands();pulse_tests();motion();material();radiation();rejected()
    if set(rows)!={f'{g}{i:03}' for g,n in [('H',100),('R',25)] for i in range(1,n+1)}:
        raise AssertionError('missing or unexpected IDs')
    for group in ['H','R']:
        batch=[v for k,v in rows.items() if k.startswith(group)]
        print(group, len(batch), "records,",sum(v['cases'] for v in batch),"checks")
    return rows

if __name__=='__main__':
    data=run()
    (OUT/'python-results.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
