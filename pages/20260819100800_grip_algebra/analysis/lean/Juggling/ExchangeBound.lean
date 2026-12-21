import Juggling.Neighbours

namespace Siteswap

variable {p : Nat}

private theorem slotCount : ∀ (i : Fin p), (List.finRange p).count i = 1 := by
  induction p with
  | zero => intro i; exact Fin.elim0 i
  | succ p ih =>
    intro i
    rw [List.finRange_succ, List.count_cons]
    refine Fin.cases ?_ (fun j => ?_) i
    · simp [List.count_eq_countP, List.countP_map, Function.comp_def]
      intro a _ eq
      have impossible : a.val + 1 = 0 := congrArg Fin.val eq
      omega
    · have ne : (0 : Fin (p+1)) ≠ j.succ := by
        intro eq
        have impossible : 0 = j.val + 1 := congrArg Fin.val eq
        omega
      rw [if_neg (by simp only [beq_iff_eq]; exact ne), Nat.add_zero]
      refine Eq.trans ?_ (ih j)
      rw [List.count_eq_countP, List.count_eq_countP, List.countP_map]
      apply List.countP_congr
      intro x _
      simp only [Function.comp_apply, beq_iff_eq, Fin.ext_iff, Fin.val_succ]
      omega

private theorem permuteSlots (f : Fin p → Fin p) (ok : Bijective f) :
    ((List.finRange p).map f).Perm (List.finRange p) := by
  apply List.perm_iff_count.mpr
  intro i
  obtain ⟨j, rfl⟩ := ok.2 i
  rw [slotCount, ← slotCount j, List.count_eq_countP, List.count_eq_countP, List.countP_map]
  apply List.countP_congr
  intro x _
  simp only [Function.comp_apply, beq_iff_eq]
  exact ⟨ok.1 x j, congrArg f⟩

private theorem pairSum (h f : Fin p → Nat) (limit : Nat) (bound : ∀ i, h i + f i ≤ limit)
    (xs : List (Fin p)) :
    (xs.map h).sum + (xs.map f).sum ≤ xs.length * limit := by
  induction xs with
  | nil => simp
  | cons i xs ih =>
    simp only [List.map_cons, List.sum_cons, List.length_cons, Nat.succ_mul]
    have := bound i
    omega

/-- Without a coincident release and catch, twice the mean height is at most H + 2. -/
theorem noExchangeBound (h : Fin p → Nat) (valid : Bijective (dest h))
    (H : Nat) (cap : ∀ i, h i ≤ H)
    (apart : ∀ i, 2 < h i → h (preceding (dest h i)) ≤ 2) :
    2 * ((List.finRange p).map h).sum ≤ p * (H + 2) := by
  let f := preceding ∘ dest h
  have ok : Bijective f := by
    constructor
    · intro a b eq
      apply valid.1
      simpa only [f, Function.comp_apply, followingPreceding] using congrArg following eq
    · intro b
      obtain ⟨a, ha⟩ := valid.2 (following b)
      exact ⟨a, by simp only [f, Function.comp_apply, ha, precedingFollowing]⟩
  have same := permSum ((permuteSlots f ok).map h)
  rw [List.map_map] at same
  have bound : ∀ i, h i + (h ∘ f) i ≤ H + 2 := by
    intro i
    have := cap i
    have := cap (f i)
    have sep : 2 < h i → h (f i) ≤ 2 := apart i
    simp only [Function.comp_apply]
    omega
  have total := pairSum h (h ∘ f) (H + 2) bound (List.finRange p)
  rw [same, List.length_finRange] at total
  omega

end Siteswap
