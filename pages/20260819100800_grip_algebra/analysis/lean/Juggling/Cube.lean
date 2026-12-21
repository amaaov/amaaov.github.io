import Juggling.Retention

namespace HoldingTopology

variable {n : Nat}

private theorem succNotZero (i : Fin n) : i.succ ≠ 0 := by
  intro eq
  have := congrArg Fin.val eq
  simp at this

def flip (h : State n) (i : Fin n) : State n := fun j => if j = i then !h j else h j

@[simp] theorem flipTwice (h : State n) (i : Fin n) : flip (flip h i) i = h := by
  funext j
  by_cases eq : j = i <;> simp [flip, eq]

theorem weightSucc (h : State (n+1)) :
    weight h = weight (fun i : Fin n => h i.succ) + (if h 0 then 1 else 0) := by
  simp [weight, List.ofFn_succ, List.count_cons]

theorem flipWeight (h : State n) (i : Fin n) :
    weight (flip h i) + (if h i then 1 else 0) =
      weight h + (if h i then 0 else 1) := by
  induction n with
  | zero => exact Fin.elim0 i
  | succ n ih =>
    rw [weightSucc, weightSucc h]
    cases i using Fin.cases with
    | zero => cases e : h 0 <;> simp [flip, e, succNotZero]
    | succ i =>
      specialize ih (fun j => h j.succ) i
      simp only [flip, Fin.succ_inj, Ne.symm (succNotZero i), ↓reduceIte] at ih ⊢
      rw [Nat.add_right_comm, Nat.add_right_comm (weight (fun j : Fin n => h j.succ))]
      exact congrArg (fun x => x + (if h 0 then 1 else 0)) ih

def distance (a b : State n) := weight (fun i => a i != b i)

theorem distanceZero (a b : State n) : distance a b = 0 ↔ a = b := by
  have pos := hasHeld (fun i => a i != b i)
  rw [show distance a b = 0 ↔ ¬ 0 < distance a b by omega]
  simp [distance, pos, funext_iff]

theorem flipDistance (a b : State n) (i : Fin n) (different : a i ≠ b i) :
    distance (flip a i) b + 1 = distance a b := by
  have eq : (fun j => flip a i j != b j) = flip (fun j => a j != b j) i := by
    funext j
    by_cases same : j = i
    · subst j
      cases ha : a i <;> cases hb : b i <;> simp [flip, ha, hb]
    · simp [flip, same]
  unfold distance
  rw [eq]
  simpa [different] using flipWeight (fun j => a j != b j) i

theorem weightStrict (a b : State n) (le : ∀ i, a i = true → b i = true) :
    weight a ≤ weight b ∧ (weight a = weight b → a = b) := by
  induction n with
  | zero =>
    have eq : a = b := funext fun i => Fin.elim0 i
    simp [eq]
  | succ n ih =>
    obtain ⟨bound, strict⟩ := ih (fun i => a i.succ) (fun i => b i.succ)
      (fun i => le i.succ)
    have first := le 0
    rw [weightSucc, weightSucc b]
    constructor
    · cases ha : a 0 <;> cases hb : b 0 <;> simp [ha, hb] at first ⊢ <;> omega
    · intro same
      have head : a 0 = b 0 := by
        cases ha : a 0 <;> cases hb : b 0 <;> simp [ha, hb] at first same ⊢ <;> omega
      rw [head] at same
      have tail := strict (Nat.add_right_cancel same)
      funext i
      cases i using Fin.cases with
      | zero => exact head
      | succ j => exact congrFun tail j

theorem canRelease (a b : State n) (ne : a ≠ b) (le : weight b ≤ weight a) :
    ∃ i, a i = true ∧ b i = false := by
  apply Classical.byContradiction
  intro no
  have mono : ∀ i, a i = true → b i = true := by
    intro i hi
    cases hb : b i with
    | false => exact False.elim (no ⟨i, hi, hb⟩)
    | true => rfl
  obtain ⟨bound, strict⟩ := weightStrict a b mono
  exact ne (strict (by omega))

theorem realizesWeight (k : Nat) (bound : k ≤ n) : ∃ h : State n, weight h = k := by
  induction n generalizing k with
  | zero =>
    refine ⟨fun _ => false, ?_⟩
    have := weightBound (n := 0) (fun _ => false)
    omega
  | succ n ih =>
    cases k with
    | zero => exact ⟨fun _ => false, by
        have none : ¬ 0 < weight (n := n+1) (fun _ => false) := by
          rw [hasHeld]
          simp
        omega⟩
    | succ k =>
      obtain ⟨h, eq⟩ := ih k (by omega)
      refine ⟨Fin.cases true h, ?_⟩
      rw [weightSucc]
      simp [eq]

end HoldingTopology
