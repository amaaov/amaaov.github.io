import Motion
import Material

namespace Limits
noncomputable section

-- L031 | For alternating catches, the minimum beat spacing is half the sum of dwell, latency and distance divided by the speed cap.
theorem L031 (b r d L v : ℝ) (hv : 0 < v) :
    L ≤ v*(2*b-d-r) ↔ (d+r+L/v)/2 ≤ b := by
  rw [← div_le_iff₀' hv]; constructor <;> intro <;> linarith

-- L032 | A prescribed reach fails at every speed if reaction consumes the full available window.
theorem L032 (T r L : ℝ) (hr : T ≤ r) (hl : 0 < L) :
    ¬ ∃ v, 0 ≤ v ∧ L ≤ v*(T-r) := by
  rintro ⟨v,hv,h⟩; linarith [mul_nonpos_of_nonneg_of_nonpos hv (sub_nonpos.mpr hr)]

-- L033 | Equal acceleration and braking with a coast phase cannot beat the triangular profile at fixed duration without a speed cap.
theorem L033 (a T t : ℝ) (ha : 0 ≤ a) : a*t*(T-t) ≤ a*T^2/4 := by
  nlinarith [mul_nonneg ha (sq_nonneg (T-2*t))]

-- L034 | In the speed-limited regime cruising at the cap is optimal among symmetric trapezoids.
theorem L034 (a T v t : ℝ) (ha : 0 < a) (hv : 2*v ≤ a*T) (h : a*t ≤ v) :
    a*t*(T-t) ≤ v*(T-v/a) := by
  have p := mul_nonneg (sub_nonneg.mpr h) (by linarith : 0 ≤ a*T-v-a*t)
  apply le_of_mul_le_mul_left _ ha
  field_simp; nlinarith

-- L035 | A 230 ms reference closure centred asymmetrically on impact leaves only 30 ms between consecutive equal closures on one actuator at a 260 ms beat.
theorem L035 (pre post : ℝ) (h : pre+post = 230) :
    (260-pre)-post = 30 ∧ (2*260-pre)-post = 290 := by constructor <;> linarith

-- L036 | Using 91 ms as a pre-impact lead, any reactive trigger with latency r needs at least 91+r ms warning.
theorem L036 (warning r : ℝ) :
    (∃ start : ℝ, -warning+r ≤ start ∧ start ≤ -91) ↔ 91+r ≤ warning := by
  constructor
  · rintro ⟨x,a,b⟩; linarith
  · intro h; exact ⟨-91,by linarith,le_rfl⟩

-- L037 | Allowing anticipation p recovers at most p of lost reaction time and saturates at zero delay.
theorem L037 (r p : ℝ) :
    r - max 0 (r-p) = min r p := by
  rcases le_total r p with h|h
  · rw [min_eq_left h,max_eq_left (by linarith)]; ring
  · rw [min_eq_right h,max_eq_right (by linarith)]; ring

-- L038 | Under symmetric timing uncertainty, an intervention of duration c fits a window iff the window is at least c plus two error radii.
theorem L038 (lo hi c e : ℝ) :
    (∃ t, lo ≤ t-e ∧ t+e+c ≤ hi) ↔ c+2*e ≤ hi-lo := by
  constructor
  · rintro ⟨x,a,b⟩; linarith
  · intro h; exact ⟨lo+e,by linarith,by linarith⟩

-- L039 | In a three-beat cascade, the equal-height launch speed plus the dwell correction is fixed by tempo.
theorem L039 (g b d y v : ℝ) (h : d < 3*b) (p : Grip.altitude y v g (3*b-d) = y) :
    v + g*d/2 = 3*g*b/2 := by
  rw [(Grip.H041 y v g _ (by linarith : 0 < 3*b-d)).mp p]; ring

-- L040 | A slower beat with a sufficiently longer dwell can shorten flight, yet also shorten the empty-hand window.
theorem L040 (b c d f : ℝ) (h : b < c) (k : 3*(c-b) < f-d) :
    3*c-f < 3*b-d ∧ 2*c-f < 2*b-d := by constructor <;> linarith

end
end Limits
