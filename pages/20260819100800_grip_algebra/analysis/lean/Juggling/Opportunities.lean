import Std

namespace HoldingTopology.Opportunities

-- Time to next release, viewed after events. True means the ball is held.
def pending (d w : Nat) : Bool × Nat :=
  if w ≤ d then (true, w) else (false, w - d)

theorem decode (d w : Nat) :
    (if (pending d w).1 then (pending d w).2 else (pending d w).2 + d) = w := by
  by_cases h : w ≤ d <;> simp [pending, h] <;> omega

theorem sameEvent (d w v : Nat) : pending d w = pending d v ↔ w = v := by
  constructor
  · intro h
    have e := decode d w
    rw [h, decode] at e
    exact e.symm
  · rintro rfl
    rfl

-- All durations in one integer subdivision of a tick. The two
-- changing empty gaps have lengths (a,b) and (a+d,b-d).
theorem advantage (a b d u : Nat) (room : a + 2*d ≤ b) :
    (a-u) + (b-u) = (a+d-u) + (b-d-u) + min d (min (u-a) (b-u)) := by
  omega

theorem rescue (a b c d g : Nat) :
    (∃ x y, a ≤ x ∧ x ≤ b ∧ c ≤ y ∧ y ≤ d ∧ x + g ≤ y) ↔
      a ≤ b ∧ c ≤ d ∧ a + g ≤ d := by
  constructor
  · rintro ⟨x, y, h, k, l, m, n⟩
    omega
  · rintro ⟨h, k, l⟩
    exact ⟨a, d, Nat.le_refl _, h, k, Nat.le_refl _, l⟩

-- Alternating grips leave some object free at every instant.
-- No single object remains free for the whole interval.
theorem rotatingWitness :
    (∀ t : Bool, ∃ i : Bool, i ≠ t) ∧ ¬ (∃ i : Bool, ∀ t : Bool, i ≠ t) := by
  constructor
  · intro t
    exact ⟨!t, by cases t <;> decide⟩
  · rintro ⟨i, h⟩
    exact h i rfl

end HoldingTopology.Opportunities
