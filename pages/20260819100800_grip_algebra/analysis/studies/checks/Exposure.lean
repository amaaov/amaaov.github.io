import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace Grip.Exposure

abbrev Gap := ℝ × ℝ
def total (f : Gap → ℝ) (gs : List Gap) := (gs.map f).sum
def free (m : ℝ) (g : Gap) := (m+1)*g.1 + m*g.2
def margin (g : Gap) := min g.1 g.2
def cost (m : ℝ) (g : Gap) := (m+1)*max (g.1-g.2) 0 + m*max (g.2-g.1) 0

theorem clipped (m : ℝ) (gs : List Gap) :
    total (free m) gs = m * total (fun g => g.1 + g.2) gs + total Prod.fst gs := by
  induction gs with
  | nil => simp [total]
  | cons g gs ih =>
    simp only [total, List.map_cons, List.sum_cons, free] at *
    rw [ih]
    ring

theorem slack (m : ℝ) (gs : List Gap) :
    total (free m) gs - (2*m+1)*total margin gs = total (cost m) gs := by
  induction gs with
  | nil => simp [total]
  | cons g gs ih =>
    have step : free m g - (2*m+1)*margin g = cost m g := by
      unfold free margin cost
      rcases le_total g.1 g.2 with h|h
      · rw [min_eq_left h, max_eq_right (sub_nonpos.mpr h), max_eq_left (sub_nonneg.mpr h)]
        ring
      · rw [min_eq_right h, max_eq_left (sub_nonneg.mpr h), max_eq_right (sub_nonpos.mpr h)]
        ring
    simp only [total, List.map_cons, List.sum_cons] at *
    linarith

theorem zeroCost (m : ℝ) (hm : 0 < m) (gs : List Gap) :
    0 ≤ total (cost m) gs ∧ (total (cost m) gs = 0 ↔ ∀ g ∈ gs, g.1 = g.2) := by
  induction gs with
  | nil => simp [total]
  | cons g gs ih =>
    have u := mul_nonneg (show 0 ≤ m+1 by linarith) (le_max_right (g.1-g.2) 0)
    have v := mul_nonneg hm.le (le_max_right (g.2-g.1) 0)
    have pos : 0 ≤ cost m g := add_nonneg u v
    have eq : cost m g = 0 ↔ g.1 = g.2 := by
      unfold cost
      constructor
      · intro h
        have a := (mul_eq_zero.mp (show (m+1)*max (g.1-g.2) 0 = 0 by linarith)).resolve_left
          (by linarith)
        have b := (mul_eq_zero.mp (show m*max (g.2-g.1) 0 = 0 by linarith)).resolve_left hm.ne'
        linarith [le_max_left (g.1-g.2) 0, le_max_left (g.2-g.1) 0]
      · intro h
        simp [h]
    simp only [total, List.map_cons, List.sum_cons, List.forall_mem_cons] at *
    rw [← ih.2, ← eq]
    exact ⟨add_nonneg pos ih.1, ⟨fun h => ⟨by linarith [ih.1], by linarith [ih.1]⟩,
      fun h => by rw [h.1,h.2,add_zero]⟩⟩

-- Alternating widths a and m*a. A catch in the short gap looks back one
-- release, a catch in the long gap looks back 2m-1 releases.
theorem alternating (m a : ℝ) :
    (2*m+1)*(a/2) = m*a + a/2 ∧
    (2*m+1)*(m*a/2) = m*a + (m-1)*(m*a) + m*a/2 := by
  constructor <;> ring

end Grip.Exposure
#print axioms Grip.Exposure.clipped
#print axioms Grip.Exposure.slack
#print axioms Grip.Exposure.zeroCost
#print axioms Grip.Exposure.alternating
