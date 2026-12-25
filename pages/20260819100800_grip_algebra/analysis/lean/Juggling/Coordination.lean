import Juggling.Retention

namespace HoldingTopology.Coordination

-- At a single instant both settings of A are mixed exactly when B and C differ.
theorem opening (b c : Bool) :
    (∀ a : Bool, sign [a,b,c] = (true,true)) ↔ b ≠ c := by
  cases b <;> cases c <;> decide

-- The old and new trace of A can differ on several disjoint intervals.
theorem edit {Time : Type} (a a' b c : Time → Bool)
    (held : ∀ t, sign [a t,b t,c t] = (true,true)) :
    (∀ t, sign [a' t,b t,c t] = (true,true)) ↔
      ∀ t, a t ≠ a' t → b t ≠ c t := by
  constructor
  · intro valid t changed
    apply (opening _ _).mp
    intro bit
    have choices : bit = a t ∨ bit = a' t := by
      cases ha : a t <;> cases hb : a' t <;> cases bit <;> simp_all
    rcases choices with h | h
    · rw [h]; exact held t
    · rw [h]; exact valid t
  · intro fit t
    by_cases h : a t = a' t
    · rw [← h]; exact held t
    exact (opening _ _).mpr (fit t h) _

-- A sample is an allowed displacement. Different labels may choose independently.
theorem persistent {n : Nat} {Sample : Type} (bits : Fin n → Sample → Bool) (value : Bool) :
    (∀ pick : Fin n → Sample, ∃ i, bits i (pick i) = value) ↔
      ∃ i, ∀ s, bits i s = value := by
  constructor
  · intro all
    apply Classical.byContradiction; intro absent
    have avoid : ∀ i, ∃ s, bits i s ≠ value := by
      intro i
      apply Classical.byContradiction; intro h
      exact absent ⟨i, fun s => Classical.byContradiction fun ne => h ⟨s,ne⟩⟩
    obtain ⟨i,hi⟩ := all (fun i => Classical.choose (avoid i))
    exact Classical.choose_spec (avoid i) hi
  · rintro ⟨i,h⟩ pick
    exact ⟨i,h _⟩

theorem robustMixed {n : Nat} {Sample : Type} (bits : Fin n → Sample → Bool) :
    (∀ pick : Fin n → Sample, Mixed (fun i => bits i (pick i))) ↔
    (∃ i, ∀ s, bits i s = true) ∧ (∃ i, ∀ s, bits i s = false) := by
  rw [← persistent, ← persistent]
  exact forall_and

-- m = n - 2 extra props. A pair records time before and after the catch.
abbrev Gap := Nat × Nat
def margin (g : Gap) := min g.1 g.2
def exposure (m : Nat) (g : Gap) := (m+1)*g.1 + m*g.2
def total (f : Gap → Nat) (gaps : List Gap) := (gaps.map f).sum

theorem localBound (m : Nat) (pos : 0 < m) (g : Gap) :
    (2*m+1)*margin g ≤ exposure m g ∧
    ((2*m+1)*margin g = exposure m g ↔ g.1 = g.2) := by
  obtain ⟨a,b⟩ := g
  simp only [margin, exposure, Nat.add_mul, Nat.one_mul, Nat.mul_assoc]
  rcases Nat.lt_trichotomy a b with h | h | h
  · rw [Nat.min_eq_left (Nat.le_of_lt h)]
    have := Nat.mul_lt_mul_of_pos_left h pos
    omega
  · subst b; rw [Nat.min_self]; omega
  · rw [Nat.min_eq_right (Nat.le_of_lt h)]
    have := Nat.mul_lt_mul_of_pos_left h pos
    omega

-- Cross multiplication also covers zero-duration pairs and the empty list.
theorem pooled (m : Nat) (pos : 0 < m) (gaps : List Gap) :
    (2*m+1)*total margin gaps ≤ total (exposure m) gaps ∧
    ((2*m+1)*total margin gaps = total (exposure m) gaps ↔
      ∀ g ∈ gaps, g.1 = g.2) := by
  induction gaps with
  | nil => simp [total]
  | cons g rest ih =>
    have step := localBound m pos g
    simp only [total, List.map_cons, List.sum_cons, Nat.mul_add,
      List.forall_mem_cons] at *
    rw [← step.2, ← ih.2]
    omega

-- The hand cap leaves only counts 1 and 2, however large the inventory.
theorem twoSlots (n q : Nat) (many : 3 ≤ n) (cap : q ≤ 2) :
    Interior n 0 q ↔ q = 1 ∨ q = 2 := by
  unfold Interior
  omega

-- beat, dwell, vacancy requirement and phase budget use the same tick.
-- In the cascade model the two limiting slacks are dwell-beat and
-- 2*beat-dwell-reset. Equality may be impossible on a coarse grid.
theorem handBudget (beat dwell reset e : Nat)
    (mixed : beat + 2*e ≤ dwell) (capacity : dwell + reset + 2*e ≤ 2*beat) :
    4*e + reset ≤ beat ∧
    (4*e + reset = beat ↔ dwell = beat + 2*e ∧ dwell + reset + 2*e = 2*beat) := by
  omega

-- A later and an earlier shift can consume at most twice the budget.
theorem necessaryMove (a b a' b' e w : Nat)
    (earlier : a ≤ a' + e) (later : b' ≤ b + e) (separated : a' + w ≤ b') :
    a + w ≤ b + 2*e := by
  omega

-- Q61. b boundaries between runs cost at least d ticks each. The i
-- remaining gaps lie within a run and cost at least u ticks each.
theorem runBudget (n b i d u period : Nat) (many : 1 ≤ n)
    (runs : n + 1 ≤ b) (events : 2*n ≤ b+i)
    (fits : b*d + i*u ≤ period) :
    2*n*d ≤ period ∨ (n+1)*d + (n-1)*u ≤ period := by
  by_cases small : d ≤ u
  · left
    have h := Nat.mul_le_mul_right d events
    rw [Nat.add_mul] at h
    have := Nat.mul_le_mul_left i small
    omega
  · right
    have h := Nat.mul_le_mul_right u events
    rw [show 2*n = (n+1)+(n-1) by omega, Nat.add_mul, Nat.add_mul b i] at h
    obtain ⟨x,hx⟩ := Nat.exists_eq_add_of_le (Nat.le_of_not_ge small)
    have extra := Nat.mul_le_mul_right x runs
    rw [hx, Nat.mul_add] at fits ⊢
    omega

end HoldingTopology.Coordination
