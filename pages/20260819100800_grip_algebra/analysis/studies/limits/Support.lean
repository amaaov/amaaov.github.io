import Motion
import Material

namespace Limits
noncomputable section

def jet (ρ A u : ℝ) := ρ*A*u^2

-- L091 | In a fully deflected jet model, denser fluid can provide equal momentum flux through a smaller nozzle at the same speed.
theorem L091 (ρ A u a : ℝ) (ha : 0 < a) : jet (a*ρ) (A/a) u = jet ρ A u := by
  unfold jet; field_simp; ring

-- L092 | At fixed area and density, doubling jet speed quadruples momentum flux but multiplies ideal kinetic power by eight.
theorem L092 (ρ A u : ℝ) :
    jet ρ A (2*u) = 4*jet ρ A u ∧ jet ρ A (2*u)*(2*u)/2 = 8*(jet ρ A u*u/2) := by
  unfold jet; constructor <;> ring

-- L093 | A duty-cycled jet delivering the same volume at double speed in half the time doubles the impulse.
theorem L093 (ρ A u T : ℝ) :
    A*(2*u)*(T/2) = A*u*T ∧ jet ρ A (2*u)*(T/2) = 2*jet ρ A u*T := by
  unfold jet; constructor <;> ring

-- L094 | A fluid trap with symmetric restoring stiffness k and lateral bias b retains the equilibrium within radius R exactly up to kR of bias.
theorem L094 (k b R : ℝ) (hk : 0 < k) :
    (∃ x, k*x = b ∧ |x| ≤ R) ↔ |b| ≤ k*R := by
  constructor
  · rintro ⟨x,rfl,h⟩; rw [abs_mul,abs_of_pos hk]; exact mul_le_mul_of_nonneg_left h hk.le
  · intro h; exact ⟨b/k,mul_div_cancel₀ _ hk.ne',by rw [abs_div,abs_of_pos hk,div_le_iff₀ hk]; linarith⟩

-- L095 | After flow shutoff with a constant residual lift below weight, the object exits a vertical tolerance band once net fall exceeds the band.
theorem L095 (m g F t R : ℝ) (hm : 0 < m) :
    Grip.altitude 0 0 (g-F/m) t < -R ↔ 2*m*R < (m*g-F)*t^2 := by
  unfold Grip.altitude; field_simp; rw [div_lt_iff₀ (by positivity : 0 < m*2)]; constructor <;> intro <;> linarith

-- L096 | A sealed suction hand admits a load at some pressure between vacuum and ambient iff load does not exceed ambient pressure times area.
theorem L096 (P A W : ℝ) (hp : 0 ≤ P) (ha : 0 ≤ A) :
    (∃ p, 0 ≤ p ∧ p ≤ P ∧ W ≤ (P-p)*A) ↔ W ≤ P*A := by
  constructor
  · rintro ⟨p,h,_,q⟩; nlinarith [mul_nonneg h ha]
  · intro h; exact ⟨0,le_rfl,hp,by simpa⟩

-- L097 | A floor slide stopping under constant deceleration a lies within pickup radius R exactly below a squared speed limit.
theorem L097 (v a R : ℝ) (ha : 0 < a) :
    Grip.altitude 0 v a (v/a) ≤ R ↔ v^2 ≤ 2*a*R := by
  rw [show Grip.altitude 0 v a (v/a) = v^2/(2*a) by unfold Grip.altitude; field_simp; ring,
    div_le_iff₀ (by positivity : 0 < 2*a)]; ring_nf

-- L098 | At zero deceleration a moving prop can still be recovered within a finite floor reach before a strict escape time.
theorem L098 (v R t : ℝ) (hv : 0 < v) : Grip.altitude 0 v 0 t < R ↔ t < R/v := by
  rw [lt_div_iff₀ hv]; simp [Grip.altitude,mul_comm]

-- L099 | A moving paddle can cancel a restitution deficit for a desired equal-speed return at one precise paddle velocity.
theorem L099 (e u v : ℝ) (he : 0 ≤ e) :
    e*u+(1+e)*v = u ↔ v = (1-e)*u/(1+e) := by
  rw [eq_div_iff (by positivity : 1+e ≠ 0)]; constructor <;> intro <;> linarith

-- L100 | With fixed paddle velocity and subunit restitution the speed error strictly contracts per impact away from the nominal return.
theorem L100 (e u v w : ℝ) (he : 0 ≤ e) (hl : e < 1) (p : e*u+(1+e)*v = u)
    (h : w ≠ u) : |e*w+(1+e)*v-u| < |w-u| := by
  rw [show e*w+(1+e)*v-u = e*(w-u) by linarith,abs_mul,abs_of_nonneg he]
  exact mul_lt_of_lt_one_left (abs_pos.mpr (sub_ne_zero.mpr h)) hl

end
end Limits
