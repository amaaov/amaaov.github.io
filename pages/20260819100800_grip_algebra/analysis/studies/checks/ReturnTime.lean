import Mathlib.Analysis.SpecificLimits.Normed
import Mathlib.Data.Fintype.Pi
import Mathlib.Tactic.Linarith

/- Finite-horizon first passage for independent, possibly unequal flip weights. -/
namespace Passage
open Filter Topology
noncomputable section
variable {n : ℕ} [NeZero n]
abbrev Cube (n : ℕ) := Fin n → Bool
def corner (b : Bool) : Cube n := fun _ => b
def toggle (i : Fin n) (x : Cube n) : Cube n := fun j => if j = i then !x j else x j
def exchange (i : Fin n) : Equiv.Perm (Cube n) where
  toFun := toggle i
  invFun := toggle i
  left_inv x := by funext j; by_cases h : j=i <;> simp [toggle, h]
  right_inv x := by funext j; by_cases h : j=i <;> simp [toggle, h]

structure Law (n : ℕ) where
  w : Fin n → ℝ
  pos : ∀ i, 0 < w i
  mass : ∑ i, w i = 1

variable (p : Law n)
def step (f : Cube n → ℝ) (x : Cube n) := 1 + ∑ i, p.w i * f (toggle i x)
def stop (f : Cube n → ℝ) (x : Cube n) :=
  if x = corner false ∨ x = corner true then 0 else step p f x
def wait : ℕ → Cube n → ℝ
  | 0 => fun _ => 0
  | t+1 => stop p (wait t)

omit [NeZero n] in
theorem mono (x : Cube n) : Monotone (fun t => wait p t x) := by
  apply monotone_nat_of_le_succ
  intro t
  induction t generalizing x with
  | zero => simp [wait, stop, step]; split <;> norm_num
  | succ t ih =>
    change stop p (wait p t) x ≤ stop p (wait p (t+1)) x
    unfold stop step
    split
    · exact le_rfl
    · exact add_le_add_left (Finset.sum_le_sum fun i _ =>
        mul_le_mul_of_nonneg_left (ih _) (p.pos i).le) _

omit [NeZero n] in
theorem nonneg (t : ℕ) (x : Cube n) : 0 ≤ wait p t x := mono p x (Nat.zero_le t)

omit [NeZero n] in
theorem opposite (t : ℕ) (x : Cube n) : wait p t (fun i => !x i) = wait p t x := by
  induction t generalizing x with
  | zero => rfl
  | succ t ih =>
    have rev (b : Bool) : (fun i => !x i) = corner b ↔ x = corner (!b) := by
      simp only [funext_iff, corner]
      apply forall_congr'; intro i; cases b <;> cases x i <;> decide
    simp only [wait, stop, rev, Bool.not_false, Bool.not_true, or_comm]
    split
    · rfl
    · unfold step; congr 1; apply Finset.sum_congr rfl; intro i _
      have eq : toggle i (fun j => !x j) = fun j => !(toggle i x j) := by
        funext j; by_cases h : j=i <;> simp [toggle, h]
      rw [eq, ih]

theorem balance (f : Cube n → ℝ) :
    (∑ x, stop p f x) + step p f (corner false) + step p f (corner true) =
      (2:ℝ)^n + ∑ x, f x := by
  have ne : (corner false : Cube n) ≠ corner true := fun h =>
    Bool.false_ne_true (congrFun h 0)
  have row (x : Cube n) : stop p f x + (if x = corner false then step p f x else 0)
      + (if x = corner true then step p f x else 0) = step p f x := by
    by_cases h : x = corner false
    · simp [h, stop, ne]
    · by_cases g : x = corner true <;> simp [stop,h,g,Ne.symm ne]
  have sum := Finset.sum_congr (s₁ := Finset.univ) rfl (fun x _ => row x)
  simp only [Finset.sum_add_distrib, Finset.sum_ite_eq', Finset.mem_univ, if_true] at sum
  rw [sum]
  simp only [step, Finset.sum_add_distrib, Finset.sum_const, nsmul_eq_mul, mul_one,
    Finset.card_univ, Cube, Fintype.card_fun, Fintype.card_bool, Fintype.card_fin,
    Nat.cast_pow, Nat.cast_ofNat]
  congr 1
  rw [Finset.sum_comm]
  calc
    _ = ∑ i, p.w i * ∑ x, f x := by
      apply Finset.sum_congr rfl; intro i _
      rw [← Finset.mul_sum]
      exact congrArg (p.w i * ·) (Fintype.sum_equiv (exchange i) _ f (fun _ => rfl))
    _ = _ := by rw [← Finset.sum_mul, p.mass, one_mul]

private theorem boundStep (x : Cube n) (t : ℕ) :
    step p (wait p t) x ≤ wait p (t+1) x + 2^n := by
  have bal := balance p (wait p t)
  have increase : (∑ y, wait p t y) ≤ ∑ y, stop p (wait p t) y :=
    Finset.sum_le_sum fun y _ => mono p y (Nat.le_succ t)
  have pos (y : Cube n) : 0 ≤ step p (wait p t) y :=
    add_nonneg zero_le_one (Finset.sum_nonneg fun i _ =>
      mul_nonneg (p.pos i).le (nonneg p _ _))
  have h := nonneg p (t+1) x
  by_cases a : x = corner false
  · subst x; linarith [pos (corner true)]
  by_cases b : x = corner true
  · subst x; linarith [pos (corner false)]
  rw [wait, stop, if_neg (not_or.mpr ⟨a,b⟩)]
  exact le_add_of_nonneg_right (by positivity)

theorem finite (x : Cube n) : BddAbove (Set.range fun t => wait p t x) := by
  suffices all : ∀ s : Finset (Fin n),
      ∃ c : ℝ, ∀ t, wait p t (fun i => decide (i ∈ s)) ≤ c by
    obtain ⟨c,h⟩ := all (Finset.univ.filter fun i => x i = true)
    refine ⟨c, ?_⟩
    rintro _ ⟨t,rfl⟩
    simpa using h t
  intro s
  induction s using Finset.induction_on with
  | empty =>
    refine ⟨0,fun t => ?_⟩
    cases t <;> simp [wait,stop,corner,show (fun _ : Fin n => false) = corner false from rfl]
  | @insert i s hi ih =>
    obtain ⟨c,h⟩ := ih
    refine ⟨(c+2^n)/p.w i,fun t => ?_⟩
    let y : Cube n := fun j => decide (j ∈ s)
    have eq : (fun j => decide (j ∈ insert i s)) = toggle i y := by
      funext j; by_cases e : j=i <;> simp [toggle,y,e,hi]
    rw [eq, le_div_iff₀ (p.pos i), mul_comm]
    have one : p.w i * wait p t (toggle i y) ≤ ∑ j, p.w j * wait p t (toggle j y) :=
      Finset.single_le_sum (f := fun j => p.w j * wait p t (toggle j y))
        (fun j _ => mul_nonneg (p.pos j).le (nonneg p _ _)) (Finset.mem_univ i)
    have b := boundStep p y t
    unfold step at b
    have hc : wait p (t+1) y ≤ c := h _
    linarith

def expected (x : Cube n) := ⨆ t, wait p t x

theorem recurrence (x : Cube n) : expected p x = stop p (expected p) x := by
  have limit (y : Cube n) : Tendsto (fun t => wait p t y) atTop (𝓝 (expected p y)) :=
    tendsto_atTop_ciSup (mono p y) (finite p y)
  have later : Tendsto (fun t : ℕ => t+1) atTop atTop :=
    tendsto_atTop_mono (fun t => Nat.le_succ t) tendsto_id
  apply tendsto_nhds_unique ((limit x).comp later)
  change Tendsto (fun t => stop p (wait p t) x) atTop (𝓝 (stop p (expected p) x))
  unfold stop step
  by_cases h : x = corner false ∨ x = corner true
  · simp only [if_pos h]; exact tendsto_const_nhds
  simp only [if_neg h]
  exact tendsto_const_nhds.add (tendsto_finset_sum _ fun i _ =>
    tendsto_const_nhds.mul (limit (toggle i x)))

theorem returnTime :
    2 * step p (expected p) (corner false) = 2^n := by
  have eq : step p (expected p) (corner true) = step p (expected p) (corner false) := by
    unfold step; congr 1; apply Finset.sum_congr rfl; intro i _
    have rev : toggle i (corner true) = (fun j => !toggle i (corner false) j) := by
      funext j; by_cases h : j=i <;> simp [toggle, corner, h]
    rw [rev]
    exact congrArg (p.w i * ·) (iSup_congr fun t => opposite p t _)
  have h := balance p (expected p)
  rw [← funext (recurrence p), eq] at h
  linarith

-- Histories are newest first. The next distribution may depend on the
-- entire history, including labels no longer visible in the current grip.
abbrev Policy (n : ℕ) := List (Fin n) → Cube n → Fin n → ℝ

variable (q : Policy n)

def adaptive : ℕ → List (Fin n) → Cube n → ℝ
  | 0, _, _ => 0
  | t+1, h, x =>
    if x = corner false ∨ x = corner true then 0
    else 1 + ∑ i, q h x i * adaptive t (i::h) (toggle i x)

-- Equal expected potential drop at every mixed history is sufficient.
-- Zero conditional probabilities are allowed.
theorem preserved (valid : ∀ h x i, 0 ≤ q h x i)
    (drift : ∀ h x, ¬(x = corner false ∨ x = corner true) →
      expected p x = 1 + ∑ i, q h x i * expected p (toggle i x))
    (h : List (Fin n)) (x : Cube n) :
    (⨆ t, adaptive q t h x) = expected p x := by
  have pos (y : Cube n) : 0 ≤ expected p y :=
    le_ciSup (finite p y) 0
  let C := ∑ y : Cube n, expected p y
  have cap (y : Cube n) : expected p y ≤ C :=
    Finset.single_le_sum (f := expected p) (fun z _ => pos z) (Finset.mem_univ y)
  have bound (t : ℕ) (g : List (Fin n)) (y : Cube n) :
      0 ≤ adaptive q t g y ∧ adaptive q t g y ≤ expected p y ∧
      (t : ℝ) * (expected p y - adaptive q t g y) ≤ C * adaptive q t g y := by
    induction t generalizing g y with
    | zero => simp [adaptive, pos]
    | succ t ih =>
      rw [adaptive]
      split
      · rename_i cornerHit
        have zero := recurrence p y
        rw [stop, if_pos cornerHit] at zero
        simp [zero]
      · rename_i mixed
        have step := drift g y mixed
        have lower := Finset.sum_nonneg (s := Finset.univ) fun i _ =>
          mul_nonneg (valid g y i) (ih (i::g) (toggle i y)).1
        have upper := Finset.sum_le_sum (s := Finset.univ) fun i _ =>
          mul_le_mul_of_nonneg_left (ih (i::g) (toggle i y)).2.1 (valid g y i)
        refine ⟨by linarith, by linarith, ?_⟩
        have tail := Finset.sum_le_sum (s := Finset.univ) fun i _ =>
          mul_le_mul_of_nonneg_left (ih (i::g) (toggle i y)).2.2 (valid g y i)
        simp only [mul_left_comm (q g y _) (t : ℝ), mul_left_comm (q g y _) C,
          ← Finset.mul_sum, mul_sub, Finset.sum_sub_distrib] at tail
        rw [Nat.cast_succ, step]
        have top := cap y
        rw [step] at top
        linarith
  have bounded : BddAbove (Set.range fun t => adaptive q t h x) := by
    exact ⟨expected p x, by rintro _ ⟨t,rfl⟩; exact (bound t h x).2.1⟩
  apply le_antisymm (ciSup_le fun t => (bound t h x).2.1)
  by_contra! less
  obtain ⟨t,ht⟩ := exists_nat_gt
    (C * expected p x / (expected p x - ⨆ j, adaptive q j h x))
  rw [div_lt_iff₀ (sub_pos.mpr less)] at ht
  have below := le_ciSup bounded t
  have hc : 0 ≤ C := le_trans (pos x) (cap x)
  exact (not_le.mpr ht) (le_trans (mul_le_mul_of_nonneg_left (sub_le_sub_left below _)
    (Nat.cast_nonneg t)) (le_trans (bound t h x).2.2 (mul_le_mul_of_nonneg_left (bound t h x).2.1 hc)))

end
end Passage
#print axioms Passage.returnTime
#print axioms Passage.preserved
