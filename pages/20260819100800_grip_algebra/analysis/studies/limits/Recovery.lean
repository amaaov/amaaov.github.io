import Motion
import Material

namespace Limits
noncomputable section

-- L051 | After a 60 percent loss of maximum pinch, formerly feasible loads above 40 percent of the original friction cap fail.
theorem L051 (f u N : ℝ) :
    f ≤ u*N ∧ ¬ f ≤ u*((1-60/100)*N) ↔ 2*u*N/5 < f ∧ f ≤ u*N := by
  constructor <;> rintro ⟨a,b⟩ <;> constructor <;> linarith

-- L052 | For a positive capacity and a symmetric force error, guaranteed no-slip needs the reserve to cover the low excursion.
theorem L052 (f u N e : ℝ) (hu : 0 ≤ u) (he : 0 ≤ e) :
    (∀ x, |x| ≤ e → f ≤ u*(N+x)) ↔ f+u*e ≤ u*N := by
  constructor
  · intro h; linarith [h (-e) (by simp [abs_of_nonneg he])]
  · intro h x hx; nlinarith [mul_le_mul_of_nonneg_left (abs_le.mp hx).1 hu]

-- L053 | Co-contraction consumes a torque budget even at the same net output for equal moment arms.
theorem L053 (a b m N : ℝ) (h : a-b = m) : a+b ≤ N ↔ m+2*b ≤ N := by
  constructor <;> intro <;> linarith

-- L054 | In a linear force-speed envelope, half the unloaded speed maximizes mechanical power.
theorem L054 (F V v : ℝ) (hf : 0 ≤ F) (hv : 0 < V) :
    F*(1-v/V)*v ≤ F*(1-(V/2)/V)*(V/2) := by
  rw [div_right_comm V 2 V, div_self hv.ne']
  apply le_of_mul_le_mul_right _ hv
  field_simp; nlinarith [mul_nonneg hf (sq_nonneg (V-2*v))]

-- L055 | A bounded load state remains bounded after every tap iff the tap fits the recovery reserve at the cap.
theorem L055 (r a C : ℝ) (hr : 0 ≤ r) (ha : 0 ≤ a) (hc : 0 ≤ C) :
    (∀ x, 0 ≤ x → x ≤ C → 0 ≤ Grip.kick r a x ∧ Grip.kick r a x ≤ C) ↔ a ≤ (1-r)*C := by
  unfold Grip.kick
  constructor
  · intro h; linarith [(h C hc le_rfl).2]
  · intro h x hx hxc; exact ⟨by positivity,by nlinarith [mul_le_mul_of_nonneg_left hxc hr]⟩

-- L056 | Under partial recovery a larger tap last leaves more residual load.
theorem L056 (x a b r : ℝ) (hr : r < 1) (h : a < b) :
    Grip.kick r a (Grip.kick r b x) < Grip.kick r b (Grip.kick r a x) := by
  rw [← sub_pos,Grip.H068]; exact mul_pos (by linarith) (by linarith)

-- L057 | Alternating loads settle at the two-step fixed point when the retained fraction is below one.
theorem L057 (x r a b : ℝ) (hr : 0 ≤ r) (hl : r < 1) :
    Filter.Tendsto (fun n => (Grip.kick r b ∘ Grip.kick r a)^[n] x)
      Filter.atTop (nhds ((r*a+b)/(1-r^2))) := by
  have eq : Grip.kick r b ∘ Grip.kick r a = Grip.kick (r^2) (r*a+b) := by
    funext y; simp [Grip.kick]; ring
  rw [eq]; exact Grip.H069 _ _ _ (sq_nonneg _) (by nlinarith)

-- L058 | Two consecutive rest intervals multiply residual fractions in the exponential model.
theorem L058 (t u τ : ℝ) : Real.exp (-(t+u)/τ) = Real.exp (-t/τ)*Real.exp (-u/τ) := by
  rw [← Real.exp_add]; congr 1; ring

-- L059 | Doubling motor torque for half the duration doubles squared-current exposure at fixed torque constant.
theorem L059 (M K T : ℝ) : (2*M/K)^2*(T/2) = 2*((M/K)^2*T) := by ring

-- L060 | A motor with fixed work per stroke and average power limit needs an inter-stroke pause when active time is short.
theorem L060 (W P t r : ℝ) (hp : 0 < P) : W ≤ P*(t+r) ↔ W/P-t ≤ r := by
  rw [← div_le_iff₀' hp]; constructor <;> intro <;> linarith

end
end Limits
