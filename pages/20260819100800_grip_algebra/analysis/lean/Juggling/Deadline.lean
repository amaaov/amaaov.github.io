import Juggling.Returns

namespace HoldingTopology.Tour

variable {n s p : Nat}

-- One step can add a new label to the observed set only on a capture.
private theorem extendSeen (a seen : State n) (i : Fin n)
    (contains : ∀ j, a j = true → seen j = true) :
    2 * weight (fun j => seen j || flip a i j) + weight a ≤
    2 * weight seen + weight (flip a i) + 1 := by
  have move := flipWeight a i
  by_cases old : seen i = true
  · have eq : (fun j => seen j || flip a i j) = seen := by
      funext j
      by_cases ji : j = i
      · subst j; simp [old]
      · cases hj : a j with
        | true => simp [flip, ji, contains j hj]
        | false => simp [flip, ji, hj]
    rw [eq]
    cases h : a i <;> simp [h] at move <;> omega
  · have off : a i = false := by
      cases h : a i
      · rfl
      · exact False.elim (old (contains i h))
    have eq : (fun j => seen j || flip a i j) = flip seen i := by
      funext j
      by_cases ji : j = i
      · subst j; simp [flip, old, off]
      · cases hj : a j with
        | true => simp [flip, ji, contains j hj]
        | false => simp [flip, ji, hj]
    rw [eq]
    have added := flipWeight seen i
    simp [off] at move
    simp [old] at added
    omega

def seen (w : Tour n s p) (t : Nat) : Nat → State n
  | 0 => w.state t
  | k+1 => fun i => seen w t k i || w.state (t+(k+1)) i

theorem seenAt (w : Tour n s p) (t k j : Nat) (i : Fin n) (le : j ≤ k)
    (held : w.state (t+j) i = true) : w.seen t k i = true := by
  induction k with
  | zero =>
    have : j = 0 := by omega
    subst j
    exact held
  | succ k ih =>
    rw [seen, Bool.or_eq_true]
    by_cases h : j = k+1
    · exact Or.inr (by rwa [← h])
    · exact Or.inl (ih (by omega))

theorem seenBound (w : Tour n s p) (t k : Nat) :
    2 * weight (w.seen t k) ≤ weight (w.state t) + weight (w.state (t+k)) + k := by
  induction k with
  | zero => simp [seen, Nat.two_mul]
  | succ k ih =>
    obtain ⟨i, step⟩ := w.adjacent (t+k)
    have h := extendSeen (w.state (t+k)) (w.seen t k) i
      (fun j => w.seenAt t k k j (Nat.le_refl k))
    rw [seen, ← Nat.add_assoc, step]
    omega

theorem deadlineBound (w : Tour n s p) {d : Nat} (deadline : w.Deadline d) : n ≤ d := by
  have size := w.needsRoom
  obtain ⟨a, eq⟩ := realizesWeight (n := n) (s+1) (by omega)
  obtain ⟨t, _, start⟩ := w.covers a (by unfold Inside Interior; omega)
  have every : weight (w.seen t d) = n := by
    apply (allHeld _).mpr
    intro i
    cases hi : w.state t i with
    | true => exact w.seenAt t d 0 i (Nat.zero_le d) hi
    | false =>
      obtain ⟨j, _, le, back⟩ := deadline t i hi
      exact w.seenAt t d j i le back
  have cap := (w.inside (t+d)).2
  have bound := w.seenBound t d
  rw [every, start, eq] at bound
  omega

end HoldingTopology.Tour
