import Juggling.Periods

namespace Siteswap

variable {p : Nat}

def advance (d : Nat) (i : Fin p) : Fin p :=
  ⟨(i.val + d) % p, Nat.mod_lt _ (by have := i.isLt; omega)⟩

private theorem twice (a d : Nat) (i : Fin p) :
    advance a (advance d i) = advance (a+d) i := by
  apply Fin.ext
  simp only [advance, Nat.mod_add_mod, Nat.add_assoc, Nat.add_comm d a]

private theorem translation (d : Nat) : Bijective (advance (p := p) d) := by
  have undo (i : Fin p) : advance (p - d%p) (advance d i) = i := by
    have lt := Nat.mod_lt d (by have := i.isLt; omega : 0 < p)
    apply Fin.ext
    simp only [advance]
    rw [← Nat.add_mod_mod i.val d p, Nat.mod_add_mod, Nat.add_assoc,
      Nat.add_sub_of_le (Nat.le_of_lt lt), Nat.add_mod_right, Nat.mod_eq_of_lt i.isLt]
  constructor
  · intro i j same
    simpa only [undo] using congrArg (advance (p - d%p)) same
  · intro i
    exact ⟨advance (p - d%p) i, by rw [twice, Nat.add_comm, ← twice, undo]⟩

-- After removing the common shift a, the marked slots move by d.
-- Bijection requires exactly the same marking at both ends of each step.
theorem twoHeightCriterion (a d : Nat) (mark : Fin p → Bool) :
    Bijective (dest (fun i => if mark i then a+d else a)) ↔
      ∀ i, mark (advance d i) = mark i := by
  let f := dest (fun i => if mark i then a+d else a)
  have low (i : Fin p) (e : mark i = false) : f i = advance a i := by
    simp [f, dest, advance, e]
  have high (i : Fin p) (e : mark i = true) : f i = advance a (advance d i) := by
    rw [twice]
    simp [f, dest, advance, e]
  change Bijective f ↔ _
  constructor
  · rintro ⟨inj, onto⟩ i
    cases hi : mark i <;> cases hj : mark (advance d i) <;> try rfl
    · obtain ⟨x, hx⟩ := onto (advance a (advance d i))
      cases ex : mark x with
      | false =>
        rw [low x ex] at hx
        rw [(translation a).1 _ _ hx, hj] at ex
        contradiction
      | true =>
        rw [high x ex] at hx
        rw [(translation d).1 _ _ ((translation a).1 _ _ hx), hi] at ex
        contradiction
    · have eq := inj i (advance d i) ((high i hi).trans (low _ hj).symm)
      rw [← eq, hi] at hj
      contradiction
  · intro fixed
    constructor
    · intro i j eq
      cases hi : mark i <;> cases hj : mark j
      · rw [low _ hi, low _ hj] at eq
        exact (translation a).1 _ _ eq
      · rw [low _ hi, high _ hj] at eq
        rw [(translation a).1 _ _ eq, fixed, hj] at hi
        contradiction
      · rw [high _ hi, low _ hj] at eq
        rw [← (translation a).1 _ _ eq, fixed, hi] at hj
        contradiction
      · rw [high _ hi, high _ hj] at eq
        exact (translation d).1 _ _ ((translation a).1 _ _ eq)
    · intro y
      obtain ⟨j, rfl⟩ := (translation a).2 y
      cases hj : mark j with
      | false => exact ⟨j, low j hj⟩
      | true =>
        obtain ⟨i, rfl⟩ := (translation d).2 j
        exact ⟨i, high i ((fixed i).symm.trans hj)⟩

theorem twoHeightScale (a d : Nat) (mark : Fin p → Bool)
    (ok : Bijective (dest (fun i => if mark i then a+d else a))) (k : Nat) :
    Bijective (dest (fun i => k * (if mark i then a+d else a))) := by
  have scale (i : Fin p) : k * (if mark i then a+d else a) =
      (if mark i then k*a+k*d else k*a) := by split <;> simp [Nat.mul_add]
  simp only [scale]
  clear scale
  apply (twoHeightCriterion _ _ mark).2
  have fixed := (twoHeightCriterion _ _ mark).1 ok
  intro i
  induction k with
  | zero =>
    have id : advance 0 i = i := by
      apply Fin.ext
      simp [advance, Nat.mod_eq_of_lt i.isLt]
    rw [Nat.zero_mul, id]
  | succ k ih => rw [Nat.succ_mul, Nat.add_comm, ← twice, fixed, ih]

end Siteswap
