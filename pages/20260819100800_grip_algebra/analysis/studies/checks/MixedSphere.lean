import Mathlib.Topology.Order.Lattice
import Mathlib.Analysis.SpecialFunctions.Pow.Real
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith

/- The Euclidean sphere in the coordinate hyperplane x 0 = 0. -/
namespace Mixed
noncomputable section
open Finset
variable {n : ℕ} [NeZero n]
abbrev V (n : ℕ) := Fin n → ℝ
def lo (x : V n) := univ.inf' univ_nonempty x
def hi (x : V n) := univ.sup' univ_nonempty x
def radius (x : V n) := Real.sqrt (∑ i, (x i - x 0)^2)
abbrev Faces (m : ℕ) [NeZero m] := {x : V m // lo x = 0 ∧ hi x = 1}
abbrev Sphere (m : ℕ) [NeZero m] := {x : V m // x 0 = 0 ∧ radius x = 1}
def scale (x : V n) (a b : ℝ) : V n := fun i => (x i - a)/b

lemma bounds (x : V n) (i : Fin n) : lo x ≤ x i ∧ x i ≤ hi x :=
  ⟨inf'_le x (mem_univ i), le_sup' x (mem_univ i)⟩

lemma endpoints (x : V n) (a b : ℝ) (hb : 0 < b) :
    lo (scale x a b) = (lo x - a)/b ∧ hi (scale x a b) = (hi x - a)/b := by
  obtain ⟨i, _, hi'⟩ := exists_mem_eq_inf' (@univ_nonempty (Fin n) _ _) x
  obtain ⟨j, _, hj⟩ := exists_mem_eq_sup' (@univ_nonempty (Fin n) _ _) x
  constructor
  · apply le_antisymm
    · unfold lo; rw [hi']; exact (bounds _ i).1
    exact le_inf' _ _ fun k _ => div_le_div_of_nonneg_right
      (sub_le_sub_right (bounds x k).1 _) hb.le
  · apply le_antisymm
    · exact sup'_le _ _ fun k _ => div_le_div_of_nonneg_right
        (sub_le_sub_right (bounds x k).2 _) hb.le
    unfold hi; rw [hj]; exact (bounds (scale x a b) j).2

lemma rescale (x : V n) (a b : ℝ) (hb : 0 < b) :
    radius (scale x a b) = radius x / b := by
  unfold radius scale
  simp_rw [← sub_div, sub_sub_sub_cancel_right, div_pow]
  rw [show (∑ i, (x i - x 0)^2 / b^2) = (∑ i, (x i - x 0)^2) / b^2 by simp [div_eq_mul_inv, sum_mul], Real.sqrt_div (sum_nonneg fun i _ => sq_nonneg _), Real.sqrt_sq hb.le]

lemma positive (x : V n) (h : lo x < hi x) : 0 < radius x := by
  have ex : ∃ i, x i ≠ x 0 := by
    by_contra! e
    obtain ⟨i, _, a⟩ := exists_mem_eq_inf' (@univ_nonempty (Fin n) _ _) x
    obtain ⟨j, _, b⟩ := exists_mem_eq_sup' (@univ_nonempty (Fin n) _ _) x
    unfold lo hi at h
    rw [a, b, e i, e j] at h
    exact lt_irrefl _ h
  obtain ⟨i, ne⟩ := ex
  exact Real.sqrt_pos.mpr (sum_pos' (fun j _ => sq_nonneg _) ⟨i, mem_univ i,
    sq_pos_of_ne_zero (sub_ne_zero.mpr ne)⟩)

lemma spread (y : Sphere n) : 0 < hi y.val - lo y.val := by
  by_contra! h
  have e (i : Fin n) : y.val i = y.val 0 := by
    linarith [(bounds y.val i).1, (bounds y.val i).2, (bounds y.val 0).1, (bounds y.val 0).2]
  have zero : radius y.val = 0 := by simp [radius, e]
  exact zero_ne_one (zero.symm.trans y.property.2)

lemma pos (x : Faces n) : 0 < radius x.val :=
  positive _ (by rw [x.property.1, x.property.2]; exact zero_lt_one)

def outward (x : Faces n) : Sphere n :=
  ⟨scale x.val (x.val 0) (radius x.val), by
    exact ⟨by simp [scale], (rescale _ _ _ (pos x)).trans (div_self (pos x).ne')⟩⟩

def inward (y : Sphere n) : Faces n :=
  ⟨scale y.val (lo y.val) (hi y.val - lo y.val), by
    obtain ⟨a,b⟩ := endpoints y.val (lo y.val) _ (spread y)
    exact ⟨by simpa using a, b.trans (div_self (spread y).ne')⟩⟩

def homeo (n : ℕ) [NeZero n] : Faces n ≃ₜ Sphere n where
  toFun := outward
  invFun := inward
  left_inv x := by
    ext i
    obtain ⟨a,b⟩ := endpoints x.val (x.val 0) _ (pos x)
    simp only [inward, outward, a, b, x.property.1, x.property.2, scale, ← sub_div,
      sub_sub_sub_cancel_right, sub_zero, div_div_div_cancel_right₀ (pos x).ne', div_one]
  right_inv y := by
    ext i
    simp only [inward, outward, rescale _ _ _ (spread y), y.property.2, scale,
      ← sub_div, sub_sub_sub_cancel_right, y.property.1, sub_zero,
      div_div_div_cancel_right₀ (spread y).ne', div_one]
  continuous_toFun := by
    have c (i : Fin n) : Continuous fun x : Faces n => x.val i :=
      (continuous_apply i).comp continuous_subtype_val
    have r : Continuous fun x : Faces n => radius x.val :=
      (continuous_finset_sum _ fun i _ => ((c i).sub (c 0)).pow 2).sqrt
    exact (continuous_pi fun i => ((c i).sub (c 0)).div r fun x => (pos x).ne').subtype_mk _
  continuous_invFun := by
    have c (i : Fin n) : Continuous fun y : Sphere n => y.val i :=
      (continuous_apply i).comp continuous_subtype_val
    have a : Continuous fun y : Sphere n => lo y.val :=
      Continuous.finset_inf'_apply univ_nonempty fun i _ => c i
    have b : Continuous fun y : Sphere n => hi y.val :=
      Continuous.finset_sup'_apply univ_nonempty fun i _ => c i
    exact (continuous_pi fun i => ((c i).sub a).div (b.sub a) fun y =>
      (spread y).ne').subtype_mk _
end
end Mixed
#print axioms Mixed.homeo
