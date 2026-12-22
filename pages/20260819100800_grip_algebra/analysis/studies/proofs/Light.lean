import Base
namespace Grip
noncomputable section
open Filter Topology

/- X and Y are rest energies, not masses. All momenta in the invariant are multiplied by c. -/
def inv2 (energy pc : ℝ) := energy^2-pc^2

-- H081 | Two rays can carry invariant mass | For counterpropagating light energies a and b the squared rest energy is 4ab. For parallel rays with the same energies it is zero.
theorem H081 (a b : ℝ) : inv2 (a+b) (a-b) = 4*a*b ∧ inv2 (a+b) (a+b) = 0 := by
  unfold inv2; constructor <;> ring

-- H082 | An imbalanced light box | At fixed total E and nonnegative opposite beam energies, the maximum squared rest energy of the radiation alone is E². Equality requires equal beams.
theorem H082 (a b E : ℝ) (total : a+b=E) :
    inv2 E (a-b) ≤ E^2 ∧ (inv2 E (a-b) = E^2 ↔ a=b) := by
  subst E; unfold inv2
  constructor
  · nlinarith [sq_nonneg (a-b)]
  · constructor
    · intro h; exact sub_eq_zero.mp (sq_eq_zero_iff.mp (by linarith : (a-b)^2=0))
    · intro h; rw [h];ring

-- H083 | Two-photon pair threshold | For dot product z of unit direction vectors and incident energies a,b, the invariant meets the rest-energy threshold of a pair of equal rest energy X iff ab(1−z) ≥ 2X². This is purely kinematic.
theorem H083 (a b z X : ℝ) :
    (2*X)^2 ≤ (a+b)^2-(a^2+b^2+2*a*b*z) ↔ 2*X^2 ≤ a*b*(1-z) := by
  constructor <;> intro h <;> linarith

-- H084 | Photon emission and recoil | A body initially at rest with rest energy X emits a photon of energy U. The remnant with rest energy Y obeys U=(X²−Y²)/(2X), using recoil momentum U/c.
theorem H084 (X U Y : ℝ) (hx : 0 < X) (mass : inv2 (X-U) U = Y^2) :
    U=(X^2-Y^2)/(2*X) := by
  unfold inv2 at mass; apply (eq_div_iff (by positivity : 2*X ≠ 0)).mpr; linarith

-- H085 | Absorption is not a rest-energy deposit of U | A free absorber initially at rest gains positive rest energy strictly less than the incoming photon energy when it retains the photon momentum.
theorem H085 (X U Y : ℝ) (hx : 0 < X) (hu : 0 < U) (hy : 0 ≤ Y)
    (mass : inv2 (X+U) U = Y^2) : X < Y ∧ Y < X+U := by
  unfold inv2 at mass
  rw [← sq_lt_sq₀ hx.le hy, ← sq_lt_sq₀ hy (by positivity : 0 ≤ X+U)]
  constructor <;> nlinarith [mul_pos hx hu,sq_pos_of_pos hu]

-- H086 | Free mirror redshift | For exact back-reflection from a body initially at rest, if its rest energy X stays fixed the outgoing energy is XU/(X+2U). A finite free mirror cannot return the full incident photon energy.
theorem H086 (X U V : ℝ) (hx : 0 < X) (hu : 0 < U)
    (mass : inv2 (X+U-V) (U+V) = X^2) : V = X*U/(X+2*U) ∧ V < U := by
  unfold inv2 at mass
  have h : V = X*U/(X+2*U) := by
    apply (eq_div_iff (by positivity : X+2*U ≠ 0)).mpr; linarith
  refine ⟨h,?_⟩; rw [h, div_lt_iff₀ (by positivity)]; nlinarith [sq_pos_of_pos hu]

-- H087 | Radiation support | At normal incidence with no transmission and reflectivity R, the stationary-target force (1+R)P/c meets Mg exactly when P ≥ Mgc/(1+R). Ignore thermal reradiation recoil.
theorem H087 (P M g R c : ℝ) (hc : 0 < c) (hr : 0 ≤ R) :
    M*g ≤ (1+R)*P/c ↔ M*g*c/(1+R) ≤ P := by
  rw [le_div_iff₀ hc,div_le_iff₀ (by positivity)];rw [mul_comm P]

-- H088 | Net impulse in a sealed cavity | A directed light packet emits, reverses direction on a mirror and is completely reabsorbed. The three body impulses sum to zero even with different incident and reflected energies.
theorem H088 (U V c : ℝ) : -U/c+(U+V)/c-V/c = 0 := by ring

-- H089 | Internal transfer displaces the housing | For an isolated enclosure with fixed total energy E, moving energy U from one end to the other over length L while keeping the energy moment fixed requires housing translation −UL/E between stationary endpoints.
theorem H089 (E U L x y : ℝ) (he : 0 < E)
    (moment : E*x = (E-U)*y+U*(y+L)) : y-x= -(U*L)/E := by
  apply (eq_div_iff he.ne').mpr; linarith

-- H090 | Cavity leakage | For two fixed mirrors with energy reflectivities A,B, n completed round trips leave E(AB)^n in the pulse. The partition between the two mirrors does not affect that sampled value.
theorem H090 (A B E : ℝ) (n : ℕ) :
    (fun x : ℝ => B*(A*x))^[n] E = E*(A*B)^n := by
  induction n with
  | zero => simp
  | succ n ih => rw [Function.iterate_succ_apply',ih,pow_succ];ring

-- H091 | Atomic grid mismatch | Five SI seconds contain an exact multiple of 70 caesium reference periods. They cannot be partitioned into 12 equal integral counts. This imposes no discrete time ontology.
theorem H091 : 5*9192631770 = 70*656616555 ∧
    ¬ ∃ k : ℕ, 5*9192631770 = 12*k := by omega

-- H092 | Quantization without drift | An integer scheduler carrying the remainder when dividing r ticks into n slots keeps cumulative error below one tick for every prefix, regardless of score length.
theorem H092 (r n k : ℕ) (hn : 0 < n) :
    n*(k*r/n) ≤ k*r ∧ k*r < n*(k*r/n)+n := by
  have := Nat.div_add_mod (k*r) n
  have := Nat.mod_lt (k*r) hn
  omega

private theorem evenSquare (a : ℕ) (h : a^2 % 2 = 0) : ∃ k, a = 2*k := by
  rw [pow_two,Nat.mul_mod] at h
  have ha := Nat.mod_lt a (by decide : 0 < 2)
  by_cases odd : a%2=1
  · rw [odd] at h; contradiction
  · exact ⟨a/2, by omega⟩

-- H093 | Exact synchrony and irrational tempo | Two clocks starting together in ratio √2 have no subsequent exact common onset. No positive count b and integral a satisfy a²=2b². Arbitrarily close approaches are a different question.
theorem H093 (b : ℕ) (hb : 0 < b) (a : ℕ) : a^2 ≠ 2*b^2 := by
  induction b using Nat.strong_induction_on generalizing a with
  | h b ih =>
    intro h
    obtain ⟨x,hx⟩ := evenSquare a (by omega)
    rw [hx] at h
    have hh : b^2 = 2*x^2 := by nlinarith
    obtain ⟨y,hy⟩ := evenSquare b (by omega)
    rw [hy] at hh
    exact ih y (by omega) (by omega) x (by nlinarith)

-- H094 | Finite propagation bounds feedback | If the next decision requires a return signal over distance L at speed at most c, the event rate f per second obeys 2Lf ≤ c. Feed-forward rhythms do not require this feedback.
theorem H094 (L c f : ℝ) (hc : 0 < c) (hf : 0 < f) :
    2*L/c ≤ 1/f ↔ 2*L*f ≤ c := by rw [div_le_div_iff₀ hc hf,one_mul]

-- H095 | Energy–resolution trade for a photon clock | With N photons at frequency ν and one cycle duration T=1/ν, the total packet energy times T is Nh. This identity concerns the carrier period.
theorem H095 (N : ℕ) (h ν T : ℝ) (cycle : ν*T=1) :
    (N*h*ν)*T = N*h := by rw [mul_assoc,cycle,mul_one]

-- H096 | No universal finite event ceiling in a point model | For every finite CPM bound B there is a strictly positive period whose reciprocal rate in events per minute exceeds B. No object size or response time is assumed.
theorem H096 (B : ℝ) (hb : 0 ≤ B) : ∃ t : ℝ, 0 < t ∧ B < 60/t := by
  refine ⟨60/(B+1),by positivity,?_⟩
  rw [div_div_eq_mul_div]; linarith

-- H097 | Irreversible heat flow | For positive Q sent from H to C with 0<C<H, the reservoir entropy change Q/C−Q/H is strictly positive even though the net energy change is zero.
theorem H097 (Q H C : ℝ) (hq : 0 < Q) (hc : 0 < C) (ht : C < H) :
    0 < Q/C-Q/H := sub_pos.mpr (div_lt_div_of_pos_left hq hc ht)

-- H098 | Work bound from entropy | If heat Q is drawn from H and R is rejected to C in a cyclic engine with nonnegative reservoir entropy change, its work cannot exceed Q(1−C/H).
theorem H098 (Q R H C : ℝ) (hh : 0 < H) (hc : 0 < C)
    (second : Q/H ≤ R/C) : Q-R ≤ Q*(1-C/H) := by
  rw [div_le_div_iff₀ hh hc] at second
  apply le_of_mul_le_mul_right _ hh
  rw [mul_assoc Q,sub_mul,sub_mul,one_mul,div_mul_cancel₀ _ hh.ne']
  linarith

-- H099 | Finite reservoirs with equal total energy | For two identical constant-capacity bodies starting at H,C and ending at a reversible common temperature s with s²=HC, maximum extracted work per heat capacity is (√H−√C)². It vanishes at equal temperature.
theorem H099 (H C s : ℝ) (hh : 0 ≤ H) (hc : 0 ≤ C) (hs : 0 ≤ s)
    (iso : s^2 = H*C) : H+C-2*s = (Real.sqrt H - Real.sqrt C)^2 := by
  have h : s = Real.sqrt H * Real.sqrt C := by
    rw [← Real.sqrt_mul hh,← iso,Real.sqrt_sq hs]
  rw [h, sub_sq, Real.sq_sqrt hh, Real.sq_sqrt hc]; ring

-- H100 | Lower bound on radiant energy per supported cycle | For N gravity-supported periods T and reflectivity 0≤R≤1, the integrated incident energy needed to deliver impulse MgNT is at least MgNTc/2 with normal incidence and a stationary surface.
theorem H100 (N : ℕ) (T M g c R U : ℝ) (hc : 0 < c) (hr : R ≤ 1) (hu : 0 ≤ U)
    (budget : M*g*N*T ≤ (1+R)*U/c) : M*g*N*T*c/2 ≤ U := by
  rw [le_div_iff₀ hc] at budget
  nlinarith [mul_le_mul_of_nonneg_right hr hu]
end
end Grip
