import Mathlib.Analysis.SpecificLimits.Normed
import Mathlib.Tactic.Linarith
import Mathlib.Data.Real.Basic

/- A descending queue contains absolute targets. On a backwards step append
the current slot (smaller than every target), then remove the requested rank. -/
namespace ReverseQueue
def run : List (ℕ × ℤ) → List ℤ → List ℤ
  | [], q => q
  | (r,i)::rest, q => run rest ((q ++ [i]).eraseIdx r)

theorem flush (code : List (ℕ × ℤ)) (a b suffix : List ℤ)
    (len : a.length = b.length)
    (zeros : a.length ≤ code.countP (fun p => p.1 == 0)) :
    run code (a ++ suffix) = run code (b ++ suffix) := by
  induction code generalizing a b suffix with
  | nil => simp at zeros; subst a; have hb : b = [] := List.length_eq_zero_iff.mp len.symm; rw [hb]
  | cons p rest ih =>
    obtain ⟨r,i⟩ := p
    simp only [run, List.append_assoc]
    simp only [List.countP_cons, beq_iff_eq] at zeros
    by_cases h : r < a.length
    · rw [List.eraseIdx_append_of_lt_length h,
        List.eraseIdx_append_of_lt_length (show r < b.length by omega)]
      apply ih
      · simp only [List.length_eraseIdx, len]
      simp only [List.length_eraseIdx, if_pos h]
      split at zeros <;> omega
    · rw [List.eraseIdx_append_of_length_le (show a.length ≤ r by omega),
        List.eraseIdx_append_of_length_le (show b.length ≤ r by omega), ← len]
      apply ih _ _ _ len
      split at zeros <;> omega
end ReverseQueue

namespace Packets
-- Each pair records whether a beat contains any release and any capture.
def splitCount (xs : List (Bool × Bool)) :=
  (xs.map fun p => p.1.toNat + p.2.toNat).sum

theorem loss (xs : List (Bool × Bool)) :
    splitCount xs = xs.countP (fun p => p.1 || p.2) + xs.countP (fun p => p.1 && p.2) := by
  induction xs with
  | nil => rfl
  | cons p xs ih =>
    obtain ⟨a,b⟩ := p
    cases a <;> cases b <;> simp [splitCount] at * <;> omega
end Packets

namespace Clocks
def close (x y e : ℝ) := -e ≤ x-y ∧ x-y ≤ e

-- Shared readings have independent absolute error e. Start offsets are free.
theorem indistinguishable (a b e : ℝ) (N : ℕ) :
    (∃ (s t : ℝ) (x : ℕ → ℝ), ∀ i ≤ N,
      close (x i) (s+i*a) e ∧ close (x i) (t+i*b) e) ↔
    -(4*e) ≤ N*(a-b) ∧ N*(a-b) ≤ 4*e := by
  constructor
  · rintro ⟨s,t,x,h⟩
    obtain ⟨⟨a₀,b₀⟩,⟨c₀,d₀⟩⟩ := h 0 (Nat.zero_le _)
    obtain ⟨⟨a₁,b₁⟩,⟨c₁,d₁⟩⟩ := h N (le_refl _)
    simp only [Nat.cast_zero,zero_mul] at *
    constructor <;> linarith
  · rintro ⟨l,u⟩
    refine ⟨0,N*(a-b)/2,fun i => (i*a + (N*(a-b)/2 + i*b))/2,?_⟩
    intro i hi
    have le : (i : ℝ) ≤ N := by exact_mod_cast hi
    have pos : (0 : ℝ) ≤ i := Nat.cast_nonneg _
    rcases le_total a b with h|h
    · have h₁ := mul_le_mul_of_nonneg_right le (sub_nonneg.mpr h)
      have h₂ := mul_nonneg pos (sub_nonneg.mpr h)
      unfold close; constructor <;> constructor <;> linarith
    · have h₁ := mul_le_mul_of_nonneg_right le (sub_nonneg.mpr h)
      have h₂ := mul_nonneg pos (sub_nonneg.mpr h)
      unfold close; constructor <;> constructor <;> linarith
end Clocks
#print axioms ReverseQueue.flush
#print axioms Packets.loss
#print axioms Clocks.indistinguishable

namespace Ranks
-- Sign relative to the first rank k+1, on n+1 coordinates.
theorem cancel (n k m : ℕ) :
    (∑ i ∈ Finset.range m, (-1 : ℤ)^i * (n+1).choose (k+i+1)) =
    (n.choose k : ℤ) - (-1 : ℤ)^m * n.choose (k+m) := by
  induction m with
  | zero => simp
  | succ m ih =>
    rw [Finset.sum_range_succ, ih, Nat.choose_succ_succ, Nat.cast_add, pow_succ,
      ← Nat.add_assoc k m 1]
    ring

theorem imbalance (n k m : ℕ) (size : n = k+k+(2*m+1)) :
    (∑ i ∈ Finset.range (2*m+1), (-1 : ℤ)^i * (n+1).choose (k+i+1)) =
    2 * (n.choose k : ℤ) := by
  rw [cancel, pow_succ, pow_mul, neg_one_sq, one_pow,
    show k+(2*m+1) = n-k by omega, Nat.choose_symm (show k ≤ n by omega)]
  ring
end Ranks

namespace Clocks
def folded (d z : ℝ) := max 0 (d-z) + max 0 (d+z-1)

theorem decreasing {d x y : ℝ} (le : x ≤ y) (bound : y ≤ 1/2) :
    folded d y ≤ folded d x := by
  unfold folded
  simp only [max_def]
  split_ifs <;> linarith

theorem bias {p q r s : ℝ} (hp : 0 < p) (hq : 0 < q)
    (hr : 0 ≤ r) (hr' : r < 1) (hs : 0 ≤ s) (hs' : s < 1)
    (nonzero : 0 < r ∨ 0 < s) :
    let b := (r*(1-r)/p+s*(1-s)/q)/(2*(p+q))
    0 < b ∧ b ≤ 1/(8*p*q) := by
  have t : 0 < 2*(p+q) := by linarith
  constructor
  · apply div_pos _ t
    rcases nonzero with h|h
    · exact add_pos_of_pos_of_nonneg (div_pos (mul_pos h (by linarith)) hp)
        (div_nonneg (mul_nonneg hs (by linarith)) hq.le)
    exact add_pos_of_nonneg_of_pos (div_nonneg (mul_nonneg hr (by linarith)) hp.le)
      (div_pos (mul_pos h (by linarith)) hq)
  · calc
      _ ≤ ((1/4)/p+(1/4)/q)/(2*(p+q)) := by
        apply div_le_div_of_nonneg_right _ t.le
        exact add_le_add (div_le_div_of_nonneg_right (by nlinarith [sq_nonneg (r-1/2)]) hp.le)
          (div_le_div_of_nonneg_right (by nlinarith [sq_nonneg (s-1/2)]) hq.le)
      _ = _ := by
        have h : 0 < p+q := by linarith
        field_simp
        ring
end Clocks
#print axioms Ranks.imbalance
#print axioms Clocks.decreasing
#print axioms Clocks.bias
