import Lease
import Motion

namespace Limits
noncomputable section

-- L101 | An uncontrolled interval can disappear between two held samples, even if both samples are exact.
theorem L101 (n : ℕ) (h : 2 ≤ n) : ∃ f : ℕ → Frame,
    engaged (f 0) = true ∧ engaged (f n) = true ∧ returned (fun i => f (i+1)) (n-1) := by
  refine ⟨fun i => ⟨decide (i = 0 ∨ n ≤ i),false,false⟩,by simp [engaged],by simp [engaged],
    n-1, by omega, le_rfl, ?_, ?_⟩
  · simp [engaged]; omega
  · intro j hj; simp [free,engaged]; omega

-- L102 | A half-open release at least one sample period long contains a sample for every phase of a periodic integer clock.
theorem L102 (a h : ℕ) (hh : 0 < h) : ∃ k, a ≤ k*h ∧ k*h < a+h := by
  by_cases q : a%h = 0
  · refine ⟨a/h,?_⟩; have := Nat.mod_add_div a h; rw [Nat.mul_comm]; omega
  · refine ⟨a/h+1,?_⟩
    rw [Nat.add_mul,one_mul,Nat.mul_comm (a/h)]
    have := Nat.mod_add_div a h; have := Nat.mod_lt a hh; omega

-- L103 | A linear interpolation of a ballistic step underestimates midpoint height by g times step squared over eight.
theorem L103 (y v g h : ℝ) :
    Grip.altitude y v g (h/2) - (y+Grip.altitude y v g h)/2 = g*h^2/8 := by
  unfold Grip.altitude; ring

-- L104 | Two half explicit Euler steps halve the one-step vertical position error under uniform acceleration.
theorem L104 (y v g h : ℝ) :
    y+v*h/2+(v-g*h/2)*h/2-Grip.altitude y v g h =
      (y+v*h-Grip.altitude y v g h)/2 := by unfold Grip.altitude; ring

-- L105 | A stable linear drag mode contracts in an explicit Euler step exactly for step times decay rate strictly between zero and two.
theorem L105 (k h : ℝ) : |1-h*k| < 1 ↔ 0 < h*k ∧ h*k < 2 := by
  rw [abs_lt]; constructor <;> rintro ⟨a,b⟩ <;> constructor <;> linarith

-- L106 | Backward Euler preserves sign and strictly shrinks a positive speed for any positive drag step.
theorem L106 (v k h : ℝ) (hv : 0 < v) (hp : 0 < h*k) :
    0 < v/(1+h*k) ∧ v/(1+h*k) < v := by
  have p : 0 < 1+h*k := by linarith
  exact ⟨div_pos hv p, (div_lt_iff₀ p).mpr (by nlinarith [mul_pos hv hp])⟩

-- L107 | A positive timing error at each beat can still accumulate beyond the catch window for constant clock bias.
theorem L107 (e W : ℝ) (he : 0 < e) : ∃ n : ℕ, W < n*e := by
  obtain ⟨n,h⟩ := exists_nat_gt (W/e)
  exact ⟨n,(div_lt_iff₀ he).mp h⟩

-- L108 | For a scalar impact map with independent bounded disturbance, exact invariance of a symmetric error band needs contraction reserve.
theorem L108 (r e W : ℝ) (he : 0 ≤ e) (hw : 0 ≤ W) :
    (∀ x d, |x| ≤ W → |d| ≤ e → |r*x+d| ≤ W) ↔ |r| * W+e ≤ W := by
  constructor
  · intro h
    rcases le_total 0 r with p|p
    · rw [abs_of_nonneg p]; exact (abs_le.mp (h W e (le_of_eq (abs_of_nonneg hw)) (le_of_eq (abs_of_nonneg he)))).2
    · rw [abs_of_nonpos p,neg_mul,← mul_neg]
      exact (abs_le.mp (h (-W) e (by simp [abs_of_nonneg hw]) (by simp [abs_of_nonneg he]))).2
  · intro h x d hx hd
    apply (abs_add_le _ _).trans
    rw [abs_mul]
    exact (add_le_add (mul_le_mul_of_nonneg_left hx (abs_nonneg r)) hd).trans h

-- L109 | If the signed clearance at both samples exceeds half the step times a Lipschitz bound, an unseen collision is impossible.
theorem L109 (a b x t h V : ℝ) (p : V*h/2 < a) (q : V*h/2 < b)
    (u : a-x ≤ V*t) (v : b-x ≤ V*(h-t)) : 0 < x := by linarith

-- L110 | Two ordered events remain strictly ordered for every independently bounded timestamp error iff their separation exceeds twice the bound.
theorem L110 (a b e : ℝ) (he : 0 ≤ e) :
    (∀ x y, |x| ≤ e → |y| ≤ e → a+x < b+y) ↔ 2*e < b-a := by
  constructor
  · intro h; linarith [h e (-e) (by simp [abs_of_nonneg he]) (by simp [abs_of_nonneg he])]
  · intro h x y p q; linarith [(abs_le.mp p).2,(abs_le.mp q).1]

end
end Limits
