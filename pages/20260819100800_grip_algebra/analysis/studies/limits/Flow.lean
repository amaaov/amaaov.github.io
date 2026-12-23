import Motion
import Material

namespace Limits
noncomputable section

def drag (ρ B v : ℝ) := ρ*B*v^2/2

-- L061 | Doubling density and halving relative speed halves quadratic resistance at fixed drag area.
theorem L061 (ρ B v : ℝ) : drag (2*ρ) B (v/2) = drag ρ B v/2 := by unfold drag; ring

-- L062 | At matched headwind and tailwind offsets below forward speed, averaging drag magnitudes costs an extra quadratic term.
theorem L062 (ρ B v w : ℝ) :
    (drag ρ B (v+w)+drag ρ B (v-w))/2 - drag ρ B v = drag ρ B w := by unfold drag; ring

-- L063 | A fluttering feather with two projected areas can have the same mean area and speed but different mean resistance when the phases swap.
theorem L063 (ρ A B v w : ℝ) :
    (drag ρ A v+drag ρ B w)/2-(drag ρ A w+drag ρ B v)/2 =
      ρ*(A-B)*(v-w)*(v+w)/4 := by unfold drag; ring

-- L064 | Neutral buoyancy removes the weight term for any gravity. Reversing the density difference reverses its sign.
theorem L064 (m ρ V g : ℝ) (hg : 0 < g) :
    ((m-ρ*V)*g = 0 ↔ m = ρ*V) ∧ ((m-ρ*V)*g < 0 ↔ m < ρ*V) := by
  constructor
  · simp [hg.ne', sub_eq_zero]
  · rw [show (0:ℝ) = 0*g by ring,mul_lt_mul_iff_of_pos_right hg,sub_neg]

-- L065 | A downward terminal balance exists at exactly one nonnegative speed for positive drag factor and nonnegative apparent weight.
theorem L065 (k W : ℝ) (hk : 0 < k) (hw : 0 ≤ W) : ∃! v, 0 ≤ v ∧ k*v^2 = W := by
  refine ⟨Real.sqrt (W/k),⟨by positivity,by rw [Real.sq_sqrt (by positivity),mul_div_cancel₀ _ hk.ne']⟩,?_⟩
  rintro v ⟨hv,h⟩
  rw [← Real.sqrt_sq hv, show v^2 = W/k from (eq_div_iff hk.ne').mpr (by linarith)]

-- L066 | At positive speed v, linear resistance cv exceeds quadratic resistance kv² exactly when v is below c divided by positive k.
theorem L066 (c k v : ℝ) (hk : 0 < k) (hv : 0 < v) :
    k*v^2 < c*v ↔ v < c/k := by
  rw [lt_div_iff₀ hk, show k*v^2 = v*k*v by ring, mul_lt_mul_iff_of_pos_right hv]

-- L067 | Halving the size of a similar sphere quarters settling speed in a linear model with volume load and radius drag.
theorem L067 (W c r : ℝ) : W*(r/2)^3/(c*(r/2)) = (W*r^3/(c*r))/4 := by
  simp only [div_eq_mul_inv,mul_inv]; ring

-- L068 | A compressed cotton tuft has a higher squared terminal speed in a constant quadratic model exactly when retained weight fraction exceeds retained drag-area fraction.
theorem L068 (W k a b : ℝ) (hw : 0 < W) (hk : 0 < k) (hb : 0 < b) :
    W/k < a*W/(b*k) ↔ b < a := by
  rw [div_lt_div_iff₀ hk (by positivity)]
  rw [show W*(b*k) = b*(W*k) by ring,mul_assoc a, mul_lt_mul_iff_of_pos_right (by positivity : 0 < W*k)]

-- L069 | Terminal speed alone cannot identify both apparent weight and drag scale.
theorem L069 (W k v : ℝ) (h : k*v^2 = W) (a : ℝ) : (a*k)*v^2 = a*W := by rw [mul_assoc,h]

-- L070 | Matching Reynolds number after doubling diameter at fixed speed and density needs double viscosity.
theorem L070 (ρ D v μ ν : ℝ) (hp : 0 < ρ*D*v) (hm : 0 < μ) (hn : 0 < ν) :
    ρ*(2*D)*v/ν = ρ*D*v/μ ↔ ν = 2*μ := by
  rw [div_eq_div_iff hn.ne' hm.ne']
  constructor
  · intro h; exact mul_left_cancel₀ hp.ne' (by linarith : ρ*D*v*ν = ρ*D*v*(2*μ))
  · intro h; rw [h]; ring

end
end Limits
