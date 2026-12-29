import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../music.mjs";

const settings={blend:{tempo:180},silence:0,tranceChance:0};
const part=(bar,v)=>bar.events.filter(e=>e.voice===v);
const line=(bar,v)=>part(bar,v).map(e=>e.note);
const times=(bar,v)=>part(bar,v).map(e=>e.beat);

function pieces(seed,options=settings,count=2) {
  const next=score(seed),pieces=[];
  for(let i=0;i<200;i++) {
    const b=next(options);
    if(b.start) {
      if(pieces.length===count) return pieces;
      pieces.push([]);
    }
    const sections=pieces.at(-1);
    if(!b.bar) sections.push([]);
    sections.at(-1).push(b);
  }
  assert.fail("piece did not finish");
}

test("fast blends with high repetition settle for eight seconds except for short bridges",()=>{
  let short=0;
  const repeated={...settings,blend:{tempo:180,repeat:1}};
  for(let i=0;i<32;i++) for(const section of pieces("pace/"+i,repeated).flat()) {
    const seconds=section.reduce((n,b)=>n+b.duration,0);
    if(seconds<8-1e-8) {
      assert.equal(section[0].phase,"Drift");
      short++;
    }
  }
  assert.ok(short>0 && short<=12);
});

test("automatic forms alternate quick bridges, four-bar phrases and longer statements",()=>{
  const lengths={Drift:new Set(),Solo:new Set(),Together:new Set()};
  for(let i=0;i<32;i++) for(const section of pieces("pace/"+i).flat()) {
    const {phase,blend}=section[0];
    if(phase==="Theme") assert.equal(section.length,8);
    if(!lengths[phase]) continue;
    lengths[phase].add(section.length);
    if(phase!=="Drift") assert.ok(section.length>=(blend.repeat>=.8?6:4));
  }
  for(const [phase,counts] of Object.entries(lengths)) {
    assert.ok(counts.has(phase==="Drift"?2:4),phase);
    assert.ok(counts.has(6),phase);
  }
});

test("resting drums can pick up into a new section without replacing manual parts",()=>{
  const bridges=[];
  for(let i=0;i<32;i++) {
    const seed="bridge/"+i;
    const piece=pieces(seed,settings,1)[0];
    for(const [j,section] of piece.entries()) {
      const last=section.at(-1);
      if(!["Solo","Drift"].includes(last.phase) || section.length<2 || part(section[0],3).length) continue;
      const fill=part(last,3);
      if(!fill.length) continue;
      assert.ok(j+1<piece.length);
      assert.equal(last.roles[3],"Support");
      assert.ok(fill.every(e=>e.beat>=last.beats-1 && e.beat+e.length<=last.beats));
      assert.ok(fill.at(-1).level>fill[0].level);
      bridges.push(seed);
    }
  }
  assert.ok(bridges.length>1);
  for(const options of [{techniques:{3:"Tone"}},{entries:{3:"Loop"}},{rhythm:"Aksak"}]) {
    const bars=pieces(bridges[0],{...settings,...options},1)[0].flat();
    for(const b of bars) {
      if(options.techniques) assert.ok(part(b,3).every(e=>e.technique==="Tone"));
      if(options.entries) assert.deepEqual(times(b,3),times(bars[0],3));
      if(options.rhythm && part(b,3).length) assert.deepEqual(times(b,3),[0,1,2]);
    }
  }
});

const free=piece=>piece.find(section=>section[0].phase==="Free play");
test("the return changes the accompaniment and handpan colour without rewriting the call",()=>{
  const bars=free(pieces("loom0",settings,1)[0]),period=bars.length/2;
  const first=bars.slice(0,period),second=bars.slice(period);
  assert.ok(first.every(b=>part(b,0).every(e=>e.technique==="Pulse")));
  assert.ok(second.every(b=>part(b,0).every(e=>e.technique==="Broken")));
  assert.ok(second.some(b=>part(b,2).some(e=>e.technique==="Harmonics")));
  for(const [i,b] of second.entries()) {
    assert.deepEqual(line(b,2),line(first[i],2));
    assert.ok(part(b,0)[0].length<part(first[i],0)[0].length);
  }
});
test("two passes repeat the generated meters, playing patterns and melodic pitches",()=>{
  for(const piece of pieces("exchange")) {
    const bars=free(piece),period=bars.length/2;
    assert.ok(Number.isInteger(period) && period>=5 && period<=7);
    for(const [j,b] of bars.entries()) {
      const first=bars[j%period];
      const [n,d]=b.rhythm.split("/").map(Number);
      assert.equal(b.rhythm,first.rhythm);
      assert.equal(b.beats,4*n/d);
      assert.equal(b.duration,b.beats*60/b.bpm);
      assert.ok(b.events.every(e=>e.beat>=0 && e.beat<b.beats && e.length>0));
      assert.deepEqual(times(b,0),Array.from({length:n},(_,k)=>k*b.beats/n));
      for(const v of [1,2,3,4]) {
        assert.deepEqual(times(b,v),times(first,v));
        if(v===2 || v===4) assert.deepEqual(line(b,v),line(first,v));
        else assert.deepEqual(part(b,v).map(e=>e.technique),part(first,v).map(e=>e.technique));
      }
      assert.ok(part(b,1).every(e=>e.technique==="Pluck"));
    }
  }
});

test("players exchange pitches, meet, separate briefly and resolve in the selected scale",()=>{
  for(const piece of pieces("dialogue",{...settings,scale:"Major",progression:"Drone"})) {
    const bars=free(piece);
    for(const offset of [0,bars.length/2]) {
      const pass=bars.slice(offset,offset+bars.length/2);
      const lead=pass[0].roles.indexOf("Solo");
      assert.deepEqual(line(pass[0],6-lead),[]);
      assert.ok(pass[1].answer);
      let shared=0,split=0;
      for(const [i,b] of pass.entries()) {
        for(const v of [2,4]) assert.ok(line(b,v).every(p=>[0,2,4,5,7,9,11].includes((p-b.tonic+48)%12)));
        if(b.answer) {
          const {from,voice,note}=b.answer;
          assert.equal(note,line(pass[i-1],from).at(-1));
          assert.equal(note,line(b,voice)[0]);
          assert.deepEqual(line(b,from),[]);
          assert.ok(new Set(line(b,voice)).size>1);
        } else if(i && line(b,2).length===line(b,4).length) {
          shared++;
          assert.deepEqual(line(b,2),line(b,4));
          assert.deepEqual(times(b,2),times(b,4));
        } else if(i) {
          split++;
          assert.equal(times(b,2)[0],times(b,4)[0]);
          assert.equal(Math.abs(line(b,2)[0]-line(b,4)[0]),1);
          assert.notDeepEqual(times(b,2),times(b,4));
        }
      }
      assert.ok(shared>=2 && split===1);
      const land=pass.at(-1);
      assert.deepEqual(line(land,2),line(land,4));
      assert.equal(line(land,2).at(-1)%12,land.tonic%12);
    }
  }
});

test("the exchange stays in range across tunings and respects technique pins",async()=>{
  const { scales }=await import("../harmony.mjs");
  const techniques=["Broken","Glide","Muted","Tone","Legato"];
  for(const [scale,tones] of Object.entries(scales)) {
    const bars=free(pieces("loom0",{...settings,techniques,scale},1)[0]);
    const split=bars.find(b=>b.roles[2]===b.roles[4] && line(b,2).length!==line(b,4).length);
    const width=Math.min(...tones.slice(1).map((tone,i)=>tone-tones[i]));
    assert.ok(Math.abs(Math.abs(line(split,4)[0]-line(split,2)[0])-width)<1e-10,scale);
    for(const b of bars) for(const e of b.events) {
      assert.equal(e.technique,techniques[e.voice]);
      assert.ok(e.note>=28 && e.note<=90);
    }
  }
});

test("insertion suspends the exchange and a manual rhythm or captured part takes priority",()=>{
  const a=score("loom0"),b=score("loom0");
  const signature=bar=>bar.events.map(e=>[e.voice,e.beat,e.note,e.length]);
  assert.deepEqual(signature(a(settings)),signature(b(settings)));
  a({...settings,cue:"enter"});
  a({...settings,cue:"return"});
  a(settings);
  assert.deepEqual(signature(a(settings)),signature(b(settings)));
  const manual={...settings,rhythm:"Aksak",entries:{3:"Loop"}};
  for(let i=0;i<5;i++) {
    const bar=a(manual);
    assert.equal(bar.beats,3.5);
    assert.deepEqual(times(bar,3),[0,1,2]);
  }
  const captured=score("loom0");
  const bars=Array.from({length:5},()=>captured({...settings,entries:{1:"Loop"}}));
  for(const bar of bars) assert.deepEqual(times(bar,1),times(bars[0],1));
});

// Quantization leaves exactly size^4 possible degree tuples per scale.
// Transposition adds the same constant to every melodic event.
test("every quantized contour has a pitched handoff, reply, split and common landing",async()=>{
  const {seededRandom}=await import("../../../pages/20260819100800_grip_algebra/siteswap_generator.js");
  const {conversation}=await import("../conversation.mjs");
  const {scales}=await import("../harmony.mjs");
  for(const scale of Object.values(scales)) {
    const n=scale.length;
    for(let id=0;id<n**4;id++) {
      const theme=Array.from({length:4},(_,j)=>(Math.floor(id/n**j)%n+.5)/n);
      const turns=conversation(seededRandom(id),36,scale,theme);
      function melody(turn,voice) {
        const pitches=[];
        if(turn.roles[voice]!=="Rest") turn.part(voice,(_,pitch)=>pitches.push(pitch));
        return pitches;
      }
      const lead=turns[0].roles.indexOf("Solo"),other=6-lead;
      const call=melody(turns[0],lead),reply=melody(turns[1],other);
      assert.ok(call[0]!==call[1] && reply[0]!==reply[1]);
      assert.equal(call.at(-1),reply[0]);
      const shared=turns.slice(2,-1).filter(t=>t.roles[2]===t.roles[4]);
      const split=shared.find(t=>melody(t,lead).length!==melody(t,other).length);
      assert.ok(melody(split,other)[0]>melody(split,lead)[0]);
      const meet=shared.find(t=>t!==split);
      assert.deepEqual(melody(meet,lead),call);
      assert.deepEqual(melody(meet,other),call);
      const land=melody(turns.at(-1),lead);
      assert.deepEqual(land,melody(turns.at(-1),other));
      assert.equal(land.at(-1),48);
    }
  }
});
