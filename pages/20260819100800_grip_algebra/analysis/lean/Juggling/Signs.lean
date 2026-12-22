import Juggling.Statistics

namespace HoldingTopology

theorem signWeight {n : Nat} (h : State n) :
    sign (List.ofFn h) = (decide (weight h < n), decide (0 < weight h)) := by
  apply Prod.ext <;> apply Bool.eq_iff_iff.mpr <;>
    simp [sign, List.mem_ofFn, hasHeld, hasFree]

theorem signMixed {n : Nat} (h : State n) :
    sign (List.ofFn h) = (true,true) ↔ Mixed h := by
  rw [signWeight, mixedInterior]
  simp [Interior, and_comm]

def disagreements (h : State 3) : Nat :=
  (h 0 != h 1).toNat + (h 0 != h 2).toNat + (h 1 != h 2).toNat

def mixedTick (h : State 3) : Nat :=
  if sign (List.ofFn h) = (true,true) then 1 else 0

theorem threePairs (h : State 3) : 2 * mixedTick h = disagreements h := by
  have explicit : List.ofFn h = [h 0,h 1,h 2] := by
    simp only [List.ofFn_succ, List.ofFn_zero]
    rfl
  unfold mixedTick disagreements
  rw [explicit]
  cases h 0 <;> cases h 1 <;> cases h 2 <;> decide

def duration (f : State 3 → Nat) (trace : List (Nat × State 3)) :=
  (trace.map fun (ticks,h) => ticks * f h).sum

theorem mixedDuration (trace : List (Nat × State 3)) :
    2 * duration mixedTick trace =
      duration disagreements trace := by
  induction trace with
  | nil => rfl
  | cons p tail ih =>
    obtain ⟨ticks,h⟩ := p
    simp only [duration, List.map_cons, List.sum_cons, Nat.mul_add] at *
    rw [ih, Nat.mul_left_comm 2 ticks, threePairs]

-- Each entry records whether the held count is even. Each step has equal weight.
def parityValue (even : Bool) : Int := if even then 1 else -1

def packetExcess (first : Bool) : List Bool → Int
  | [] => 0
  | next :: rest =>
    (if first = next then parityValue first else 0) + packetExcess next rest

private theorem pathBalance (first : Bool) (rest : List Bool) (last : Bool) :
    2 * packetExcess first (rest ++ [last]) =
      parityValue first + 2 * (rest.map parityValue).sum + parityValue last := by
  induction rest generalizing first with
  | nil => cases first <;> cases last <;> decide
  | cons next rest ih =>
    have step := ih next
    simp only [List.cons_append, packetExcess, List.map_cons, List.sum_cons]
    cases first <;> cases next <;> simp [parityValue] at step ⊢ <;> omega

theorem cyclicBalance (first : Bool) (rest : List Bool) :
    packetExcess first (rest ++ [first]) = ((first :: rest).map parityValue).sum := by
  have := pathBalance first rest first
  simp only [List.map_cons, List.sum_cons]
  omega

end HoldingTopology
