import Motion
import Material

namespace Limits
noncomputable section

def we (ρ D v σ : ℝ) := ρ*D*v^2/σ
def reynolds (ρ D v μ : ℝ) := ρ*D*v/μ

-- L071 | Two drops of one liquid with positive sizes and speeds that match both Reynolds and Weber numbers must match speed and size.
theorem L071 (ρ D E v w μ σ : ℝ) (hr : 0 < ρ) (hd : 0 < D) (hv : 0 < v)
    (hu : 0 < μ) (hs : 0 < σ) (p : we ρ D v σ = we ρ E w σ)
    (q : reynolds ρ D v μ = reynolds ρ E w μ) : v = w ∧ D = E := by
  unfold we at p; unfold reynolds at q
  rw [div_left_inj' hs.ne'] at p
  rw [div_left_inj' hu.ne'] at q
  have t : v = w := by
    apply mul_left_cancel₀ (by positivity : ρ*D*v ≠ 0)
    calc
      _ = ρ*E*w*w := by linear_combination p
      _ = _ := by rw [q]
  subst w
  exact ⟨rfl,mul_left_cancel₀ hr.ne' (mul_right_cancel₀ hv.ne' q)⟩

-- L072 | A receiver moving with half the drop speed quarters Weber number but only halves Reynolds number.
theorem L072 (ρ D v μ σ : ℝ) :
    we ρ D (v-v/2) σ = we ρ D v σ/4 ∧ reynolds ρ D (v-v/2) μ = reynolds ρ D v μ/2 := by
  unfold we reynolds; constructor <;> ring

-- L073 | Matching Weber alone by quadrupling diameter and halving speed doubles Reynolds number.
theorem L073 (ρ D v μ σ : ℝ) :
    we ρ (4*D) (v/2) σ = we ρ D v σ ∧ reynolds ρ (4*D) (v/2) μ = 2*reynolds ρ D v μ := by
  unfold we reynolds; constructor <;> ring

-- L074 | At fixed liquid properties the ratio of Weber to squared Reynolds loses speed dependence.
theorem L074 (ρ D v μ σ : ℝ) (hr : 0 < ρ) (hd : 0 < D) (hv : 0 < v)
    (_hu : 0 < μ) (hs : 0 < σ) :
    we ρ D v σ / (reynolds ρ D v μ)^2 = μ^2/(ρ*D*σ) := by
  unfold we reynolds; field_simp; ring

-- L075 | Eight equal spherical daughters at constant density have double the total interface area when each has half the diameter.
theorem L075 (r : ℝ) : 8*(r/2)^3 = r^3 ∧ 8*(r/2)^2 = 2*r^2 := by constructor <;> ring

-- L076 | A strict majority tracer rule can certify at most one daughter in a conservative split.
theorem L076 (m x y : ℝ) (h : x+y ≤ m) (p : m/2 < x) : y < m/2 := by linarith

-- L077 | Repeating a locally accepted majority transfer can lose global ancestry in two pickups.
theorem L077 (m : ℝ) (hm : 0 < m) :
    m/2 < 3*m/5 ∧ (3*m/5)/2 < 3*(3*m/5)/5 ∧ 3*(3*m/5)/5 < m/2 := by
  constructor <;> first | linarith | constructor <;> linarith

-- L078 | A tagged gas packet diluted by untagged entrainment remains above a concentration threshold exactly up to a finite added volume.
theorem L078 (m V a c : ℝ) (h : 0 < V+a) (hc : 0 < c) :
    c ≤ m/(V+a) ↔ a ≤ m/c-V := by
  rw [le_div_iff₀ h,le_sub_iff_add_le,le_div_iff₀ hc]; constructor <;> intro <;> linarith

-- L079 | An isothermal sealed flexible bubble at twice absolute pressure has half the displaced volume under a constant pressure-volume product.
theorem L079 (P V W : ℝ) (hp : 0 < P) (h : 2*P*W = P*V) : W = V/2 := by
  apply mul_left_cancel₀ hp.ne'; linarith

-- L080 | Two surrounding gas pressures with the same liquid inputs but opposite outcomes defeat every liquid-only splash classifier.
theorem L080 (test : ℝ → Bool) (p q : ℝ) (hp : test p = true) (hq : test q = false)
    (ρ D v μ σ : ℝ) : ¬ ∃ classify : ℝ × ℝ → Bool,
      ∀ pressure, classify (we ρ D v σ, reynolds ρ D v μ) = test pressure := by
  rintro ⟨f,h⟩
  have t := (h p).symm.trans (h q)
  simp [hp,hq] at t

end
end Limits
