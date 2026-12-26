import Std

namespace HoldingTopology.Deadlines

-- A task has c occurrences per q slots. At a fixed occurrence, distance l
-- measures the time to the l-th following occurrence. For a/b > 0,
-- distance l ≤ ceil(l*a/b) iff b * (distance l - 1) < l*a.
theorem finitePeriod (a b c q : Nat) (hc : 0 < c) (rate : b*q ≤ c*a)
    (distance : Nat → Nat) (positive : ∀ l, 0 < l → 0 < distance l)
    (shift : ∀ l, distance (l+c) = distance l + q) :
    (∀ l, 0 < l → b * (distance l - 1) < l*a) ↔
    (∀ l, 0 < l → l ≤ c → b * (distance l - 1) < l*a) := by
  refine ⟨fun h l hl _ => h l hl, ?_⟩
  intro small l
  induction l using Nat.strongRecOn with
  | ind l ih =>
    intro hl
    by_cases h : l ≤ c
    · exact small l hl h
    · have step := ih (l-c) (by omega) (by omega)
      have pos := positive (l-c) (by omega)
      have eq : distance l - 1 = distance (l-c) - 1 + q := by
        have r := shift (l-c)
        rw [Nat.sub_add_cancel (by omega : c ≤ l)] at r
        omega
      rw [eq, Nat.mul_add]
      have r := Nat.add_lt_add_of_lt_of_le step rate
      rwa [← Nat.add_mul, Nat.sub_add_cancel (by omega : c ≤ l)] at r

-- A window straddles the forced idle day. Ages can be truncated at the
-- boundary of the observed word, including when a task never appeared.
theorem crossing (d left right : Nat) :
    (∀ x ≤ left, ∀ y ≤ right, x+1+y < d) ↔ left+right+1 < d := by
  constructor
  · intro h
    have := h left (by omega) right (by omega)
    omega
  · intros; omega

theorem uncross (d a b x y : Nat) (ha : a ≤ b) (hx : x ≤ y)
    (v : b+y+1 < d) : a+y+1 < d ∧ b+x+1 < d := by
  omega

theorem deficit :
    42 * (12579840/6 + 4*(12579840/7) + 12579840/13 + 12579840/27 +
      12579840/35 + 12579840/3072) + 42 = 37 * 12579840 := by decide

-- Earliest times with arbitrary release windows and a different recovery
-- interval before each action. Only the current lower bound is needed.
def earliest (lo sep : Nat → Nat) : Nat → Nat
  | 0 => lo 0
  | i+1 => max (lo (i+1)) (earliest lo sep i + sep i)

def Fits (lo hi sep : Nat → Nat) (n : Nat) (t : Nat → Nat) :=
  (∀ i < n, lo i ≤ t i ∧ t i ≤ hi i) ∧ (∀ i, i+1 < n → t i + sep i ≤ t (i+1))

theorem least (lo hi sep : Nat → Nat) (n : Nat) (t : Nat → Nat) (h : Fits lo hi sep n t) :
    ∀ i < n, earliest lo sep i ≤ t i := by
  intro i
  induction i with
  | zero => exact fun hm => (h.1 0 hm).1
  | succ i ih =>
    intro hm
    rw [earliest]
    exact Nat.max_le.mpr ⟨(h.1 _ hm).1, (Nat.le_trans
      (Nat.add_le_add_right (ih (by omega)) _) (h.2 i hm))⟩

theorem online (lo hi sep : Nat → Nat) (n : Nat) :
    (∃ t, Fits lo hi sep n t) ↔ ∀ i < n, earliest lo sep i ≤ hi i := by
  constructor
  · rintro ⟨t,h⟩ i hm
    exact Nat.le_trans (least _ _ _ _ t h i hm) (h.1 i hm).2
  · intro h
    refine ⟨earliest lo sep, fun i hm => ⟨?_, h i hm⟩, ?_⟩
    · cases i <;> simp [earliest, Nat.le_max_left]
    · intro i _
      rw [earliest]
      exact Nat.le_max_right _ _

end HoldingTopology.Deadlines
