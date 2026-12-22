import test from "node:test";
import assert from "node:assert/strict";
import { inspect, permutations, schedule, dual, reverseTime, snapshot, changes } from "../atlas.mjs";

test("the input contract preserves zeros, rejects collisions and reduces copies", () => {
  assert.equal(inspect("0022").collision, 0);
  assert.equal(inspect("02460246").root, "0246");
  assert.equal(inspect("3333333333").period, 6);
  assert.equal(inspect("000").balls, 0);
  for (const w of ["", "2T", " 3", "12345678901"]) assert.throws(() => inspect(w), RangeError);
});

test("reorderings retain inventory, including runs, and factor out rotations", () => {
  assert.deepEqual(permutations("6402").map(r => [r.word, r.exchanges]), [["0246",0],["0642",2]]);
  assert.deepEqual(permutations("23456").map(r=>r.period), [30,30,10]);
  assert.ok(permutations("50500").some(r=>r.word==="00505"));
  assert.deepEqual(permutations("333").map(r=>r.word), ["333"]);
  assert.deepEqual(permutations("0022").map(r=>r.word), ["0202"]);
  assert.deepEqual(permutations("34"), []);
});

test("reflection of landings and complementation have different actions", () => {
  assert.equal(reverseTime("0134"), "0413");
  assert.equal(dual("0134"), "5689");
  for (const w of ["531","0246","0134","9"]) {
    assert.equal(dual(dual(w)), w);
    assert.equal(inspect(w).balls + inspect(dual(w)).balls,9);
    assert.equal(reverseTime(reverseTime(w)),w);
  }
});

test("labelled contact changes and the native two convention", () => {
  assert.deepEqual([15,16,17].map(d=>changes(schedule("123",d)).length),[6,8,8]);
  assert.deepEqual([15,16,17].map(d=>changes(schedule("123",d,"early")).length),[8,8,6]);
  assert.deepEqual(changes(schedule("13",16)).length,8);
  assert.notDeepEqual(changes(schedule("13",16)).map(x=>x.held),changes(schedule("13",16,"early")).map(x=>x.held));
  assert.equal(changes(schedule("201",5,"moving")).length,8);
  assert.equal(changes(schedule("201",5)).length,4);
  assert.equal(snapshot(schedule("42",10),5).held.length,1);
});

test("every prop has one position and complete contact status at each tick", () => {
  for (const word of ["3","42","123","13","531","0246","23456","25364","000","99"]) {
    for(const mode of ["fixed","early"]) {
      const cycle=schedule(word,16,mode);
      for(let t=0;t<cycle.duration;t++) {
        const state=snapshot(cycle,t);
        assert.equal(new Set(state.positions.map(p=>p.label)).size,cycle.balls);
        assert.equal(state.positions.length,cycle.balls);
        assert.equal(state.held.length,state.positions.filter(p=>p.held).length);
      }
    }
  }
});

test("the three local counts predict the labelled hands, including on the catch tick", () => {
  for (const word of ["3","42","0246","0642","28","22","00055","00505","022842","000"]) {
    const digit = j => word[(j+word.length)%word.length];
    const two = j => Number(digit(j)==="2");
    const zero = j => Number(digit(j)==="0");
    for (const dwell of [5,9,10,11,16,17]) {
      const cycle=schedule(word,dwell);
      for (let tick=0;tick<cycle.duration;tick++) {
        const j=Math.floor(tick/10);
        const counts=[two(j)+two(j-1),1+two(j)-zero(j+1),2-zero(j+1)-zero(j+2)];
        const phase=Math.floor((dwell+tick%10)/10);
        assert.equal(snapshot(cycle,tick).held.length,counts[phase],word+" at "+tick);
      }
    }
  }
});

test("the receiving hand sets the flight, even when the words repeat on opposite hands", () => {
  const clocks=[14,16];
  const turn=schedule("13",clocks,"early");
  assert.equal(turn.slots[0].release,-9);
  assert.equal(turn.slots[1].capture,26);
  assert.deepEqual(schedule("3",clocks).slots.map(x=>x.capture-x.release),[14,16,14,16,14,16]);
  assert.throws(()=>schedule("13",[10,17]),RangeError);
  assert.throws(()=>schedule("13",[16]),RangeError);
});

test("every displayed route covers the two middle layers and meets its advertised wait", async () => {
  const {routes}=await import("../../../20261221163750_the_mathematics_of_juggling/experiments/the_mathematics_of_waiting/routes.mjs");
  const {analyseWalk}=await import("../../../20260819100800_grip_algebra/analysis/lean/validation/coverings.mjs");
  for (const n of [5,7]) {
    const total=n===7?70:20;
    const rapid=n===7?80:26;
    assert.deepEqual(analyseWalk(n,routes[n][0]),{period:total,states:total,deadline:n+2});
    assert.deepEqual(analyseWalk(n,routes[n][1]),{period:rapid,states:total,deadline:n});
  }
});

test("tight catch windows reconstruct the missing set at every lower-layer visit", async () => {
  const {routes,nextCatches}=await import("../../../20261221163750_the_mathematics_of_juggling/experiments/the_mathematics_of_waiting/routes.mjs");
  for (const n of [5,7,9]) {
    const path=routes[n][1];
    for (let t=0;t<path.length;t++) {
      if (path[(t+1)%path.length] < path[t]) continue;
      const upcoming=nextCatches(path,t,(n+1)/2);
      const missing=upcoming.reduce((mask,ball)=>mask|(1<<(ball-1)),0);
      assert.equal(missing,((1<<n)-1)^path[t]);
    }
  }
});

test("the seven possible shifts distinguish missing sets from invalid windows", async () => {
  const {sweep}=await import("../../../20261221163750_the_mathematics_of_juggling/experiments/a_turn_of_nine/sweep.mjs");
  const {routes}=await import("../../../20261221163750_the_mathematics_of_juggling/experiments/the_mathematics_of_waiting/routes.mjs");
  const {fromCatches,analyseWalk}=await import("../../../20260819100800_grip_algebra/analysis/lean/validation/coverings.mjs");
  const expected=[[18,17,0],[126,126,0],[112,112,14],[112,105,21],[119,112,7],[119,119,0],[112,105,7]];
  for (const [shift,counts] of expected.entries()) {
    const {word,fours,fives,invalid}=sweep(shift);
    assert.deepEqual([fours,fives,invalid],counts);
    if (invalid) assert.throws(()=>fromCatches(9,word),/window/);
    else if (shift!==1) assert.throws(()=>analyseWalk(9,fromCatches(9,word)),/cover/);
    else {
      const path=fromCatches(9,word);
      assert.deepEqual(routes[9][1],path);
      assert.deepEqual(analyseWalk(9,path),{period:252,states:252,deadline:9});
    }
  }
  assert.throws(()=>sweep(-1),RangeError);
});
