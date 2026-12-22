import Base
namespace Grip
open Filter Topology

-- H021 | Evenness at every span | In the floor construction with k hits per N steps, any r successive gaps span either floor(rN/k) or one step more, including across the cyclic seam.
theorem H021 (i r N k : ℕ) (hk : 0 < k) :
    (i+r)*N/k = i*N/k + r*N/k ∨ (i+r)*N/k = i*N/k + r*N/k + 1 := by
  let x := i*N
  let y := r*N
  rw [Nat.add_mul]
  change (x+y)/k = x/k+y/k ∨ (x+y)/k = x/k+y/k+1
  have a := Nat.div_add_mod x k
  have b := Nat.div_add_mod y k
  have c := Nat.div_add_mod (x+y) k
  have dx := Nat.mod_lt x hk
  have dy := Nat.mod_lt y hk
  have dz := Nat.mod_lt (x+y) hk
  have lo : k*(x/k+y/k) ≤ k*((x+y)/k) := by
    by_contra! h
    have := Nat.mul_le_mul_left k (show (x+y)/k+1 ≤ x/k+y/k by
      exact Nat.succ_le_of_lt (lt_of_mul_lt_mul_left h (Nat.zero_le k)))
    simp only [Nat.mul_add,Nat.mul_one] at this; omega
  have hi : k*((x+y)/k) < k*(x/k+y/k+2) := by
    simp only [Nat.mul_add,Nat.mul_two]; omega
  have := le_of_mul_le_mul_left lo hk
  have := lt_of_mul_lt_mul_left hi (Nat.zero_le k)
  omega

-- H022 | Minimum gap budget | k gaps each at least d ticks can fit an N-tick circle only if kd ≤ N. This also applies to irregular scores.
theorem H022 (k d N : ℕ) (g : ℕ → ℕ) (total : ∑ i ∈ Finset.range k, g i = N)
    (bound : ∀ i < k, d ≤ g i) : k*d ≤ N := by
  have h : (∑ _i ∈ Finset.range k, d) ≤ ∑ i ∈ Finset.range k, g i :=
    Finset.sum_le_sum (fun i hi => bound i (Finset.mem_range.mp hi))
  simpa [total] using h

-- H023 | Primitive phase return | For coprime event counts p,q, an integer shift m of the p-grid restores the q-grid exactly when p divides m.
theorem H023 (p q m : ℕ) (co : p.Coprime q) : p ∣ q*m ↔ p ∣ m :=
  ⟨co.dvd_of_dvd_mul_left, fun h => dvd_mul_of_dvd_right h q⟩

def eu (n k : ℕ) := (List.range k).map fun i => i*n/k
def E : List Nat := [1,0,1,0,1,0,0,1,0,1,0,0]
def C : List Nat := [1,0,1,0,1,0,1,0,0,1,0,0]
def words (x : List Nat) (k : ℕ) :=
  (List.range 12).map fun i => ((x++x).drop i).take k
def bursts (x y : List Nat) :=
  (List.range 12).filter fun i => 4 ≤ (((x++y).drop i).take 7).sum

-- H024 | Interlocking clocks | On the 70-tick grid, A every 14 from zero and B every 10 from nine merge in the same voice order as floor E(5,12) with the complement filled by B.
theorem H024 :
    (((List.range 70).filter fun t => t%14 == 0 || t%10 == 9).map
      (fun t => if t%14 = 0 then 1 else 0)) = E ∧
    (List.range 12).map (fun i => if i ∈ eu 12 5 then 1 else 0) = E ∧
    (List.range 12).map (fun i => if (i+7)%12 ∈ eu 12 7 then 0 else 1) = E := by decide +kernel

-- H025 | Short memory ambiguity | E and C have equal multisets of cyclic words through length four and different multisets at length five. A phase-blind order-three empirical transition fit cannot separate them.
theorem H025 : (∀ k : Fin 5, (words E k.val).Perm (words C k.val)) ∧
    ¬ (words E 5).Perm (words C 5) := by decide +kernel

-- H026 | Local burst detector | Of the twelve seven-step windows starting in any E or C phrase, exactly the first window of C contains four A events. This holds for both choices of successor.
theorem H026 : bursts E E = [] ∧ bursts E C = [] ∧ bursts C E = [0] ∧ bursts C C = [0] :=
  by decide +kernel

-- H027 | Sixteen-step obstruction | Every relative rotation of E(5,16) against E(7,16) shares a hit, despite four spare slots by count. At some rotation just one collision occurs.
def overlap16 (j : ℕ) := ((eu 16 5).filter (fun i => (i+j)%16 ∈ eu 16 7)).length
theorem H027 : (∀ j : Fin 16, 1 ≤ overlap16 j.val) ∧ overlap16 14 = 1 := by decide +kernel

-- H028 | Asymmetric recovery | Given full phase coverage with directed shortest waits r and D−r, a phase respecting recovery times a,b exists exactly when a+b ≤ D.
theorem H028 (a b D : ℝ) (ha : 0 ≤ a) (hb : 0 ≤ b) :
    (∃ r, 0 ≤ r ∧ r ≤ D ∧ a ≤ r ∧ b ≤ D-r) ↔ a+b ≤ D := by
  constructor
  · rintro ⟨r,_,_,h,g⟩; linarith
  · intro h; exact ⟨a,ha,by linarith,le_rfl,by linarith⟩

-- H029 | Best phase under uncertainty | The largest worst-case spare time is (D−a−b)/2, achieved by equalizing spare times. Feasibility assumes a+b ≤ D.
theorem H029 (a b D : ℝ) :
    (∀ r : ℝ, min (r-a) (D-r-b) ≤ (D-a-b)/2) ∧
    min ((D+a-b)/2-a) (D-(D+a-b)/2-b) = (D-a-b)/2 := by
  constructor
  · intro r; exact le_trans (show min (r-a) (D-r-b) ≤ (D-a-b)/2 by
      linarith [min_le_left (r-a) (D-r-b),min_le_right (r-a) (D-r-b)]) le_rfl
  · rw [show (D+a-b)/2-a=(D-a-b)/2 by ring, show D-(D+a-b)/2-b=(D-a-b)/2 by ring,min_self]

-- H030 | Duration and fragmentation | At fixed dwell d in [0,1] beats, three occupied slots per five give equal free time for gaps 2,1,2 and 1,1,3. Their longest free intervals differ by one beat.
theorem H030 (d : ℝ) (hd : 0 ≤ d ∧ d ≤ 1) :
    (2-d)+(1-d)+(2-d) = (1-d)+(1-d)+(3-d) ∧
    max (1-d) (3-d) - max (2-d) (1-d) = 1 ∧ 0 ≤ 1-d := by
  rw [max_eq_right (by linarith : 1-d ≤ 3-d),max_eq_left (by linarith : 1-d ≤ 2-d)]
  exact ⟨by ring, by ring, by linarith⟩

def walk (p q x : ℝ) := (1-x)*p+x*(1-q)
noncomputable def eqC (p q : ℝ) := p/(p+q)

-- H031 | Stationary cluster fraction | For nonnegative Markov transition probabilities p,q with p+q positive, the only fixed cluster fraction is p/(p+q).
theorem H031 (p q x : ℝ) (h : p+q ≠ 0) : walk p q x = x ↔ x = eqC p q := by
  unfold walk eqC; rw [eq_div_iff h]; constructor <;> intro t <;> linarith

-- H032 | Loss of initial memory | Two initial cluster fractions differ after n steps by their initial difference times (1−p−q)^n. Negative factors alternate in sign.
theorem H032 (p q x y : ℝ) (n : ℕ) :
    (walk p q)^[n] x - (walk p q)^[n] y = (1-p-q)^n * (x-y) := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Function.iterate_succ_apply', Function.iterate_succ_apply', pow_succ]
    have w : ∀ a b, walk p q a - walk p q b = (1-p-q)*(a-b) := by intros; unfold walk; ring
    rw [w,ih]; ring

-- H033 | Directional balance | In stationarity the E→C and C→E fluxes coincide and each is pq/(p+q). This counts transition pairs per boundary, rather than visits to C.
theorem H033 (p q : ℝ) (h : p+q ≠ 0) :
    (1-eqC p q)*p = p*q/(p+q) ∧ eqC p q*q = p*q/(p+q) := by
  unfold eqC; constructor <;> field_simp; ring

-- H034 | Same occupancy, different persistence | Scaling both rates by the same positive factor preserves the stationary fraction and scales one-way switch flux by that factor. Apply only while rates stay in [0,1].
theorem H034 (p q k : ℝ) (hk : k ≠ 0) :
    eqC (k*p) (k*q) = eqC p q ∧ eqC (k*p) (k*q)*(k*q) = k*(eqC p q*q) := by
  have h : eqC (k*p) (k*q) = eqC p q := by
    unfold eqC; rw [← mul_add, mul_div_mul_left _ _ hk]
  exact ⟨h,by rw [h];ring⟩

def survival (h : ℕ → ℝ) (n : ℕ) := ∏ i ∈ Finset.range n, (1-h i)

-- H035 | Partition of first-loss probability | With conditional hazards h, failure mass across all n opportunities telescopes to 1 minus survival. No independent exposures are required.
theorem H035 (h : ℕ → ℝ) (n : ℕ) :
    (∑ i ∈ Finset.range n, survival h i*h i) = 1-survival h n := by
  induction n with
  | zero => simp [survival]
  | succ n ih =>
    rw [Finset.sum_range_succ,ih]
    unfold survival; rw [Finset.prod_range_succ]; ring

-- H036 | Equal total hazard need not give equal survival | Balancing two hazard probabilities at their arithmetic mean raises two-step survival by one quarter of their squared difference.
theorem H036 (a b : ℝ) : (1-(a+b)/2)^2 - (1-a)*(1-b) = (a-b)^2/4 := by ring

-- H037 | First forbidden phrase | Starting in E, the chance of at least one E→C in n opportunities is 1−(1−p)^n when each conditional switch chance before the first C is p.
theorem H037 (p : ℝ) (n : ℕ) : (∑ i ∈ Finset.range n, (1-p)^i * p) = 1-(1-p)^n := by
  simpa [survival] using H035 (fun _ => p) n

-- H038 | Recovery time series | For constant positive recovery probability q up to one, the sum of all non-recovery tails, counting the initial state, is 1/q phrases.
theorem H038 (q : ℝ) (hq : 0 < q) (hb : q ≤ 1) :
    HasSum (fun n : ℕ => (1-q)^n) (1/q) := by
  simpa [one_div] using hasSum_geometric_of_lt_one (r := 1-q) (by linarith) (by linarith)

-- H039 | Persistent risk at infinite horizon | A fixed positive hazard at most one drives survival to zero as the exposure count tends to infinity.
theorem H039 (p : ℝ) (h : 0 < p) (b : p ≤ 1) :
    Tendsto (fun n => survival (fun _ => p) n) atTop (𝓝 0) := by
  simpa [survival] using tendsto_pow_atTop_nhds_zero_of_lt_one (r:=1-p) (by linarith) (by linarith)

-- H040 | Infinite exposure with survivors | With h(i)=1/(i+2)^2 the survival product equals (n+2)/(2n+2) and tends to one half despite strictly positive hazards.
noncomputable def thin (i : ℕ) : ℝ := 1/((i:ℝ)+2)^2
theorem H040 : (∀ n, survival thin n = ((n:ℝ)+2)/(2*n+2)) ∧
    Tendsto (survival thin) atTop (𝓝 (1/2)) := by
  have aux : ∀ n, survival thin n = ((n:ℝ)+2)/(2*n+2) := by
    intro n; induction n with
    | zero => norm_num [survival]
    | succ n ih =>
      unfold survival at *
      rw [Finset.prod_range_succ,ih]; unfold thin; push_cast
      field_simp; ring
  refine ⟨aux,?_⟩
  have h := (tendsto_one_div_add_atTop_nhds_zero_nat.const_mul (1/2 : ℝ)).const_add (1/2 : ℝ)
  simp only [mul_zero,add_zero] at h
  refine h.congr ?_
  intro n
  rw [aux]; field_simp; ring
end Grip
