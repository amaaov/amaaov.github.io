#!/usr/bin/env python3
"""Euclidean pulses, two-state Markov walks and three-ball siteswaps.
Python 3.9+ with only the standard library. Run with --help for examples.

A study consists of six passages. The first is a pair of regular clocks.
The second fits the same A/B order onto a regular triplet grid. The third
exchanges steps 7 and 8. The next two change the order of whole phrases.
The last passage gives each throw height its own pitch. Zero is silent.

E means evenly distributed. C means clustered. In the 12-step study, E has
A on 1,3,5,8,10. C moves the fourth A from step 8 to 7. Both have five A
and seven B. All their cyclic word counts through length 4 are equal.
The swap moves one pair of consecutive B cues by one pulse, preserving
the combined pulse train. A and B can be hands or sound sources.

The three-ball section uses the same state names on a different grid.
Its E mask is 11010 and C mask is 11100. Match the first occupied slot
of one phrase to the first of the next, the second to the second, etc.
Each five-step phrase schedules all landings in the next phrase. The
final phrase aims at the first to close the loop. That closure is imposed,
not a new independent Markov draw. These are symbolic vanilla siteswaps.
There is no physical guarantee of catchability or sufficient clearance.

Further reading
G. Toussaint, The Euclidean Algorithm Generates Traditional Musical Rhythms
https://archive.bridgesmathart.org/2005/bridges2005-47.html
G. Warrington, Juggling probabilities, https://arxiv.org/abs/math/0302257
F. Pachet et al., Finite-Length Markov Processes with Constraints
https://ijcai.org/proceedings/2011/113
"""
import argparse
import array
import math
import random
import struct
import sys
import wave
from collections import Counter
from pathlib import Path

PPQ = 1260                        # Four quarters contain 12, 5 and 7 exact grids
SR = 44100
BAR = 4 * PPQ
FIVE = 5 * PPQ // 2
PITCH = {"A": 64, "B": 75, "4": 48, "5": 55, "6": 60}
LEVEL = {"A": 99, "B": 87, "4": 98, "5": 98, "6": 98}
MASK = {"E": (0, 1, 3), "C": (0, 1, 2)}


def euclid(k, n, rotation=0):
    """Floor convention. Rotate occupied slots to the right, starting at zero."""
    if not 0 <= k <= n or n <= 0:
        raise ValueError("need 0 <= hits <= steps, with positive steps")
    return {(i*n//k + rotation) % n for i in range(k)}


def letters(slots, n):
    return "".join("A" if j in slots else "B" for j in range(n))


WORDS = {"E": letters(euclid(5, 12), 12), "C": "ABABABABBABB"}


def sample(count, seed, ec, ce, start="E"):
    rng = random.Random(seed)
    states = [start]
    for _ in range(count - 1):
        a = states[-1]
        switch = rng.random() < (ec if a == "E" else ce)
        states.append(("C" if a == "E" else "E") if switch else a)
    return "".join(states)


def throws(a, b):
    """5 + arrival slot minus departure slot. Slots count from zero."""
    word = [0]*5
    for i, j in zip(MASK[a], MASK[b]):
        word[i] = 5+j-i
    return "".join(map(str, word))


def siteswap(states):
    score = "".join(throws(a,b) for a,b in zip(states, states[1:]+states[0]))
    n = len(score)
    # A permutation including zeroes is the cyclic landing test.
    if len({(i+int(x)) % n for i,x in enumerate(score)}) != n:
        raise ValueError("landing collision")
    if sum(map(int, score)) != 3*n:
        raise ValueError("wrong number of props")
    return score


def check_model():
    e,c = WORDS["E"],WORDS["C"]
    assert set(range(12))-euclid(5,12) == euclid(7,12,5)
    assert euclid(3,5)==set(MASK['E'])
    def counts(w,k):
        return Counter((w+w)[i:i+k] for i in range(len(w)))
    assert all(counts(e,k)==counts(c,k) for k in range(1,5))
    assert counts(e,5)!=counts(c,5)
    assert siteswap("CE")=="5560055040"
    assert "".join(v for _,v in clocks())==e


def clocks():
    # 9/70 of the period equals 642.857 ms for a five-second period.
    return sorted([(i*BAR//5,"A") for i in range(5)] +
                  [((9+10*j)*BAR//70,"B") for j in range(7)])


def build(cfg):
    """All events are integer MIDI ticks. Chunks contain (start, end, BPM, meter, label)."""
    notes, chunks = [], []
    def add(length, bpm, numerator, denominator, label, events):
        t = chunks[-1][1] if chunks else 0
        chunks.append((t,t+length,bpm,numerator,denominator,label))
        notes.extend((t+dt,sound) for dt,sound in events if sound!="0")
    def hands(seq, bpm, label):
        add(len(seq)*BAR,bpm,4,4,label+" "+seq,
            ((i*(BAR//12),v) for i,v in enumerate("".join(WORDS[s] for s in seq))))
    def play_throws(seq,bpm):
        score = siteswap(seq)
        add(len(seq)*FIVE,bpm,5,8,"Throws "+seq,
            ((i*(PPQ//2),v) for i,v in enumerate(score)))
        print("Siteswap", " ".join(score[i:i+5] for i in range(0,len(score),5)))
    if cfg.mode=="study":
        add(4*BAR,96,4,4,"Two clocks 5 against 7",
            ((i*BAR+t,v) for i in range(4) for t,v in clocks()))
        hands("EEEE",96,"Euclidean")
        hands("CCCC",96,"Clustered")
        # Seed 38 was selected for equal exposure, not for estimating probabilities.
        for p in (0.25, 0.75):
            hands(sample(8,cfg.seed,p,p),96,"Switch %.0f%%"%(100*p))
        play_throws(sample(16,cfg.seed,.5,.5),120)
    elif cfg.mode=="euclid":
        a=euclid(cfg.hits,cfg.steps,cfg.rotation)
        sequence=letters(a,cfg.steps)
        print("Complementary voices",sequence)
        add(cfg.cycles*cfg.steps*PPQ//2,cfg.bpm or 72,cfg.steps,8,
            "Euclidean %d of %d"%(cfg.hits,cfg.steps),
            ((i*(PPQ//2),v) for i,v in enumerate(sequence*cfg.cycles)))
    else:
        seq=sample(cfg.cycles,cfg.seed,cfg.ec,cfg.ce,cfg.start)
        if cfg.mode=="hands":
            hands(seq,cfg.bpm or 96,"Walk")
        else:
            play_throws(seq,cfg.bpm or 120)
    return notes,chunks


def vlq(n):
    v=[n & 127]
    while n>127:
        n >>= 7
        v.append(128 | (n & 127))
    return bytes(reversed(v))


def meta(kind,data):
    if isinstance(data,str):
        data=data.encode("ascii")
    return bytes((255,kind))+vlq(len(data))+data


def midi(path,notes,chunks):
    end=chunks[-1][1]
    tracks=[]
    def track(name,events):
        buf=bytearray(b'\x00'+meta(3,name))
        last=0
        for t,order,data in sorted(events):
            buf+=vlq(t-last)+data
            last=t
        buf+=vlq(end-last)+meta(47,b"")
        tracks.append(b"MTrk"+struct.pack(">I",len(buf))+buf)
    conductor=[]
    for t,_,bpm,num,den,label in chunks:
        conductor.extend([(t,0,meta(81,round(60000000/bpm).to_bytes(3,"big"))),
                          (t,1,meta(88,bytes((num,int(math.log2(den)),24,8)))),
                          (t,2,meta(6,label))])
    track("Conductor",conductor)
    for symbols,name,ch in [("A","A low conga",9),("B","B claves",9),("456","Throw heights",0)]:
        events=[]
        for t,v in notes:
            if v not in symbols:
                continue
            events.extend([(t,1,bytes((0x90|ch,PITCH[v],LEVEL[v]))),
                           (min(end,t+(105 if ch==9 else 360)),0,bytes((0x80|ch,PITCH[v],0)))])
        if events:
            if ch==0:
                events.append((0,-1,bytes((192,12))))  # Marimba
            track(name,events)
    path.write_bytes(b"MThd"+struct.pack(">IHHH",6,1,len(tracks),PPQ)+b"".join(tracks))


def percussion(v):
    """Short resonant sounds, independently identifiable in mono. Fixed levels."""
    rng=random.Random(18)
    tau=2*math.pi
    dur=.17 if v=='A' else .102 if v=='B' else .232
    pan=.19 if v=='A' else .81 if v=='B' else .5
    frames=array.array('h')
    last=0.0
    for i in range(int(SR*dur)):
        t=i/SR
        noise=rng.uniform(-1,1)
        hp=noise-last
        last=noise
        if v=='A':
            phase=tau*(149*t+.82*(1-math.exp(-t/.008)))
            x=(.82*math.sin(phase)*math.exp(-t/.048)
                +.27*math.sin(1.59*phase)*math.exp(-t/.027)
                +.23*hp*math.exp(-t/.003))
        elif v=='B':
            x=(.54*math.sin(tau*907*t)*math.exp(-t/.021)
                +.29*math.sin(tau*1478*t)*math.exp(-t/.011)
                +.13*math.sin(tau*2384*t)*math.exp(-t/.005)
                +.1*hp*math.exp(-t/.0018))
        else:
            p=tau*t*440*2**((PITCH[v]-69)/12)
            x=(.74*math.sin(p)*math.exp(-t/.082)
                +.24*math.sin(3.96*p)*math.exp(-t/.036)
                +.16*math.sin(9.27*p)*math.exp(-t/.016)
                +.07*hp*math.exp(-t/.004))
        x*=min(1,t/.00065,(dur-t)/.016)*19000
        frames.extend((int(x*math.cos(pan*math.pi/2)),int(x*math.sin(pan*math.pi/2))))
    return frames


def seconds(t,chunks):
    return sum(max(0,min(t,e)-s)*60/(bpm*PPQ) for s,e,bpm,_,_,_ in chunks)


def render(path,notes,chunks):
    # Stream one second at a time so long scores take limited working memory.
    sounds={v:percussion(v) for v in set(x for _,x in notes)}
    ticks=[(round(seconds(t,chunks)*SR),v) for t,v in notes]
    size=round(seconds(chunks[-1][1],chunks)*SR)
    index=0
    tail=array.array('i')
    with wave.open(str(path),"wb") as w:
        w.setparams((2,2,SR,size,"NONE","not compressed"))
        for base in range(0,size,SR):
            n=min(SR,size-base)
            buf=tail+array.array('i',[0])*(2*(n+SR//4)-len(tail))
            while index<len(ticks) and ticks[index][0]<base+n:
                at,v=ticks[index]
                index+=1
                offset=2*(at-base)
                for j,u in enumerate(sounds[v]):
                    buf[offset+j]+=u
            tail=buf[2*n:]
            frames=array.array('h',buf[:2*n])
            if sys.byteorder=="big":
                frames.byteswap()
            w.writeframesraw(frames.tobytes())


def main():
    parser=argparse.ArgumentParser(description="Generate a Type 1 MIDI file. Optionally add a stereo WAV.",
        formatter_class=argparse.RawDescriptionHelpFormatter,epilog="""Examples
  python3 rhythm-walk.py --wav
  python3 rhythm-walk.py --mode hands --ec .13 --ce .55 --seed 23 --out hand
  python3 rhythm-walk.py --mode throws --cycles 8 --seed 7 --out exchange
  python3 rhythm-walk.py --mode euclid --hits 5 --steps 16 --rotation 2 --out five

Study uses fixed tempos and probabilities, with seed 38 as the reference take.
Hands uses twelve triplet steps per four-quarter bar. At 48 BPM, each bar
lasts 5 s. Throws uses five eighth notes per phrase. Euclid uses a separate
eighth-note slot for each step, assigning all unoccupied slots to B.
The MIDI voices are independent tracks. Mute B to hear only E(hits,steps).
Give --out a fresh basename to keep previous takes.""")
    parser.add_argument("--mode",choices=["study","hands","throws","euclid"],default="study")
    parser.add_argument("--seed",type=int,default=38)
    parser.add_argument("--cycles",type=int,default=16)
    parser.add_argument("--ec",type=float,default=.25,help="probability of E to C per phrase")
    parser.add_argument("--ce",type=float,default=.25,help="probability of C to E per phrase")
    parser.add_argument("--start",choices=["E","C"],default="E")
    parser.add_argument("--bpm",type=int,help="quarter notes per minute outside study mode")
    parser.add_argument("--steps",type=int,default=12)
    parser.add_argument("--hits",type=int,default=5)
    parser.add_argument("--rotation",type=int,default=0)
    parser.add_argument("--wav",action="store_true",help="also render a stereo recording")
    parser.add_argument("--out",type=Path,default=Path("rhythm-walk"),help="output basename")
    c=parser.parse_args()
    if not 1<=c.cycles<=256 or not 1<=c.steps<=64 or not 0<=c.hits<=c.steps:
        parser.error("Use 1 to 256 cycles and 1 to 64 steps, with hits from 0 to steps.")
    if not 0<=c.ec<=1 or not 0<=c.ce<=1 or (c.bpm is not None and not 24<=c.bpm<=240):
        parser.error("Probabilities must be in [0,1] and tempo in [24,240].")
    check_model()
    notes,chunks=build(c)
    for start,_,_,_,_,label in chunks:
        print("%6.2f s  %s"%(seconds(start,chunks),label))
    total=seconds(chunks[-1][1],chunks)
    print("%6.2f s  %d notes"%(total,len(notes)))
    if c.wav and total>900:
        parser.error("For a WAV over 15 minutes, split the recording or use MIDI alone.")
    midi(Path(str(c.out)+".mid"),notes,chunks)
    if c.wav:
        render(Path(str(c.out)+".wav"),notes,chunks)


if __name__=="__main__":
    main()
