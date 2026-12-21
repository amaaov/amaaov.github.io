import Std

namespace HoldingTopology

abbrev State (n : Nat) := Fin n → Bool

variable {n : Nat}

abbrev Mixed (h : State n) : Prop :=
  (∃ i, h i = true) ∧ (∃ i, h i = false)

def Corner (a b h : State n) : Prop :=
  ∀ i, h i = a i ∨ h i = b i

-- Each changed object switches once. Every corner is a possible prefix.
theorem allCornersMixed (a b : State n) :
    (∀ h, Corner a b h → Mixed h) ↔
    (∃ i, a i = true ∧ b i = true) ∧ (∃ j, a j = false ∧ b j = false) := by
  constructor
  · intro all
    have low : Corner a b (fun i => a i && b i) := by
      intro i
      change (a i && b i) = a i ∨ (a i && b i) = b i
      cases a i <;> cases b i <;> decide
    have high : Corner a b (fun i => a i || b i) := by
      intro i
      change (a i || b i) = a i ∨ (a i || b i) = b i
      cases a i <;> cases b i <;> decide
    obtain ⟨i, hi⟩ := (all _ low).1
    obtain ⟨j, hj⟩ := (all _ high).2
    exact ⟨⟨i, by simpa using hi⟩, ⟨j, by simpa using hj⟩⟩
  · rintro ⟨⟨i, ai, bi⟩, ⟨j, aj, bj⟩⟩ h corner
    exact ⟨⟨i, (corner i).elim (·.trans ai) (·.trans bi)⟩,
           ⟨j, (corner j).elim (·.trans aj) (·.trans bj)⟩⟩

abbrev Interior (n s q : Nat) : Prop := s < q ∧ q + s < n

theorem packetMargin (n s q releases catches : Nat)
    (held : releases ≤ q) (_free : q + catches ≤ n) :
    (∀ r c : Nat, r ≤ releases → c ≤ catches → Interior n s (q - r + c)) ↔
    s + releases < q ∧ q + catches + s < n := by
  unfold Interior
  constructor
  · intro safe
    have low := safe releases 0 (by omega) (by omega)
    have high := safe 0 catches (by omega) (by omega)
    omega
  · intros
    omega

def weight (h : State n) := (List.ofFn h).count true

theorem weightBound (h : State n) : weight h ≤ n := by
  simpa [weight] using (List.count_le_length (a := true) (l := List.ofFn h))

theorem hasHeld (h : State n) : 0 < weight h ↔ ∃ i, h i = true := by
  rw [weight, List.count_pos_iff, List.mem_ofFn]

theorem allHeld (h : State n) : weight h = n ↔ ∀ i, h i = true := by
  have eq := List.count_eq_length (a := true) (l := List.ofFn h)
  rw [List.length_ofFn] at eq
  rw [weight, eq]
  exact ⟨fun f i => (f _ (List.mem_ofFn.mpr ⟨i, rfl⟩)).symm,
    fun _ _ mem => by obtain ⟨i, rfl⟩ := List.mem_ofFn.mp mem; simp_all⟩

theorem hasFree (h : State n) : weight h < n ↔ ∃ i, h i = false := by
  have bound := weightBound h
  constructor
  · intro lt
    apply Classical.byContradiction
    intro no
    have eq := (allHeld h).mpr fun i => by
      cases e : h i with
      | false => exact False.elim (no ⟨i, e⟩)
      | true => rfl
    omega
  · rintro ⟨i, hi⟩
    have ne : weight h ≠ n := fun eq => by
      have := (allHeld h).mp eq i
      simp_all
    omega

theorem mixedInterior (h : State n) : Mixed h ↔ Interior n 0 (weight h) := by
  simp only [Mixed, Interior, Nat.add_zero, hasHeld, hasFree]

theorem mixedIffDifferent (h : State n) : Mixed h ↔ ∃ i j, h i ≠ h j := by
  constructor
  · rintro ⟨⟨i, hi⟩, ⟨j, hj⟩⟩
    exact ⟨i, j, by simp [hi, hj]⟩
  · rintro ⟨i, j, ne⟩
    cases a : h i <;> cases b : h j <;> simp [a, b] at ne
    · exact ⟨⟨j, b⟩, ⟨i, a⟩⟩
    · exact ⟨⟨i, a⟩, ⟨j, b⟩⟩

theorem mixedThreshold : (∃ h : State n, Mixed h) ↔ 2 ≤ n := by
  constructor
  · rintro ⟨h, mix⟩
    have := (mixedInterior h).mp mix
    unfold Interior at this
    omega
  · intro hn
    exact ⟨fun i => i.val == 0, ⟨⟨0, by omega⟩, rfl⟩, ⟨⟨1, by omega⟩, rfl⟩⟩

def sign (bits : List Bool) := (bits.contains false, bits.contains true)

theorem composition (a b : List Bool) :
    sign (a ++ b) = ((sign a).1 || (sign b).1, (sign a).2 || (sign b).2) := by
  apply Prod.ext <;> apply Bool.eq_iff_iff.mpr <;> simp [sign]

theorem emptySign (bits : List Bool) : sign bits = (false, false) ↔ bits = [] := by
  cases bits with
  | nil => decide
  | cons b tail => cases b <;> simp [sign]

end HoldingTopology
