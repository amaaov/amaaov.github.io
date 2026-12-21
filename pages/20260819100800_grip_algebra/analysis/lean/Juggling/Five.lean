import Juggling.Retention

namespace HoldingTopology
namespace Five

-- Bit zero denotes object 1. Each entry describes one event interval.
def tour : List Nat :=
  [3,7,5,13,9,11,10,26,24,25,17,21,20,28,12,14,6,22,18,19]

def objects := List.range 5

def weight (mask : Nat) := (objects.filter (fun i => mask.testBit i)).length

def interior := (List.range 32).filter fun mask =>
  weight mask == 2 || weight mask == 3

def cyclicEdges (masks : List Nat) :=
  masks.zip (masks.drop 1 ++ masks.take 1)

def covers (masks : List Nat) : Bool :=
  masks.all (fun v => interior.contains v) &&
    interior.all (fun v => masks.contains v) &&
    (cyclicEdges masks).all (fun (a, b) => weight (a ^^^ b) == 1)

def spans (path : List Nat) (i : Nat) (held : Bool) : List Nat :=
  let starts := (List.range path.length).filter fun t =>
    path[t]!.testBit i == held &&
    path[(t + path.length - 1) % path.length]!.testBit i != held
  starts.map fun t =>
    (((path ++ path).drop t).takeWhile fun v => v.testBit i == held).length

def withRepeats : List Nat :=
  [28,24,25,24,26,18,22,20,21,5,13,9,11,10,26,24,28,24,25,17,19,3,7,6,14,12]

def hasProfile (i : Nat) (held : Bool) : Bool :=
  spans tour i held == [3,7] || spans tour i held == [7,3]

set_option maxRecDepth 8192
set_option maxHeartbeats 2000000

theorem tourValid : tour.length = 20 ∧ interior.length = 20 ∧ covers tour = true := by decide
theorem tourIntervals :
    objects.all (fun i => hasProfile i false && hasProfile i true) = true := by
  decide

theorem shorterFlights :
    withRepeats.length = 26 ∧ covers withRepeats = true ∧
    objects.all (fun i => (spans withRepeats i false).all (· == 5)) = true := by
  decide

-- The same held set {4,5} requires different next catches on this walk.
theorem noNextFromHeldSet :
    ¬ ∃ nextState : Nat → Nat, ∀ edge ∈ cyclicEdges withRepeats,
      nextState edge.1 = edge.2 := by
  rintro ⟨predict, correct⟩
  have first : predict 24 = 25 := correct (24, 25) (by decide)
  have second : predict 24 = 26 := correct (24, 26) (by decide)
  exact (by decide : (25 : Nat) ≠ 26) (first.symm.trans second)

end Five

end HoldingTopology
