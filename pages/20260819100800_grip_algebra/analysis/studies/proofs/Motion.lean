import Base
namespace Grip
noncomputable section

def altitude (y v g t : ℝ) := y + v*t - g*t^2/2

-- H041 | Same-height return | In uniform acceleration −g, a strictly positive equal-height flight of length T requires and suffices for launch speed gT/2 vertically.
theorem H041 (y v g T : ℝ) (ht : 0 < T) :
    altitude y v g T = y ↔ v = g*T/2 := by
  unfold altitude
  constructor
  · intro h; apply mul_right_cancel₀ (ne_of_gt ht); linarith
  · intro h; rw [h]; ring

-- H042 | Clearance envelope | With equal endpoints and g ≥ 0, gT²/8 bounds the rise for all flight times and is reached at T/2.
theorem H042 (y T g : ℝ) (hg : 0 ≤ g) :
    (∀ t, altitude y (g*T/2) g t ≤ y+g*T^2/8) ∧
    altitude y (g*T/2) g (T/2) = y+g*T^2/8 := by
  unfold altitude
  exact ⟨fun t => by nlinarith [mul_nonneg hg (sq_nonneg (T-2*t))],by ring⟩

-- H043 | Free-fall relative motion | The separation of two free centres is affine in time when they share the same acceleration. Only their initial separation and relative velocity survive.
theorem H043 (x y u v g t : ℝ) :
    altitude x u g t - altitude y v g t = (x-y)+(u-v)*t := by unfold altitude;ring

-- H044 | No passive return at zero gravity | At zero g a nonstationary released point cannot revisit its initial coordinate at a later time without another interaction.
theorem H044 (y u t : ℝ) (hu : u ≠ 0) (ht : 0 < t) : altitude y u 0 t ≠ y := by
  rw [ne_eq,H041 _ _ _ _ ht]; simpa

-- H045 | A moving catcher | A hand receding vertically at speed u adds exactly u to the required launch velocity for a fixed meeting time, if it starts at the release height.
theorem H045 (y u v g t : ℝ) (ht : 0 < t) :
    altitude y v g t = y+u*t ↔ v = u+g*t/2 := by
  unfold altitude; constructor
  · intro h; apply mul_right_cancel₀ (ne_of_gt ht); linarith
  · intro h; rw [h];ring

def passK (m L g t : ℝ) := m/2*((L/t)^2+(g*t/2)^2)

-- H046 | Equal-energy dual flights | For a nonzero mass and distinct positive flight times over positive range and gravity, launch energies match exactly when gtu = 2L.
theorem H046 (m L g t u : ℝ) (hm : 0 < m) (hl : 0 < L) (hg : 0 < g)
    (ht : 0 < t) (hu : 0 < u) (hne : t ≠ u) :
    passK m L g t = passK m L g u ↔ g*t*u = 2*L := by
  have fact : (passK m L g t-passK m L g u)*(8*t^2*u^2) =
      m*(t-u)*(t+u)*(g*t*u+2*L)*(g*t*u-2*L) := by
    unfold passK; field_simp; ring
  have h : m*(t-u)*(t+u)*(g*t*u+2*L) ≠ 0 :=
    mul_ne_zero (mul_ne_zero (mul_ne_zero hm.ne' (sub_ne_zero.mpr hne))
      (by positivity)) (by positivity)
  constructor
  · intro a
    apply sub_eq_zero.mp
    apply (mul_eq_zero.mp _).resolve_left h
    rw [← fact, a];ring
  · intro a
    apply sub_eq_zero.mp
    apply (mul_eq_zero.mp _).resolve_right (show 8*t^2*u^2 ≠ 0 by positivity)
    rw [fact,a];ring

-- H047 | Energy above the pass minimum | The excess above mgL/2 is a nonnegative square for m ≥ 0, vanishing at matching horizontal and vertical speeds.
theorem H047 (m L g t : ℝ) (ht : t ≠ 0) :
    passK m L g t - m*g*L/2 = m/2*(L/t-g*t/2)^2 := by
  unfold passK; field_simp; ring

-- H048 | A finite-height transit band | With flight fraction a and f cycles per second, ceiling H imposes a lower bound on squared rate, while a positive minimum rise h imposes an upper bound.
theorem H048 (a f g h H : ℝ) (hf : 0 < f) :
    (h ≤ g*(a/f)^2/8 ∧ g*(a/f)^2/8 ≤ H) ↔
    (8*h*f^2 ≤ g*a^2 ∧ g*a^2 ≤ 8*H*f^2) := by
  have q : g*(a/f)^2/8 = g*a^2/(8*f^2) := by field_simp; exact Or.inl (mul_comm _ _)
  rw [q, le_div_iff₀ (by positivity), div_le_iff₀ (by positivity)]
  constructor <;> rintro ⟨u,v⟩ <;> constructor <;> linarith

-- H049 | Coupled height and horizontal reach | For a speed cap V and rise cap H, any admissible flight T covering L obeys gL² ≤ 8HV², assuming uniform gravity and return at release height.
theorem H049 (L V T g H : ℝ) (hg : 0 ≤ g) (speed : L^2 ≤ (V*T)^2)
    (rise : g*T^2/8 ≤ H) : g*L^2 ≤ 8*H*V^2 := by
  nlinarith [mul_le_mul_of_nonneg_left speed hg, mul_le_mul_of_nonneg_right rise (sq_nonneg V)]

-- H050 | Stopping impulse | For the same downward arrival u, stretching the stop from t to s reduces mean upward hand force by mu(s−t)/(ts). Gravity contributes equally to both trials.
theorem H050 (m u g t s : ℝ) (ht : t ≠ 0) (hs : s ≠ 0) :
    (m*g+m*u/t)-(m*g+m*u/s) = m*u*(s-t)/(t*s) := by field_simp; ring

def launch (m g b d h : ℝ) := m*g^2*b^2/8*(h-d)^2

-- H051 | Cost of leaving a rhythm and returning | A 6 and a 4 replace two 5s at a fixed common dwell. Their excess vertical launch energy is mg²b²/4, independent of dwell.
theorem H051 (m g b d : ℝ) :
    launch m g b d 6 + launch m g b d 4 - 2*launch m g b d 5 = m*g^2*b^2/4 := by
  unfold launch; ring

-- H052 | Dwell cancellation is conditional | When long and short throws use dwell d₁ and d₂ in beats, comparing against 5s at their corresponding dwells adds a factor 1−d₁+d₂. One extra beat on the long throw erases the penalty.
theorem H052 (m g b x y : ℝ) :
    launch m g b x 6 + launch m g b y 4 - launch m g b x 5 - launch m g b y 5 =
    m*g^2*b^2/4*(1-x+y) := by unfold launch; ring

-- H053 | Fixed-total spread | For a list of launch heights with zero summed deviations around a, the excess over the constant-height list is proportional to the sum of squared deviations.
theorem H053 (m g b d a : ℝ) (n : ℕ) (u : ℕ → ℝ)
    (hz : ∑ i ∈ Finset.range n, u i = 0) :
    (∑ i ∈ Finset.range n, launch m g b d (a+u i)) =
    n*launch m g b d a + m*g^2*b^2/8 * ∑ i ∈ Finset.range n, (u i)^2 := by
  have idn : ∀ x, launch m g b d (a+x) = launch m g b d a +
      m*g^2*b^2/4*(a-d)*x + m*g^2*b^2/8*x^2 := by intro x; unfold launch;ring
  simp only [idn, Finset.sum_add_distrib, ← Finset.mul_sum,hz,mul_zero,add_zero,
    Finset.sum_const,Finset.card_range,nsmul_eq_mul]

-- H054 | Gravity scaling at fixed schedule | Multiplying gravity by a scales vertical launch energy by a² at fixed flight time. It does not scale horizontal launch energy at fixed range and time.
theorem H054 (m g t L a : ℝ) :
    passK m L (a*g) t - passK m L g t = (a^2-1)*m*g^2*t^2/8 := by unfold passK; ring

-- H055 | Why faster beats can cost less vertically | Holding symbolic heights and dwell fraction fixed while multiplying beat length by a multiplies outgoing vertical energy per second by a.
theorem H055 (m g b d h a : ℝ) (ha : a ≠ 0) (hb : b ≠ 0) :
    launch m g (a*b) d h / (a*b) = a*(launch m g b d h/b) := by
  unfold launch; field_simp; ring

-- H056 | Horizontal tempo penalty | With constant pass distance L and flight T per beat, doubling the rate multiplies the outgoing horizontal kinetic energy per time by eight.
theorem H056 (m L T : ℝ) (ht : T ≠ 0) :
    passK m L 0 (T/2)/(T/2) = 8*(passK m L 0 T/T) := by
  unfold passK; field_simp; ring

-- H057 | Minimum combined launch power | For one equal-height pass per T, excess power above the value at T₀ factors into a square when g²T₀⁴ = 12L². The minimum uses a longer flight than the minimum-energy pass.
theorem H057 (m L g t s : ℝ) (hs : 0 < s) (ht : 0 < t)
    (opt : g^2*s^4 = 12*L^2) :
    passK m L g t/t-passK m L g s/s =
      m*g^2*(t-s)^2*(3*t^2+2*s*t+s^2)/(24*t^3) := by
  unfold passK
  have r : L^2 = g^2*s^4/12 := by linarith
  rw [div_pow,div_pow L,r]; field_simp; ring

-- H058 | Mass-weighted tracking | With unequal masses, twice the error of the midpoint from the centre of mass times total mass equals the mass difference times the signed separation.
theorem H058 (a b x y : ℝ) (h : a+b ≠ 0) :
    2*(a+b)*((x+y)/2-(a*x+b*y)/(a+b)) = (b-a)*(x-y) := by field_simp; ring

-- H059 | Phase redistribution of impulse | For any nonoverlapping sampled pulses, the squared load sum of their superposition is the sum of separate squared loads. Overlap is precisely where a cross term can enter.
theorem H059 (m : ℕ) (a b : ℕ → ℝ) (h : ∀ i < m, a i*b i = 0) :
    (∑ i ∈ Finset.range m, (a i+b i)^2) =
      (∑ i ∈ Finset.range m, a i^2) + ∑ i ∈ Finset.range m, b i^2 := by
  rw [← Finset.sum_add_distrib]; apply Finset.sum_congr rfl
  intro i hi; nlinarith [h i (Finset.mem_range.mp hi)]

-- H060 | Variability forces a load peak | For nonnegative samples bounded above by P, their squared sum divided by their positive total cannot exceed P. This bound is sensitive to pulse shape.
theorem H060 (n : ℕ) (a : ℕ → ℝ) (P : ℝ)
    (h : ∀ i < n, 0 ≤ a i ∧ a i ≤ P) :
    (∑ i ∈ Finset.range n, a i^2) ≤ P*∑ i ∈ Finset.range n, a i := by
  rw [Finset.mul_sum]; apply Finset.sum_le_sum
  intro i hi
  obtain ⟨lo,up⟩ := h i (Finset.mem_range.mp hi)
  rw [sq]; exact mul_le_mul_of_nonneg_right up lo

end
end Grip
