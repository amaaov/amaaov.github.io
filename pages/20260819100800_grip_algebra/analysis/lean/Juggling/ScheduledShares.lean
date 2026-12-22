import Juggling.Signs
import Juggling.Switching

namespace Realization
open HoldingTopology

-- Each five crosses hands. The second release restores the original label and hand.
private def five (ball : Fin 3) (t d : Nat) : Action 3 Bool :=
  ⟨ball, ⟨t,5,decide (t%2 = 0),decide (t%2 = 1)⟩, d,false⟩

private def fives (gap d : Nat) :=
  [five 0 0 d, five 1 gap d, five 2 (2*gap) d,
   five 0 5 d, five 1 (5+gap) d, five 2 (5+2*gap) d]

private def handsFit {n : Nat} (period cap : Nat) (xs : List (Action n Bool)) (tick : Nat) : Bool :=
  [false,true].all fun hand =>
    (xs.filter fun x => x.toss.target == hand &&
      decide (flight 2 x ≤ elapsed (2*period) (2*x.toss.beat) tick) &&
      decide (elapsed (2*period) (2*x.toss.beat) tick < 2*x.toss.height)).length ≤ cap

private def profile (gap d : Nat) :=
  let states := (List.range 20).map (held 10 2 (fives gap d))
  ((List.finRange 3).map (fun i => (states.filter (fun h => h i)).length),
    (states.map mixedTick).sum)

set_option maxHeartbeats 1600000 in
theorem fivesSeparate :
    Recorded false 10 2 (fives 1 3) ∧ Recorded false 10 2 (fives 2 3) ∧
    replays 10 (fives 1 3) [5,5,5,0,0] = true ∧ replays 10 (fives 2 3) [5,0,5,0,5] = true ∧
    (List.range 20).all (handsFit 10 1 (fives 1 3)) = true ∧
    (List.range 20).all (handsFit 10 1 (fives 2 3)) = true ∧
    profile 1 3 = ([6,6,6],14) ∧ profile 2 3 = ([6,6,6],16) ∧
    profile 1 2 = ([4,4,4],12) ∧ profile 2 2 = ([4,4,4],12) := by
  unfold Recorded Fits Siteswap.Valid
  decide +kernel

private def selfPass (i : Fin 4) (t h : Nat) : Action 4 Bool :=
  let hand := decide (t%2 = 0)
  ⟨i, ⟨t,h,hand,hand⟩,3,false⟩

private def doubles (late : Bool) :=
  [selfPass 0 0 6, selfPass 1 0 4, selfPass 3 1 4, selfPass 1 4 4,
   selfPass 0 6 6, selfPass 3 5 4, selfPass 1 8 4, selfPass 3 9 4,
   selfPass 2 (if late then 5 else 1) 6, selfPass 2 (if late then 11 else 7) 6]

private def jointCounts (late : Bool) :=
  let states := (List.range 24).map (held 12 2 (doubles late))
  let groups := (vectors 4).filter (fun g => g.contains false)
  let joint := groups.map fun g =>
    (states.filter fun h => (List.finRange 4).all fun i => !g[i.val]! || h i).length
  let mixed := (states.filter fun h => decide (sign (List.ofFn h) = (true,true))).length
  (joint,mixed)

set_option maxHeartbeats 4000000 in
theorem doublesSeparate :
    Recorded false 12 2 (doubles false) ∧ Recorded false 12 2 (doubles true) ∧
    (List.range 24).all (handsFit 12 2 (doubles false)) = true ∧
    (List.range 24).all (handsFit 12 2 (doubles true)) = true ∧
    (jointCounts false).1 = (jointCounts true).1 ∧
    (jointCounts false).2 = 17 ∧ (jointCounts true).2 = 19 := by
  unfold Recorded Fits Siteswap.Valid
  decide +kernel

end Realization
