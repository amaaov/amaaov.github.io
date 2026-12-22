import Base
namespace Grip
open Filter Topology
noncomputable section

-- H061 | Speed limit for a linear elastic tether | With prescribed angular speed, massless Hookean tether and no radial gravity, a positive steady radius exists exactly when k exceeds mω². Equipment ratings require separate testing.
theorem H061 (k m w l : ℝ) (hk : 0 < k) (hl : 0 < l) :
    (∃ r, 0 < r ∧ k*(r-l) = m*w^2*r) ↔ m*w^2 < k := by
  constructor
  · rintro ⟨r, hr, h⟩
    apply lt_of_mul_lt_mul_right _ hr.le
    nlinarith [mul_pos hk hl]
  · intro h
    have q := sub_pos.mpr h
    refine ⟨k*l/(k-m*w^2),by positivity,?_⟩
    field_simp; ring

-- H062 | Cross-talk through a shared grip | Signed radial loads of two same-axis heads add if aligned and subtract if opposed. The difference in squared resultant loads is 4F₁F₂.
theorem H062 (x y : ℝ) : (x+y)^2-(x-y)^2 = 4*x*y := by ring

-- H063 | Slack boundary at the top | A point mass in a vertical circle with fixed pivot admits nonnegative top tension exactly when rω² ≥ g. Equality is the zero-tension boundary.
theorem H063 (m r w g : ℝ) (hm : 0 < m) :
    (∃ T, 0 ≤ T ∧ T+m*g=m*r*w^2) ↔ g ≤ r*w^2 := by
  constructor
  · rintro ⟨T,ht,h⟩; apply le_of_mul_le_mul_left _ hm; nlinarith
  · intro h; exact ⟨m*(r*w^2-g),mul_nonneg hm.le (sub_nonneg.mpr h),by ring⟩

-- H064 | Mass distribution and rotational work | At fixed angular speed moving mass m symmetrically from radius r to r±d increases rotational kinetic energy by mω²d²/2, even though mean radius stays fixed.
theorem H064 (m r w d : ℝ) :
    m/4*((r+d)^2+(r-d)^2)*w^2 - m/2*r^2*w^2 = m*w^2*d^2/2 := by ring

-- H065 | Equal aerodynamic acceleration | At common air density and speed, equal drag area per unit mass implies equal quadratic drag deceleration, even for unlike diameters and materials.
theorem H065 (rho v a b m n : ℝ) (hm : 0 < m) (hn : 0 < n) (h : a*n=b*m) :
    rho*v^2*a/(2*m) = rho*v^2*b/(2*n) := by
  field_simp; nlinarith [congrArg (fun z => rho*v^2*z) h]

-- H066 | Pinch feasibility | With common Coulomb coefficient μ ≥ 0 and two nonnegative normal forces, any nonnegative tangential demand up to their combined friction limit can be split into two admissible nonnegative loads.
theorem H066 (u a b f : ℝ) (hu : 0 ≤ u) (ha : 0 ≤ a) (hb : 0 ≤ b) (hf : 0 ≤ f) :
    (∃ x y, 0 ≤ x ∧ 0 ≤ y ∧ x ≤ u*a ∧ y ≤ u*b ∧ x+y=f) ↔ f ≤ u*(a+b) := by
  constructor
  · rintro ⟨x,y,_,_,p,q,r⟩; linarith
  · intro h
    by_cases w : f ≤ u*a
    · exact ⟨f,0,hf,le_rfl,w,mul_nonneg hu hb,by ring⟩
    · exact ⟨u*a,f-u*a,mul_nonneg hu ha,by linarith,le_rfl,by linarith,by ring⟩

-- H067 | Recovery time to tolerance | If residual amplitude is exp(−t/τ) with τ positive, the tolerance ε > 0 is met precisely at or after −τ log ε.
theorem H067 (t τ ε : ℝ) (ht : 0 < τ) (he : 0 < ε) :
    Real.exp (-t/τ) ≤ ε ↔ -τ*Real.log ε ≤ t := by
  rw [← Real.exp_log he,Real.exp_le_exp,Real.log_exp,div_le_iff₀ ht]; constructor <;> intro <;> linarith

def kick (r a x : ℝ) := r*x+a

-- H068 | Order of unequal disturbances | With the same retained fraction r between impulses, reversing two increments changes the final signal by (1−r)(b−a), independent of the initial state.
theorem H068 (x r a b : ℝ) :
    kick r b (kick r a x)-kick r a (kick r b x) = (1-r)*(b-a) := by unfold kick;ring

-- H069 | Saturation under repeated equal taps | With a fixed increment a and 0 ≤ r < 1, every initial state converges to a/(1−r) under x ↦ rx+a.
theorem H069 (x r a : ℝ) (hr : 0 ≤ r) (hl : r < 1) :
    Tendsto (fun n => (kick r a)^[n] x) atTop (𝓝 (a/(1-r))) := by
  have hn : 1-r ≠ 0 := by linarith
  have aux : ∀ n : ℕ, (kick r a)^[n] x = r^n*(x-a/(1-r))+a/(1-r) := by
    intro n; induction n with
    | zero => simp
    | succ n ih =>
      rw [Function.iterate_succ_apply',ih,pow_succ]
      unfold kick; field_simp; ring
  have t := ((tendsto_pow_atTop_nhds_zero_of_lt_one hr hl).mul_const (x-a/(1-r))).add_const (a/(1-r))
  simp only [zero_mul,zero_add] at t
  exact t.congr (fun n => (aux n).symm)

-- H070 | Linear fatigue ignores order | For incremental linear damage a/A+b/B, regrouping a load history with the same totals cannot change damage. Compare the order sensitivity in H068.
theorem H070 (a b c d A B : ℝ) :
    (a/A+b/B)+(c/A+d/B)=(a+c)/A+(b+d)/B := by ring

def floorT (g v : ℝ) := 2*v/g
def wallT (L v : ℝ) := L/v

-- H071 | Dissipation reverses the tempo response | For common positive gravity and wall separation, the slower outgoing ball returns sooner above a floor and later between walls in zero gravity.
theorem H071 (g L v w : ℝ) (hg : 0 < g) (hl : 0 < L) (hv : 0 < v) (hw : v < w) :
    floorT g v < floorT g w ∧ wallT L w < wallT L v := by
  unfold floorT wallT
  exact ⟨div_lt_div_of_pos_right (by linarith) hg, div_lt_div_of_pos_left hl hv hw⟩

-- H072 | Reciprocal flight times | For a matched nonzero outgoing speed, the floor and wall time product is 2L/g, independent of restitution and impact count.
theorem H072 (g L v : ℝ) (hg : g ≠ 0) (hv : v ≠ 0) :
    floorT g v * wallT L v = 2*L/g := by unfold floorT wallT;field_simp;ring

-- H073 | Estimating restitution from imperfect clocks | Two acoustic onset intervals T+c₁ and eT+c₂ bias the naive ratio by (c₂−ec₁)/(T+c₁). Equal contact durations need not cancel.
theorem H073 (T e a b : ℝ) (h : T+a ≠ 0) :
    (e*T+b)/(T+a)-e = (b-e*a)/(T+a) := by field_simp;ring

-- H074 | Warm and reset impacts | At matched incoming height h>0 and negligible drag, the sign of the rebound-height difference is the sign of the restitution difference for nonnegative coefficients.
theorem H074 (h e f : ℝ) (hh : 0 < h) (he : 0 ≤ e) (hf : 0 ≤ f) :
    h*e^2 < h*f^2 ↔ e < f := by
  rw [← sq_lt_sq₀ he hf]; exact ⟨fun h => lt_of_mul_lt_mul_left h hh.le,fun h => mul_lt_mul_of_pos_left h hh⟩

-- H075 | Ideal accumulation of impacts | With initial impact speed u, gravity g>0 and constant 0≤e<1, the sum of all post-impact free-flight intervals is 2ue/[g(1−e)]. No finite contact duration is included.
theorem H075 (u e g : ℝ) (_hg : 0 < g) (he : 0 ≤ e) (hb : e < 1) :
    HasSum (fun n : ℕ => floorT g (u*e^(n+1))) (2*u*e/(g*(1-e))) := by
  have h := (hasSum_geometric_of_lt_one he hb).mul_left (2*u*e/g)
  convert h using 1
  · ext n; unfold floorT; rw [pow_succ]; ring
  · rw [div_mul_eq_div_div,div_eq_mul_inv (2*u*e/g) (1-e)]

-- H076 | Contact excludes finite accumulation | If n contacts have total duration S(n) ≥ nd for fixed d>0, cumulative time tends to infinity regardless of free-flight decay.
theorem H076 (S : ℕ → ℝ) (d : ℝ) (hd : 0 < d) (lo : ∀ n, n*d ≤ S n) :
    Tendsto S atTop atTop := by
  exact tendsto_atTop_mono lo (tendsto_natCast_atTop_atTop.atTop_mul_const hd)

-- H077 | Unbounded separation in time | For 0<e<1 and a positive first crossing time T, zero-gravity wall intervals T(1/e)^n diverge to infinity.
theorem H077 (T e : ℝ) (ht : 0 < T) (he : 0 < e) (hl : e < 1) :
    Tendsto (fun n : ℕ => T*(1/e)^n) atTop atTop := by
  exact (tendsto_pow_atTop_atTop_of_one_lt (show 1 < 1/e by rw [lt_div_iff₀ he];linarith)).const_mul_atTop ht

-- H078 | Total dissipated translational energy | In a repeated restitution model all normal kinetic energy K ultimately leaves that mode, even when infinitely many rebounds remain.
theorem H078 (K e : ℝ) (he : 0 ≤ e) (hl : e < 1) :
    HasSum (fun n : ℕ => K*(1-e^2)*(e^2)^n) K := by
  have le : e^2 < 1 := by nlinarith
  have h := (hasSum_geometric_of_lt_one (sq_nonneg e) le).mul_left (K*(1-e^2))
  rwa [mul_assoc,mul_inv_cancel₀ (by linarith : 1-e^2 ≠ 0),mul_one] at h

-- H079 | Exact gain per collision | For constant e>0 and T>0, local events per minute multiply by 1/e when flights shrink by e. A finite contact time c bounds the observed onset rate by 60/c.
theorem H079 (T e c : ℝ) (ht : 0 < T) (he : 0 < e) (hc : 0 < c) :
    60/(e*T) = (60/T)/e ∧ 60/(e*T+c) < 60/c := by
  constructor
  · ring
  · exact div_lt_div_of_pos_left (by norm_num) hc (by nlinarith [mul_pos he ht])

-- H080 | Infinite sequence of shrinking taps | If a cycle duration halves after each iteration, the total duration is twice the first, but the sum of squared durations is only four thirds of the first square. Pulse counts do not measure exposure.
theorem H080 (T : ℝ) : HasSum (fun n : ℕ => T*(1/2:ℝ)^n) (2*T) ∧
    HasSum (fun n : ℕ => (T*(1/2:ℝ)^n)^2) (4*T^2/3) := by
  constructor
  · convert (hasSum_geometric_of_lt_one (r:=(1/2:ℝ)) (by norm_num) (by norm_num)).mul_left T using 1
    ring
  · convert (hasSum_geometric_of_lt_one (r:=(1/4:ℝ)) (by norm_num) (by norm_num)).mul_left (T^2) using 1
    · ext n; rw [mul_pow,← pow_mul,Nat.mul_comm, pow_mul]; norm_num
    · ring

end
end Grip
