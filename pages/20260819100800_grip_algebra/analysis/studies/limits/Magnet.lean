import Flow

namespace Limits
noncomputable section

def pull (K I gap : ℝ) := K*I^2/gap^2

-- L081 | In the coil model, a positive target force determines one nonnegative equilibrium current at positive gap.
theorem L081 (K x W : ℝ) (hk : 0 < K) (hx : 0 < x) (hw : 0 < W) :
    ∃! I, 0 ≤ I ∧ pull K I x = W := by
  simp only [pull, div_eq_iff (by positivity : x^2 ≠ 0)]
  exact L065 K (W*x^2) hk (by positivity)

-- L082 | Current saturation cuts off support beyond a squared gap set by load.
theorem L082 (K I x W : ℝ) (hk : 0 < K) (hx : 0 < x) (hi : 0 ≤ I) :
    (∃ i, 0 ≤ i ∧ i ≤ I ∧ W ≤ pull K i x) ↔ W*x^2 ≤ K*I^2 := by
  unfold pull; simp only [le_div_iff₀ (by positivity : 0 < x^2)]
  constructor
  · rintro ⟨i,p,q,h⟩; exact h.trans (mul_le_mul_of_nonneg_left (by nlinarith) hk.le)
  · exact fun h => ⟨I,hi,le_rfl,h⟩

-- L083 | A larger gap at fixed nonzero current loses lift, so the open-loop equilibrium has a non-restoring force on that side.
theorem L083 (K I x y : ℝ) (hk : 0 < K) (hi : I ≠ 0) (hx : 0 < x) (h : x < y) :
    pull K I y < pull K I x := div_lt_div_of_pos_left (by positivity) (by positivity) (by nlinarith)

-- L084 | Scaling current with gap preserves lift and multiplies resistive heating by the square of the scale.
theorem L084 (K I x R a : ℝ) (ha : 0 < a) (hx : 0 < x) :
    pull K (a*I) (a*x) = pull K I x ∧ R*(a*I)^2 = a^2*(R*I^2) := by
  unfold pull; constructor
  · field_simp; ring
  · ring

-- L085 | Symmetric current ripple adds the pull at the ripple amplitude to mean lift even when the average current is unchanged.
theorem L085 (K I x d : ℝ) : (pull K (I+d) x + pull K (I-d) x)/2 - pull K I x =
    pull K d x := by unfold pull; ring

-- L086 | Reversing coil polarity alone cannot release an induced target under this square law.
theorem L086 (K I x : ℝ) : pull K (-I) x = pull K I x := by simp [pull]

-- L087 | A shared current cannot balance two unequal load-gap products with the same coil coefficient.
theorem L087 (K I x y W U : ℝ) (hx : 0 < x) (hy : 0 < y)
    (a : pull K I x = W) (b : pull K I y = U) : W*x^2 = U*y^2 := by
  unfold pull at *; rw [← a,← b]; field_simp

-- L088 | Two opposing coils biased equally convert differential current linearly to signed force at equal gaps.
theorem L088 (K I x d : ℝ) : pull K (I+d) x - pull K (I-d) x = 4*K*I*d/x^2 := by
  unfold pull; ring

-- L089 | For a fixed nonzero moment, the finite-difference force is blind to any common field offset and vanishes exactly for equal samples.
theorem L089 (m A B C h : ℝ) (hh : 0 < h) (hm : m ≠ 0) :
    m*((B+C)-(A+C))/h = m*(B-A)/h ∧ (m*((B+C)-(A+C))/h = 0 ↔ A = B) := by
  rw [add_sub_add_right_eq_sub]
  simp [hm,hh.ne',sub_eq_zero,eq_comm]

-- L090 | Reversing a permanent moment reverses its gradient force. Equal opposite moments cannot both balance equal positive weights in the same gradient.
theorem L090 (m G W : ℝ) (h : 0 < W) (p : m*G = W) : -m*G < W := by linarith

end
end Limits
