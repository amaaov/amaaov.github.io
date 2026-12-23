import Motion
import Material

namespace Limits
noncomputable section

-- L021 | A symmetric 52 cm rod tilted with vertical direction cosine z needs 26 cm times |z| above its centre.
theorem L021 (y z H : ℝ) :
    y+26*z ≤ H ∧ y-26*z ≤ H ↔ y+26*|z| ≤ H := by
  rcases le_total 0 z with h|h
  · rw [abs_of_nonneg h]; constructor <;> intro p <;> first | linarith | constructor <;> linarith
  · rw [abs_of_nonpos h]; constructor <;> intro p <;> first | linarith | constructor <;> linarith

-- L022 | A mass-centre shift trades clearance at opposite ends without changing the total projected length.
theorem L022 (a b z : ℝ) (h : a+b = 52) : a*z - (-b*z) = 52*z := by rw [← h]; ring

-- L023 | Moving symmetric ballast from the axis to the ends adds a torque impulse proportional to required spin.
theorem L023 (m r w I : ℝ) :
    (I + m/2*r^2 + m/2*(-r)^2)*w - I*w = m*w*r^2 := by ring

-- L024 | Equal rotational energy permits a slower spin for a club with quadruple inertia.
theorem L024 (I w v : ℝ) (hi : 0 < I) (hw : 0 ≤ w) (hv : 0 ≤ v) :
    4*I*v^2/2 = I*w^2/2 ↔ 2*v = w := by
  constructor
  · intro h
    have e : (2*v)^2 = w^2 := mul_left_cancel₀ hi.ne' (by linarith : I*(2*v)^2 = I*w^2)
    nlinarith
  · intro h; rw [← h]; ring

-- L025 | A bounded constant spin can hit a positive phase target within tolerance exactly when the earliest acceptable phase is reachable.
theorem L025 (w T a e : ℝ) (hw : 0 ≤ w) (ht : 0 < T) (ha : 0 ≤ a) (he : 0 ≤ e) :
    (∃ v, 0 ≤ v ∧ v ≤ w ∧ |v*T-a| ≤ e) ↔ a-e ≤ w*T := by
  constructor
  · rintro ⟨v,_,p,h⟩; linarith [(abs_le.mp h).1,mul_le_mul_of_nonneg_right p ht.le]
  · intro h
    by_cases q : a ≤ w*T
    · exact ⟨a/T,by positivity,(div_le_iff₀ ht).mpr q,by simpa [div_mul_cancel₀ _ ht.ne']⟩
    · exact ⟨w,hw,le_rfl,abs_le.mpr ⟨by linarith,by linarith⟩⟩

-- L026 | Timing jitter alone excludes a handle catch if the two endpoint phases are further apart than the full acceptance window.
theorem L026 (w T j a e : ℝ) (p : |w*(T-j)-a| ≤ e) (q : |w*(T+j)-a| ≤ e) :
    w*j ≤ e := by linarith [(abs_le.mp p).1,(abs_le.mp q).2]

-- L027 | Combining spin error and timing error adds a cross term to the predicted phase slip.
theorem L027 (w T u j : ℝ) : (w+u)*(T+j)-w*T-(w*j+u*T) = u*j := by ring

-- L028 | Handle sectors a half-turn apart cannot both accept one phase if each half-width is below a quarter turn.
theorem L028 (a x e : ℝ) (h : e < 1/4) (p : |x-a| ≤ e) : ¬ |x-(a+1/2)| ≤ e := by
  intro q; linarith [(abs_le.mp p).2,(abs_le.mp q).1]

-- L029 | A ring model accepting either face halves the worst circular phase error from half a turn to a quarter.
theorem L029 (x : ℝ) (_h : 0 ≤ x) (_q : x ≤ 1) :
    min x (1-x) ≤ 1/2 ∧ min (min x (1-x)) |x-1/2| ≤ 1/4 ∧
    min (min (1/4:ℝ) (1-1/4)) |1/4-1/2| = 1/4 ∧ min (1/2:ℝ) (1-1/2) = 1/2 := by
  refine ⟨?_,?_,by norm_num [abs_of_pos],by norm_num⟩
  · rw [min_le_iff]; rcases le_total x (1/2) with h|h
    · exact Or.inl h
    · exact Or.inr (by linarith)
  rw [min_le_iff,min_le_iff,abs_le]; by_cases a : x ≤ 1/4
  · exact Or.inl (Or.inl a)
  by_cases b : 1-x ≤ 1/4
  · exact Or.inl (Or.inr b)
  exact Or.inr ⟨by linarith,by linarith⟩

-- L030 | A spinning handle can arrive locally stationary against a moving hand even when the centre moves past it.
theorem L030 (v u r : ℝ) (hr : r ≠ 0) : ∃! w, v+r*w = u := by
  refine ⟨(u-v)/r,by field_simp,fun w h => ?_⟩
  rw [eq_div_iff hr]; linarith

end
end Limits
