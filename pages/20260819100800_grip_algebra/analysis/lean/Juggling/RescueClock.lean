import Std

namespace HoldingTopology.RescueClock

-- Each row lists the labels eligible at one future catch opportunity.
abbrev Pool := Nat → Bool

def without (p : Pool) (x : Nat) : Pool := fun y => p y && decide (y ≠ x)

def best (score : Nat → Nat) (base : Nat) : List Nat → Nat
  | [] => base
  | x :: xs => max (score x) (best score base xs)

theorem upper {score : Nat → Nat} {base b : Nat} {xs : List Nat} :
    best score base xs ≤ b ↔ base ≤ b ∧ ∀ x ∈ xs, score x ≤ b := by
  induction xs with
  | nil => simp [best]
  | cons x xs ih => simp [best, Nat.max_le, ih, and_left_comm]

def saves : List (List Nat) → Pool → Nat
  | [], _ => 0
  | row :: rest, p => best (fun x => if p x then saves rest (without p x) + 1 else 0)
      (saves rest p) row

theorem limits (row : List Nat) (rest : List (List Nat)) (p : Pool) :
    saves rest p ≤ saves (row :: rest) p ∧
    ∀ x ∈ row, p x = true → saves rest (without p x) + 1 ≤ saves (row :: rest) p := by
  have le := Nat.le_refl (saves (row :: rest) p)
  rw [saves, upper] at le
  exact ⟨le.1, fun x hx ok => by simpa [ok] using le.2 x hx⟩

theorem mono (slots : List (List Nat)) (p q : Pool) (sub : ∀ i, p i = true → q i = true) :
    saves slots p ≤ saves slots q := by
  induction slots generalizing p q with
  | nil => exact Nat.le_refl _
  | cons row rest ih =>
    obtain ⟨wait,take⟩ := limits row rest q
    rw [saves, upper]
    refine ⟨Nat.le_trans (ih p q sub) wait, ?_⟩
    intro x hx
    split
    · next ok =>
      apply Nat.le_trans _ (take x hx (sub x ok))
      apply Nat.succ_le_succ (ih _ _ ?_)
      simp only [without, Bool.and_eq_true]
      exact fun i h => ⟨sub i h.1,h.2⟩
    · omega

-- Losing access to one label can reduce the optimum by at most one.
theorem oneLabel (slots : List (List Nat)) (p : Pool) (z : Nat) :
    saves slots p ≤ saves slots (without p z) + 1 := by
  induction slots generalizing p with
  | nil => simp [saves]
  | cons row rest ih =>
    obtain ⟨wait,take⟩ := limits row rest (without p z)
    rw [saves, upper]
    constructor
    · have := ih p
      omega
    intro x hx
    split
    · next ok =>
      by_cases eq : x = z
      · subst x
        omega
      · have ht := take x hx (by simp [without, ok, eq])
        have hi := ih (without p x)
        have swap : without (without p x) z = without (without p z) x := by
          funext i
          simp [without, Bool.and_assoc, Bool.and_comm, Bool.and_left_comm]
        rw [swap] at hi
        omega
    · omega

theorem waitCost (row : List Nat) (rest : List (List Nat)) (p : Pool) :
    saves rest p ≤ saves (row :: rest) p ∧ saves (row :: rest) p ≤ saves rest p + 1 := by
  refine ⟨(limits row rest p).1, ?_⟩
  rw [saves, upper]
  refine ⟨by omega, ?_⟩
  intro x _
  have := mono rest (without p x) p (by simp [without]; intros; assumption)
  split <;> omega

theorem catchCost (row : List Nat) (rest : List (List Nat)) (p : Pool)
    (x : Nat) (member : x ∈ row) (ok : p x = true) :
    saves rest (without p x) + 1 ≤ saves (row :: rest) p ∧
    saves (row :: rest) p ≤ saves rest (without p x) + 2 := by
  have := (waitCost row rest p).2
  have := oneLabel rest p x
  exact ⟨(limits row rest p).2 x member ok, by omega⟩

-- A harmful catch consumes both a necessary slot and a label that
-- every optimal plan on the remaining slots would otherwise use.
theorem harmful (row : List Nat) (rest : List (List Nat)) (p : Pool) (x : Nat) :
    saves rest (without p x) + 1 < saves (row :: rest) p ↔
    saves rest p < saves (row :: rest) p ∧ saves rest (without p x) < saves rest p := by
  have := waitCost row rest p
  have := oneLabel rest p x
  omega

-- f and f' count live returns. z labels expire, b are caught.
-- u and u' count unavoidable misses among the live returns.
theorem lossBalance (f f' r r' z b u u' cost : Nat)
    (live : f = f' + z + b) (old : f = r + u) (new : f' = r' + u')
    (change : r = r' + b + cost) : u + cost = z + u' := by
  omega

end HoldingTopology.RescueClock
