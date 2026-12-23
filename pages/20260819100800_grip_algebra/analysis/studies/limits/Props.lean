import Motion
import Material

namespace Limits
noncomputable section

def fits (D span err : ℝ) := D + 2*err ≤ span

-- L011 | In a centred aperture, tolerating both extremes of centre error costs twice the error in width.
theorem L011 (d s e : ℝ) (he : 0 ≤ e) :
    (∀ x : ℝ, |x| ≤ e → |x| + d/2 ≤ s/2) ↔ fits d s e := by
  unfold fits
  constructor
  · intro h; have p := h e (by rw [abs_of_nonneg he]); rw [abs_of_nonneg he] at p; linarith
  · intro h x hx; linarith

-- L012 | An aperture distinguishes small from medium nominal Premium bags only inside a five mm band.
theorem L012 (s e : ℝ) : fits 62 s e ∧ ¬ fits 67 s e ↔ 62+2*e ≤ s ∧ s < 67+2*e := by
  simp [fits]

-- L013 | Two medium bags require 134 mm plus the gap minus twice the permitted compression per bag.
theorem L013 (s gap c : ℝ) (hc : 0 ≤ c) :
    (∃ x y, 0 ≤ x ∧ x ≤ c ∧ 0 ≤ y ∧ y ≤ c ∧ (67-x)+(67-y)+gap ≤ s) ↔
      134+gap ≤ s+2*c := by
  constructor
  · rintro ⟨x,y,_,a,_,b,h⟩; linarith
  · intro h; exact ⟨c,c,hc,le_rfl,hc,le_rfl,by linarith⟩

-- L014 | At equal speed and drag coefficient the small bag has more deceleration than the large despite its smaller projected area.
theorem L014 (k : ℝ) (hk : 0 < k) : k*76^2/185 < k*62^2/85 := by linarith

-- L015 | A bag modelled as a linear spring can fit and respect a force ceiling exactly up to the smaller geometric and force-limited compression.
theorem L015 (D s k F c : ℝ) (hk : 0 < k) (hf : 0 ≤ F) (hc : 0 ≤ c) :
    (∃ x, 0 ≤ x ∧ x ≤ c ∧ D-x ≤ s ∧ x*k ≤ F) ↔ D-s ≤ min c (F/k) := by
  rw [le_min_iff, le_div_iff₀ hk]
  constructor
  · rintro ⟨x,_,a,b,h⟩; exact ⟨by linarith,(mul_le_mul_of_nonneg_right (by linarith : D-s ≤ x) hk.le).trans h⟩
  · rintro ⟨a,b⟩
    by_cases h : s ≤ D
    · exact ⟨D-s,by linarith,a,by linarith,b⟩
    · exact ⟨0,le_rfl,hc,by linarith,by simpa⟩

-- L016 | A 320 mm ring can pass over a hand yet fail an outside-width gate. Rim thickness enters only the first test.
theorem L016 (w rim gate : ℝ) :
    (∃ x, w/2 ≤ x ∧ x+rim ≤ 160) ∧ ¬ fits 320 gate 0 ↔
      w+2*rim ≤ 320 ∧ gate < 320 := by
  unfold fits
  constructor
  · rintro ⟨⟨x,a,b⟩,h⟩; constructor <;> linarith
  · rintro ⟨a,b⟩; exact ⟨⟨w/2,le_rfl,by linarith⟩,by linarith⟩

-- L017 | Two equal balls entering one lane with differential velocity avoid overlap over a shared free fall iff ordered endpoint gaps clear the diameter.
theorem L017 (x y u v g T d : ℝ) (ht : 0 ≤ T) :
    (∀ t, 0 ≤ t → t ≤ T → d ≤ Grip.altitude x u g t - Grip.altitude y v g t) ↔
    d ≤ x-y ∧ d ≤ x-y+(u-v)*T := by
  simp only [Grip.H043]
  constructor
  · intro h; exact ⟨by simpa using h 0 le_rfl ht,h T ht le_rfl⟩
  · rintro ⟨a,b⟩ t p q
    rcases le_total 0 (u-v) with h|h
    · linarith [mul_nonneg h p]
    · linarith [mul_le_mul_of_nonpos_left q h]

-- L018 | At common downward speed, stopping a large and a small bag together needs 8 percent more momentum change than two medium bags.
theorem L018 (v : ℝ) : (185+85)*v = (1+8/100)*(2*125*v) := by ring

-- L019 | For geometrically similar solids at fixed density, scaling length by a multiplies the weight to area ratio by a.
theorem L019 (W A a : ℝ) (ha : a ≠ 0) : (a^3*W)/(a^2*A) = a*(W/A) := by
  by_cases h : A = 0
  · simp [h]
  · field_simp; ring

-- L020 | The same nominal diameter can straddle the stopping impulse limit at any positive speed if mass differs.
theorem L020 (m n v : ℝ) (h : m < n) (hv : 0 < v) :
    ∃ J, m*v < J ∧ J < n*v := exists_between (mul_lt_mul_of_pos_right h hv)

end
end Limits
