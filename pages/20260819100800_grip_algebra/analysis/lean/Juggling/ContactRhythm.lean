import Std

namespace HoldingTopology.ContactRhythm

-- For k positive, the onset at index i is floor(i*n/k).
theorem floorWindow (i j n k b : Nat) (hk : 0 < k) (budget : j*n ≤ b*k) :
    (i+j)*n/k ≤ i*n/k + b := by
  have residual := (Nat.div_lt_iff_lt_mul hk).mp (Nat.lt_succ_self (i*n/k))
  rw [Nat.succ_mul] at residual
  apply Nat.le_of_lt_succ
  rw [Nat.div_lt_iff_lt_mul hk, Nat.succ_mul, Nat.add_mul, Nat.add_mul]
  omega

-- At least one of the k spans must reach the ceiling of their mean.
theorem necessary (widths : List Nat) (j n b : Nat)
    (total : widths.sum = j*n) (bound : ∀ x ∈ widths, x ≤ b) :
    j*n ≤ widths.length*b := by
  rw [← total]
  clear total
  induction widths with
  | nil => simp
  | cons a xs ih =>
    have h := ih (fun x hx => bound x (by simp [hx]))
    have ha := bound a (by simp)
    simp only [List.sum_cons, List.length_cons, Nat.succ_mul]
    omega

-- u is the calibrated unit and e is the absolute error for a one-unit
-- duration. Relative error is e/u and endpoints are inclusive.
theorem spaceBands (u e : Nat) (h : e ≤ u) :
    (u+e < 3*(u-e) ∧ 3*(u+e) < 7*(u-e)) ↔ 5*e < 2*u := by
  omega

theorem markBands (u e : Nat) (h : e ≤ u) :
    (u+e < 3*(u-e)) ↔ 2*e < u := by
  omega

-- For two fixed labels, n00 counts free pairs (alpha).
theorem duty (n00 n01 n10 n11 n k : Nat) (total : n00+n01+n10+n11 = n)
    (left : n10+n11 = k) (right : n01+n11 = k) : n00+2*k = n+n11 := by
  omega

-- Four gaps, with any one onset omitted. Each opposite pair of
-- adjacent sums partitions the cycle.
theorem fourGaps (a b c d limit : Nat)
    (first : a+b ≤ limit) (second : b+c ≤ limit)
    (third : c+d ≤ limit) (fourth : d+a ≤ limit) :
    a+b+c+d ≤ 2*limit ∧ (a+b+c+d = 2*limit → a = c ∧ b = d) := by
  omega

end HoldingTopology.ContactRhythm
