import Std

/- Centiseconds. Hand 0 is L, hand 1 is R. Distinct kinetic studies
   can share a labelled schedule. The score test compares these data
   with the exact union of compiled routes. -/
namespace Gravilator.Cascades

structure Throw where
  tick : Nat
  prop : Nat
  src : Nat
  dst : Nat
  air : Nat
deriving Inhabited

structure Route where
  period : Nat
  props : Nat
  heights : List Nat
  sync : Bool
  cross : Bool
  events : List Throw
deriving Inhabited

-- BEGIN compiled schedules
def schedules : List Route := [
  ⟨216,3,[3],false,false,[⟨18,0,0,1,72⟩,⟨54,1,1,0,72⟩,⟨90,2,0,1,72⟩,⟨126,0,1,0,72⟩,⟨162,1,0,1,72⟩,⟨198,2,1,0,72⟩]⟩,
  ⟨240,4,[4],true,true,[⟨15,1,0,1,90⟩,⟨15,0,1,0,90⟩,⟨75,3,0,1,90⟩,⟨75,2,1,0,90⟩,⟨135,0,0,1,90⟩,⟨135,1,1,0,90⟩,⟨195,2,0,1,90⟩,⟨195,3,1,0,90⟩]⟩,
  ⟨120,4,[4],false,false,[⟨15,0,1,1,90⟩,⟨45,1,0,0,90⟩,⟨75,2,1,1,90⟩,⟨105,3,0,0,90⟩]⟩,
  ⟨260,5,[5],false,false,[⟨13,0,0,1,104⟩,⟨39,1,1,0,104⟩,⟨65,2,0,1,104⟩,⟨91,3,1,0,104⟩,⟨117,4,0,1,104⟩,⟨143,0,1,0,104⟩,⟨169,1,0,1,104⟩,⟨195,2,1,0,104⟩,⟨221,3,0,1,104⟩,⟨247,4,1,0,104⟩]⟩,
  ⟨216,3,[3],false,false,[⟨18,0,0,1,80⟩,⟨54,1,1,0,64⟩,⟨90,2,0,1,80⟩,⟨126,0,1,0,64⟩,⟨162,1,0,1,80⟩,⟨198,2,1,0,64⟩]⟩,
  ⟨468,4,[5,3,4],false,false,[⟨13,2,1,0,104⟩,⟨39,1,0,1,52⟩,⟨65,3,1,1,78⟩,⟨91,0,0,1,104⟩,⟨117,1,1,0,52⟩,⟨143,2,0,0,78⟩,⟨169,3,1,0,104⟩,⟨195,1,0,1,52⟩,⟨221,0,1,1,78⟩,⟨247,2,0,1,104⟩,⟨273,1,1,0,52⟩,⟨299,3,0,0,78⟩,⟨325,0,1,0,104⟩,⟨351,1,0,1,52⟩,⟨377,2,1,1,78⟩,⟨403,3,0,1,104⟩,⟨429,1,1,0,52⟩,⟨455,0,0,0,78⟩]⟩,
  ⟨208,4,[5,3],false,false,[⟨13,1,1,0,104⟩,⟨39,0,0,1,52⟩,⟨65,3,1,0,104⟩,⟨91,2,0,1,52⟩,⟨117,0,1,0,104⟩,⟨143,1,0,1,52⟩,⟨169,2,1,0,104⟩,⟨195,3,0,1,52⟩]⟩,
  ⟨260,5,[5],false,false,[⟨13,0,0,1,110⟩,⟨39,1,1,0,98⟩,⟨65,2,0,1,110⟩,⟨91,3,1,0,98⟩,⟨117,4,0,1,110⟩,⟨143,0,1,0,98⟩,⟨169,1,0,1,110⟩,⟨195,2,1,0,98⟩,⟨221,3,0,1,110⟩,⟨247,4,1,0,98⟩]⟩,
  ⟨120,4,[4],true,false,[⟨15,0,0,0,90⟩,⟨15,1,1,1,90⟩,⟨75,2,0,0,90⟩,⟨75,3,1,1,90⟩]⟩,
  ⟨240,4,[6,2,2,6],true,true,[⟨10,2,0,1,100⟩,⟨10,1,1,0,20⟩,⟨50,1,0,1,20⟩,⟨50,3,1,0,100⟩,⟨90,0,0,1,100⟩,⟨90,1,1,0,20⟩,⟨130,1,0,1,20⟩,⟨130,2,1,0,100⟩,⟨170,3,0,1,100⟩,⟨170,1,1,0,20⟩,⟨210,1,0,1,20⟩,⟨210,0,1,0,100⟩]⟩,
  ⟨320,6,[10,2,2,10],true,true,[⟨8,2,0,1,144⟩,⟨8,1,1,0,16⟩,⟨40,1,0,1,16⟩,⟨40,3,1,0,144⟩,⟨72,4,0,1,144⟩,⟨72,1,1,0,16⟩,⟨104,1,0,1,16⟩,⟨104,5,1,0,144⟩,⟨136,0,0,1,144⟩,⟨136,1,1,0,16⟩,⟨168,1,0,1,16⟩,⟨168,2,1,0,144⟩,⟨200,3,0,1,144⟩,⟨200,1,1,0,16⟩,⟨232,1,0,1,16⟩,⟨232,4,1,0,144⟩,⟨264,5,0,1,144⟩,⟨264,1,1,0,16⟩,⟨296,1,0,1,16⟩,⟨296,0,1,0,144⟩]⟩,
  ⟨392,8,[14,2,2,14],true,true,[⟨7,2,0,1,182⟩,⟨7,1,1,0,14⟩,⟨35,1,0,1,14⟩,⟨35,3,1,0,182⟩,⟨63,4,0,1,182⟩,⟨63,1,1,0,14⟩,⟨91,1,0,1,14⟩,⟨91,5,1,0,182⟩,⟨119,6,0,1,182⟩,⟨119,1,1,0,14⟩,⟨147,1,0,1,14⟩,⟨147,7,1,0,182⟩,⟨175,0,0,1,182⟩,⟨175,1,1,0,14⟩,⟨203,1,0,1,14⟩,⟨203,2,1,0,182⟩,⟨231,3,0,1,182⟩,⟨231,1,1,0,14⟩,⟨259,1,0,1,14⟩,⟨259,4,1,0,182⟩,⟨287,5,0,1,182⟩,⟨287,1,1,0,14⟩,⟨315,1,0,1,14⟩,⟨315,6,1,0,182⟩,⟨343,7,0,1,182⟩,⟨343,1,1,0,14⟩,⟨371,1,0,1,14⟩,⟨371,0,1,0,182⟩]⟩,
  ⟨432,10,[18,2,2,18],true,true,[⟨6,2,0,1,204⟩,⟨6,1,1,0,12⟩,⟨30,1,0,1,12⟩,⟨30,3,1,0,204⟩,⟨54,4,0,1,204⟩,⟨54,1,1,0,12⟩,⟨78,1,0,1,12⟩,⟨78,5,1,0,204⟩,⟨102,6,0,1,204⟩,⟨102,1,1,0,12⟩,⟨126,1,0,1,12⟩,⟨126,7,1,0,204⟩,⟨150,8,0,1,204⟩,⟨150,1,1,0,12⟩,⟨174,1,0,1,12⟩,⟨174,9,1,0,204⟩,⟨198,0,0,1,204⟩,⟨198,1,1,0,12⟩,⟨222,1,0,1,12⟩,⟨222,2,1,0,204⟩,⟨246,3,0,1,204⟩,⟨246,1,1,0,12⟩,⟨270,1,0,1,12⟩,⟨270,4,1,0,204⟩,⟨294,5,0,1,204⟩,⟨294,1,1,0,12⟩,⟨318,1,0,1,12⟩,⟨318,6,1,0,204⟩,⟨342,7,0,1,204⟩,⟨342,1,1,0,12⟩,⟨366,1,0,1,12⟩,⟨366,8,1,0,204⟩,⟨390,9,0,1,204⟩,⟨390,1,1,0,12⟩,⟨414,1,0,1,12⟩,⟨414,0,1,0,204⟩]⟩]
-- END compiled schedules

-- The next release of the same prop must occur at the specified height.
-- The receiving hand releases that prop after a strictly positive dwell
-- shorter than its two-beat interval. Check targets form a permutation.
def valid (s : Route) : Bool := Id.run do
  let n := s.events.length
  let beat := s.period / n
  let ticks := s.events.map Throw.tick
  let start := ticks.headD 0
  let mut targets : List Nat := []
  if n == 0 || s.period != n*beat || beat == 0 || start >= beat then return false
  if !(List.range s.props).all (fun k => s.events.any (fun e => e.prop == k)) then return false
  for i in List.range n do
    let e := s.events[i]!
    let h := s.heights[i % s.heights.length]!
    let span := h*beat
    let j := (i+h) % n
    let target := if s.sync && s.cross then j+1-2*(j%2) else j
    let next := s.events[target]!
    if e.tick != start + (if s.sync then 2*(i/2) else i)*beat then return false
    if e.src != (s.events[0]!.src+i)%2 || e.dst != next.src then return false
    if e.prop >= s.props || e.prop != next.prop then return false
    if (e.tick + span) % s.period != next.tick then return false
    if e.air == 0 || e.air >= span || span-e.air >= 2*beat then return false
    for k in List.range n do
      let other := s.events[k]!
      if k != i && other.prop == e.prop then
        let ahead := (other.tick + s.period - e.tick) % s.period
        if ahead < span then return false
    targets := target :: targets
  return (List.range n).all (fun k => targets.contains k)

set_option maxRecDepth 8192 in
set_option maxHeartbeats 4000000 in
theorem routes : schedules.all valid = true := by decide +kernel

-- Each pair sends the same label low. Every other label participates
-- only in the odd cascade above it. The source hand alternates by pair.
def sprung (s : Route) : Bool := Id.run do
  let high := 2 * (s.props-1)
  if !s.sync || !s.cross || s.heights != [high,2,2,high] then return false
  if s.events.length != 2 * high then return false
  let shuttle := s.events[1]!.prop
  for i in List.range s.events.length do
    let low := i % 4 == 1 || i % 4 == 2
    if (s.events[i]!.prop == shuttle) != low then return false
  return true

theorem sprungRoutes :
    let rows := schedules.filter fun s => s.heights.contains 2
    rows.map Route.props = [4,6,8,10] ∧ rows.all sprung = true := by
  decide +kernel

-- A simultaneous return contributes nothing at either endpoint.
def packetCheck (s : Route) : Bool :=
  let n := s.events.length
  let beat := s.period / n
  s.sync && (List.range n).all fun i =>
    let e := s.events[i]!
    let h := s.heights[i % s.heights.length]!
    let count := fun (lag : Nat) =>
      let air := fun (g : Throw) => g.air + lag*g.dst
      (s.events.filter fun g =>
        let delay := (g.tick + air g + s.period - e.tick) % s.period
        0 < delay && delay < air e).length
    e.air == (h-1)*beat && e.air+1 < s.period &&
      count 0 == h-2 && count 1 == h-2+e.dst

theorem packetCounts :
    [1,9,10,11,12].all (fun i => packetCheck schedules[i]!) = true := by
  decide +kernel

-- Bit i encodes the direction at release i, with the phase fixed.
def assignments (slots : List Nat) (k : Nat) : List Nat :=
  (List.range (2^k)).map fun mask =>
    slots.foldr (fun slot w => 2*w + (mask >>> slot)%2) 0

def readings (ws : List Nat) (n i k : Nat) : Nat :=
  let views := ws.map fun w => ((w + w*2^n) >>> i) % (2^k)
  views.eraseDups.length

def spinCheck (s : Route) (digits : List Nat) (total distance : Nat)
    (bounds switches : List Nat) : Bool := Id.run do
  let n := s.events.length
  let ix := List.range n
  if s.heights != digits || digits.eraseDups != digits || s.sync then return false
  let slots := ix.map (· % digits.length)
  let a := assignments (s.events.map Throw.prop) s.props
  let b := assignments slots digits.length
  let ws := (a ++ b).eraseDups
  if a.eraseDups.length != 16 || b.eraseDups.length != 2^digits.length then return false
  if ws.length != total || bounds.length != n then return false
  let changes := b.map fun w => (ix.filter fun i =>
    let j := (i + digits[i % digits.length]!) % n
    (w >>> i)%2 != (w >>> j)%2).length
  if changes != switches then return false
  for i in ix do
    let k := bounds[i]!
    if readings ws n i k != total || readings ws n i (k-1) == total then return false
    if k == 6 && readings ws n i 5 != 16 then return false
  let mut best := n
  for x in ws do
    for y in ws do
      if x < y then
        let d := (ix.filter fun i => ((x ^^^ y) >>> i)%2 == 1).length
        best := min best d
  return best == distance

set_option maxRecDepth 8192 in
set_option maxHeartbeats 4000000 in
theorem spin53 : spinCheck schedules[6]! [5,3] 18 2
    (List.replicate 8 5) [0,8,8,0] = true := by decide +kernel

set_option maxRecDepth 8192 in
set_option maxHeartbeats 4000000 in
theorem spin534 : spinCheck schedules[5]! [5,3,4] 20 4
    (List.flatten (List.replicate 6 [6,6,5])) [0,12,0,12,12,0,12,0] = true := by
  decide +kernel

-- Hand and prop order is L/R and A/B/C, starting at beat zero.
def turning (beat : Nat) (air : List Nat) : Route :=
  ⟨beat*air.length,3,[3],false,false,
    (List.range air.length).map fun i =>
      ⟨beat/2+i*beat,i%3,i%2,(i+1)%2,air[i]!⟩⟩

def stages := [88,88,88,88,88,88,84,95,95,102,74,102,74,102,74,84,95,95]

set_option maxRecDepth 8192 in
set_option maxHeartbeats 4000000 in
theorem turningRoutes :
    valid (turning 44 (stages ++ stages)) = true ∧
    valid (turning 46 (List.replicate 18 92)) = true := by decide +kernel

-- In 55500, successive releases of each label are five beats apart.
-- Each half-open flip interval fits in all three flights of its group.
theorem flashWindows :
    let ticks := [17,51,85,187,221,255]
    (List.range 6).all (fun i =>
      let start := ticks[i]!
      let turn := if i < 3 then 85 else 255
      (start + 170) % 340 == ticks[(i+3)%6]! &&
        start ≤ turn && turn + 68 ≤ start + 136) = true := by decide +kernel

-- 33333355500, twice to restore hand parity. Every release returns
-- three labelled releases later, even when two empty beats intervene.
theorem cascadeFlash :
    let ticks := (List.range 18).map fun i => 17 + 34*(i + 2*(i/9))
    (List.range 18).all (fun i =>
      let start := ticks[i]!
      let turn := if i < 9 then 289 else 663
      let high := i%9 ≥ 6
      let air := if high then 136 else 68
      (start + air + 34) % 748 == ticks[(i+3)%18]! &&
        (if high then decide (start ≤ turn ∧ turn + 68 ≤ start + air)
          else decide (start + air ≤ turn))) = true := by decide +kernel

end Gravilator.Cascades
#print axioms Gravilator.Cascades.routes
#print axioms Gravilator.Cascades.sprungRoutes
#print axioms Gravilator.Cascades.packetCounts
#print axioms Gravilator.Cascades.spin53
#print axioms Gravilator.Cascades.spin534
#print axioms Gravilator.Cascades.turningRoutes
#print axioms Gravilator.Cascades.flashWindows
#print axioms Gravilator.Cascades.cascadeFlash
