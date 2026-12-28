import test from "node:test";
import assert from "node:assert/strict";
import { score, voices } from "../music.mjs";

function passage(seed,options={}) {
  const next=score(seed),bars=[];
  for(let i=0;i<80;i++) {
    const b=next({...options,tranceChance:0,cue:i===0?"enter":""});
    if(!b.trance) break;
    bars.push(b);
  }
  assert.equal(bars[0]?.phase,"Trance");
  return bars;
}
const part=(bar,i)=>bar.events.filter(e=>e.voice===i);
const loop=bars=>bars.filter(b=>b.phase==="Trance");
const duration=bars=>loop(bars).reduce((t,b)=>t+b.duration,0);
const onsets=b=>b.events.map(e=>[e.voice,e.beat,e.note,e.length]);

test("the seed conducts whole bars within 10–120 seconds, from a duo to all five",()=>{
  const seconds=new Set(),sizes=new Set(),styles=new Set();
  for(let i=0;i<64;i++) {
    const bars=passage("flight"+i);
    const length=duration(bars);
    assert.ok(length>=10-1e-8 && length<=120+1e-8);
    seconds.add(Math.round(length));
    sizes.add(bars[0].roles.filter(r=>r==="Loop").length);
    styles.add(bars[0].trance.style);
    for(const b of bars) {
      assert.equal(b.duration,b.beats*60/b.bpm);
      for(const e of b.events) {
        assert.ok(e.beat>=0 && e.beat<b.beats && e.length>0 && e.length<=6);
        assert.ok(e.level>0 && e.level<=1 && e.note>=28 && e.note<=90);
      }
    }
  }
  assert.ok(seconds.size>15);
  assert.deepEqual(sizes,new Set([2,3,4,5]));
  assert.equal(styles.size,7);
  assert.deepEqual(passage("linen"),passage("linen"));
});

test("shared rhythm repeats, one voice breaks away, then everyone lands on the tonic chord",()=>{
  const bars=passage("linen",{tranceStyle:"Trance",tranceGroup:"All",tranceSeconds:45,rhythm:"Aksak",scale:"Major"});
  const repeats=loop(bars);
  assert.ok(Math.abs(duration(bars)-45)<=bars[0].duration/2);
  assert.ok(repeats.every(b=>b.beats===3.5 && b.roles.every(r=>r==="Loop")));
  assert.deepEqual(onsets(repeats[0]),onsets(repeats[2]));
  const solos=bars.filter(b=>b.phase==="Improvisation");
  assert.ok(solos.length>=2);
  const lead=solos[0].roles.indexOf("Solo");
  assert.ok(lead>=0);
  assert.notDeepEqual(part(solos[0],lead).map(e=>e.beat),part(solos[1],lead).map(e=>e.beat));
  const last=bars.at(-1);
  assert.equal(last.phase,"Reunion");
  for(let i=0;i<voices.length;i++) {
    assert.equal(part(last,i)[0].beat,0);
    if(i!==3) assert.ok(part(last,i).every(e=>[0,4,7,11].includes((e.note-last.tonic+24)%12)));
  }
});

test("a small group holds the techno pulse under an independent improviser",()=>{
  const bars=loop(passage("bass",{tranceStyle:"Techno",tranceGroup:"Group",tranceSeconds:120,rhythm:"Dub"}));
  assert.ok(120-duration(bars)<bars[0].duration);
  const solo=bars[0].roles.indexOf("Solo");
  assert.ok(solo>=0);
  assert.deepEqual(part(bars[0],3).filter(e=>e.technique==="Bass").map(e=>e.beat),[0,.5,1,1.5,2,2.5,3,3.5]);
  assert.notDeepEqual(part(bars[0],solo).map(e=>e.beat),part(bars[1],solo).map(e=>e.beat));
  for(let i=0;i<5;i++) if(bars[0].roles[i]==="Loop")
    assert.deepEqual(onsets({events:part(bars[0],i)}),onsets({events:part(bars[2],i)}));
});

test("textures range from sustained notes and real glides to full scales and chord changes",()=>{
  const take=tranceStyle=>passage("fog",{tranceStyle,tranceGroup:"All",scale:"Rast",rhythm:"Dub"})[0];
  const drone=take("Drone"),glide=take("Glide"),few=take("Sparse"),run=take("Scale"),heavy=take("Chords");
  assert.ok(part(drone,1).every(e=>e.length===4 && e.sustain));
  assert.equal(part(drone,3).length,0);
  assert.ok(part(glide,1).some(e=>e.from!==undefined && e.from!==e.note));
  assert.ok(part(glide,4).every(e=>e.technique==="Legato"));
  assert.ok(part(few,2).length<=2);
  assert.deepEqual(part(run,2).map(e=>(e.note-run.tonic+24)%12),[0,2,3.5,5,7,9,10.5,0]);
  assert.ok(part(heavy,0).length>=8);
  assert.ok(new Set(part(heavy,1).map(e=>e.note)).size>=2);
});

test("a requested return lands together and resumes the interrupted phrase and its clocks",()=>{
  const next=score("pulse"),regular=score("pulse");
  const opts={tranceChance:0,entries:{2:"Loop"},techniques:{4:"Tongued"}};
  next(opts); regular(opts);
  const first=next({...opts,cue:"enter",tranceSeconds:120});
  assert.equal(first.phase,"Trance");
  assert.ok(part(first,4).every(e=>e.technique==="Tongued"));
  assert.equal(next({...opts,cue:"return"}).phase,"Reunion");
  assert.equal(next(opts).phase,"Reunion");
  const after=next(opts),expected=regular(opts);
  assert.equal(after.phase,expected.phase);
  assert.equal(after.bar,expected.bar);
  assert.deepEqual(onsets(after),onsets(expected));
});

test("every small scale group includes a player running the scale in order",()=>{
  for(let i=0;i<16;i++) {
    const [bar]=passage("scale"+i,{tranceGroup:"Group",tranceStyle:"Scale",tranceSeconds:10,scale:"Major"});
    const voice=[2,4].find(j=>bar.roles[j]==="Loop");
    const notes=part(bar,voice).map(e=>e.note);
    assert.equal(notes.length,8);
    assert.equal(Math.abs(notes.at(-1)-notes[0]),12);
    assert.ok(notes.slice(1).every((n,j)=>Math.abs(n-notes[j])<=2));
  }
});

test("automatic passages can be disabled or requested once per piece, and all players get solo turns",()=>{
  const leads=new Set();
  for(const tranceChance of [0,1]) {
    const next=score("fabric");
    let pieces=0,loops=0;
    for(let i=0;i<1400;i++) {
      const b=next({tranceChance,tranceSeconds:10});
      if(b.start && ++pieces===41) break;
      if(b.phase==="Trance" && !b.bar) loops++;
      if(b.phase==="Improvisation") leads.add(b.roles.indexOf("Solo"));
    }
    assert.equal(pieces,41);
    assert.equal(loops,tranceChance*40);
  }
  assert.deepEqual(leads,new Set([0,1,2,3,4]));
});
