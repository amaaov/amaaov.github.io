import Std

/- A release is at tick 0 and the next release at tick w.
   The k catches have a fixed order. The first permitted tick is lo. -/
namespace HoldingTopology.OpeningClock

def Place (w lo k : Nat) (t : Nat → Nat) :=
  ∀ i < k, lo ≤ t i ∧ t i < w ∧ ∀ j < i, t j < t i

theorem earliest (w lo k : Nat) (t : Nat → Nat) (h : Place w lo k t) :
    ∀ i < k, lo + i ≤ t i := by
  intro i
  induction i with
  | zero => intro hi; exact (h 0 hi).1
  | succ i ih =>
    intro hi
    have := (h _ hi).2.2 i (by omega)
    specialize ih (by omega)
    omega

theorem room (w lo k : Nat) :
    (∃ t, Place w lo k t) ↔ k = 0 ∨ lo + k ≤ w := by
  constructor
  · rintro ⟨t,h⟩
    by_cases hz : k = 0
    · exact Or.inl hz
    · have a := earliest w lo k t h (k-1) (by omega)
      have b := (h (k-1) (by omega)).2.1
      omega
  · intro h
    exact ⟨fun i => lo+i, fun i hi => ⟨by dsimp; omega, by dsimp; omega, fun j hj => by dsimp; omega⟩⟩

-- A request of zero stands for an unconstrained gap.
def catches (a b : Bool) := 1 - a.toNat + b.toNat

def fits (w request : Nat) (a b : Bool) :=
  catches a b < w ∧ (request = 0 ∨ (a = false ∧ request + catches a b ≤ w))

theorem localRule {w : Nat} (hw : 0 < w) (request : Nat) (a b : Bool) :
    fits w request a b ↔ (request = 0 ∨ a = false) ∧
      ∃ t, Place w (max 1 request) (catches a b) t := by
  rw [room]
  cases a <;> cases b <;> simp [fits, catches, Bool.toNat] <;> omega

-- With no extra timing constraints, a feasible nonempty catch list can always
-- start at tick one. The ability to reserve longer never forces a longer gap.
theorem guaranteed (w k request : Nat) (hk : 0 < k) (hw : k < w) :
    (∀ t, Place w 1 k t → request ≤ t 0) ↔ request ≤ 1 := by
  constructor
  · intro all
    exact all (fun i => 1+i) (fun i hi => ⟨by dsimp; omega, by dsimp; omega, fun j hj => by dsimp; omega⟩)
  · intro hr t ht
    exact Nat.le_trans hr (ht 0 hk).1

end HoldingTopology.OpeningClock
