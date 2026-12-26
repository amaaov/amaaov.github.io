import Juggling.Criteria
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace HoldingTopology.Criteria
open Reading
noncomputable section

-- In [0,T), the first mechanism holds up to release r, the second from j.
theorem unbroken {r j T : ℝ} (hr : 0 ≤ r) (hj : j ≤ T) :
    (∀ t : ℝ, 0 ≤ t → t < T → t < r ∨ j ≤ t) ↔ j ≤ r := by
  constructor
  · intro h
    by_contra hn
    exact (h r hr (lt_of_lt_of_le (lt_of_not_ge hn) hj)).elim (lt_irrefl _) hn
  · intro h t _ _
    exact (lt_or_ge t r).imp_right (le_trans h)

-- For a fixed integer advance, the same subset of the extra beat qualifies
-- on both objects. Its duration is x. The remaining 1-x uses the narrow rule.
def weighted (s : Nat) (x : ℝ) :=
  (1-x) * mixedBeats five false s + x * mixedBeats five true s

theorem crossover (x : ℝ) :
    weighted 1 x = 2 + 2*x ∧ weighted 2 x = 4 - 2*x ∧
    (weighted 1 x > weighted 2 x ↔ 1/2 < x) ∧
    (weighted 1 x = weighted 2 x ↔ x = 1/2) := by
  have h1 := reversal.2.1
  have h2 := reversal.2.2
  simp only [Prod.mk.injEq] at h1 h2
  unfold weighted
  rw [h1.1, h1.2, h2.1, h2.2]
  norm_num
  constructor
  · ring
  constructor
  · ring
  constructor <;> constructor <;> intro <;> linarith

-- A fractional advance crosses the next slot for the final fraction of each beat.
def advance (w : List Reading) (b : Bool) (s : Nat) (u : ℝ) :=
  (1-u) * mixedBeats w b s + u * mixedBeats w b (s+1)

-- Below four beats one trace is constant or both distance profiles coincide.
def flatOrSame (w : List Reading) :=
  let slots := List.range (w.length+1)
  (slots.all fun i => mixedBeats w false i == 0) ||
  (slots.all fun i => mixedBeats w true i == 0) ||
  slots.all fun i => mixedBeats w false i == mixedBeats w true i

private theorem shortProfiles (w : List Reading) (h : w.length < 4) :
    flatOrSame w = true := by
  match w with
  | [] => decide
  | [a] => cases a <;> decide +kernel
  | [a,b] => cases a <;> cases b <;> decide +kernel
  | [a,b,c] => cases a <;> cases b <;> cases c <;> decide +kernel
  | _::_::_::_::_ => simp at h; omega

theorem fractionalShortest (w : List Reading) {s t : Nat} {u v : ℝ}
    (hs : s < w.length) (ht : t < w.length)
    (narrow : advance w false s u > advance w false t v)
    (broad : advance w true s u < advance w true t v) : 4 ≤ w.length := by
  by_contra hn
  have h := shortProfiles w (by omega)
  simp only [flatOrSame, Bool.or_eq_true, List.all_eq_true, List.mem_range, beq_iff_eq] at h
  unfold advance at narrow broad
  rcases h with (h|h)|h
  · simp [h s (by omega), h t (by omega), h (s+1) (by omega), h (t+1) (by omega)] at narrow
  · simp [h s (by omega), h t (by omega), h (s+1) (by omega), h (t+1) (by omega)] at broad
  · rw [h s (by omega), h t (by omega), h (s+1) (by omega), h (t+1) (by omega)] at narrow
    exact (not_lt.mpr narrow.le) broad

theorem fractional :
    let w := [grip, extra, grip, free]
    advance w false 0 (3/4) > advance w false 2 0 ∧
    advance w true 0 (3/4) < advance w true 2 0 := by
  have h : let w := [grip, extra, grip, free]
           (mixedBeats w false 0, mixedBeats w false 1, mixedBeats w false 2,
            mixedBeats w true 0, mixedBeats w true 1, mixedBeats w true 2) =
           (0, 4, 0, 0, 2, 2) := by decide +kernel
  simp only [Prod.mk.injEq] at h
  simp only [advance, h.1, h.2.1, h.2.2.1, h.2.2.2.1, h.2.2.2.2.1, h.2.2.2.2.2,
    Nat.zero_add]
  norm_num

end
end HoldingTopology.Criteria
#print axioms HoldingTopology.Criteria.unbroken
#print axioms HoldingTopology.Criteria.crossover
#print axioms HoldingTopology.Criteria.fractional
#print axioms HoldingTopology.Criteria.fractionalShortest
