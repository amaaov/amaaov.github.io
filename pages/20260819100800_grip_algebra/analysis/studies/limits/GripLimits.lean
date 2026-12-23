import Motion
import Material

namespace Limits
noncomputable section

-- L041 | Equal load sharing can fail when an asymmetric two-finger pinch remains feasible.
theorem L041 (u a b f : ℝ) (hu : 0 ≤ u) (ha : 0 ≤ a) (hb : 0 ≤ b) (hf : 0 ≤ f)
    (lo : 2*u*a < f) (hi : f ≤ u*(a+b)) :
    ∃ x y, 0 ≤ x ∧ 0 ≤ y ∧ x ≤ u*a ∧ y ≤ u*b ∧ x+y=f ∧ x < y := by
  obtain ⟨x,y,p,q,r,s,t⟩ := (Grip.H066 u a b f hu ha hb hf).mpr hi
  exact ⟨x,y,p,q,r,s,t,by linarith⟩

-- L042 | Two contacts with unequal friction coefficients have a weighted load budget.
theorem L042 (u v a b f : ℝ) (hu : 0 ≤ u*a) (hv : 0 ≤ v*b) (hf : 0 ≤ f) :
    (∃ x, 0 ≤ x ∧ x ≤ u*a ∧ 0 ≤ f-x ∧ f-x ≤ v*b) ↔ f ≤ u*a+v*b := by
  constructor
  · rintro ⟨x,_,p,_,q⟩; linarith
  · intro h
    rcases le_total f (u*a) with p|p
    · exact ⟨f,hf,p,by linarith,by linarith⟩
    · exact ⟨u*a,hu,le_rfl,by linarith,by linarith⟩

-- L043 | With equal lever arms and equal contact caps, load plus absolute torque divided by lever arm cannot exceed twice one cap.
theorem L043 (f t m : ℝ) : (f+t)/2 ≤ m ∧ (f-t)/2 ≤ m ↔ f+|t| ≤ 2*m := by
  rw [← le_sub_iff_add_le',abs_le]; constructor <;> rintro ⟨a,b⟩ <;> constructor <;> linarith

-- L044 | A static force ceiling just equal to weight cannot stop a positive downward relative speed in finite time.
theorem L044 (m g v T F : ℝ) (hm : 0 < m) (hv : 0 < v) (ht : 0 ≤ T)
    (hf : F ≤ m*g) : (F-m*g)*T < m*v :=
  lt_of_le_of_lt (mul_nonpos_of_nonpos_of_nonneg (sub_nonpos.mpr hf) ht) (mul_pos hm hv)

-- L045 | Downward hand speed reduces the minimum braking time linearly under constant net force.
theorem L045 (m g v u F T : ℝ) (hf : m*g < F) :
    m*(v-u) ≤ (F-m*g)*T ↔ m*(v-u)/(F-m*g) ≤ T := by
  rw [div_le_iff₀ (sub_pos.mpr hf),mul_comm T]

-- L046 | At constant net braking force, doubling relative speed costs four times the stopping stroke.
theorem L046 (m v F : ℝ) : m*(2*v)^2/(2*F) = 4*(m*v^2/(2*F)) := by ring

-- L047 | A triangular contact pulse needs twice the peak of a flat pulse for equal impulse and duration.
theorem L047 (p q T : ℝ) (ht : 0 < T) (h : p*T/2 = q*T) : p = 2*q :=
  mul_right_cancel₀ ht.ne' (by linarith : p*T = 2*q*T)

-- L048 | Increasing the contact patch by a factor a raises the no-crush pinch capacity by a at fixed pressure and friction.
theorem L048 (a A P u : ℝ) : u*(P*(a*A)+P*(a*A)) = a*(2*u*P*A) := by ring

-- L049 | A flexor with moment arm r must supply more tension for a distal load than for the same proximal load.
theorem L049 (F r a b : ℝ) (hf : 0 < F) (hr : 0 < r) (h : a < b) :
    F*a/r < F*b/r := div_lt_div_of_pos_right (mul_lt_mul_of_pos_left h hf) hr

-- L050 | Joint moment and grip limits together bound the load by their smaller equivalent force.
theorem L050 (f L M u N : ℝ) (hl : 0 < L) :
    f*L ≤ M ∧ f ≤ u*N ↔ f ≤ min (M/L) (u*N) := by rw [le_min_iff,le_div_iff₀ hl]

end
end Limits
