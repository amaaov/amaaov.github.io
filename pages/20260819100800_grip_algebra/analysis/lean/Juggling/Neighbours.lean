import Juggling.Periods

namespace Siteswap

variable {p : Nat}

def following (j : Fin p) : Fin p :=
  ⟨(j.val + 1) % p, Nat.mod_lt _ (by have := j.isLt; omega)⟩

def preceding (j : Fin p) : Fin p :=
  ⟨(j.val + (p - 1)) % p, Nat.mod_lt _ (by have := j.isLt; omega)⟩

theorem precedingFollowing (j : Fin p) : preceding (following j) = j := by
  apply Fin.ext
  have pos := j.isLt
  simp only [preceding, following, Nat.mod_add_mod, Nat.add_assoc,
    show 1 + (p - 1) = p by omega, Nat.add_mod_right, Nat.mod_eq_of_lt j.isLt]

theorem followingPreceding (j : Fin p) : following (preceding j) = j := by
  apply Fin.ext
  have pos := j.isLt
  simp only [preceding, following, Nat.mod_add_mod, Nat.add_assoc,
    show p - 1 + 1 = p by omega, Nat.add_mod_right, Nat.mod_eq_of_lt j.isLt]

private theorem emptySlot {h : Fin p → Nat} {i : Fin p} (zero : h i = 0) :
    dest h i = i := by
  apply Fin.ext
  simp only [dest, zero, Nat.add_zero, Nat.mod_eq_of_lt i.isLt]

private theorem heldSlot {h : Fin p → Nat} {i : Fin p} (two : h i = 2) :
    dest h i = following (following i) := by
  apply Fin.ext
  simp only [dest, two, following, Nat.mod_add_mod, Nat.add_assoc]

private theorem shortSlot {h : Fin p → Nat} {i : Fin p} (one : h i = 1) :
    dest h i = following i := by
  apply Fin.ext
  simp only [dest, one, following]

theorem longArrival (h : Fin p → Nat) (valid : Bijective (dest h)) (j : Fin p) :
    (∃ i, 2 < h i ∧ dest h i = following j) ↔
      h j ≠ 1 ∧ h (preceding j) ≠ 2 ∧ h (following j) ≠ 0 := by
  constructor
  · rintro ⟨i, flight, landing⟩
    refine ⟨?_, ?_, ?_⟩
    · intro one
      have same := valid.1 i j (by rw [landing, shortSlot one])
      rw [same, one] at flight
      omega
    · intro two
      have same := valid.1 i (preceding j) (by rw [landing, heldSlot two, followingPreceding])
      rw [same, two] at flight
      omega
    · intro zero
      have same := valid.1 i (following j) (by rw [landing, emptySlot zero])
      rw [same, zero] at flight
      omega
  · rintro ⟨middle, left, right⟩
    obtain ⟨i, landing⟩ := valid.2 (following j)
    refine ⟨i, ?_, landing⟩
    have nonzero : h i ≠ 0 := by
      intro zero
      rw [emptySlot zero] at landing
      exact right (landing ▸ zero)
    have notHeld : h i ≠ 2 := by
      intro two
      rw [heldSlot two] at landing
      have eq := congrArg preceding landing
      rw [precedingFollowing, precedingFollowing] at eq
      exact left (by rw [← eq, precedingFollowing, two])
    have notOne : h i ≠ 1 := by
      intro one
      rw [shortSlot one] at landing
      have eq := congrArg preceding landing
      rw [precedingFollowing, precedingFollowing] at eq
      exact middle (eq ▸ one)
    omega

/-- With half a beat of flight for a one and dwell 3/2 for longer throws,
    a long arrival due two beats later shares the short catch. -/
theorem doubleCatchAt (h : Fin p → Nat) (valid : Bijective (dest h)) (j : Fin p) :
    (h j = 1 ∧ ∃ i, 2 < h i ∧ dest h i = following (following j)) ↔
      h j = 1 ∧ h (following j) ≠ 1 ∧ h (following (following j)) ≠ 0 := by
  rw [longArrival h valid, precedingFollowing]
  omega

/-- A short slot j becomes a one at the reflected landing slot.
    A simultaneous long catch becomes a long release just before that one. -/
theorem reversedPair (h g : Fin p → Nat) (valid : Bijective (dest h))
    (mirror : Fin p → Fin p)
    (flip : ∀ i, mirror (following i) = preceding (mirror i))
    (reverseWord : ∀ i, g (mirror (dest h i)) = h i)
    (j : Fin p) (short : h j = 1) :
    (h (following j) ≠ 1 ∧ h (following (following j)) ≠ 0) ↔
      (g (mirror (following j)) = 1 ∧ 2 < g (preceding (mirror (following j)))) := by
  have one := reverseWord j
  rw [shortSlot short, short] at one
  have catches := doubleCatchAt h valid j
  rw [and_iff_right short, and_iff_right short] at catches
  rw [← catches, and_iff_right one, ← flip]
  constructor
  · rintro ⟨i, flight, landing⟩
    rw [← landing, reverseWord]
    exact flight
  · intro flight
    obtain ⟨i, landing⟩ := valid.2 (following (following j))
    rw [← landing, reverseWord] at flight
    exact ⟨i, flight, landing⟩

/-- At dwell one, a catch on beat j supplies the slot following j. -/
theorem catchAt (h : Fin p → Nat) (valid : Bijective (dest h)) (noOne : ∀ i, h i ≠ 1)
    (j : Fin p) :
    (∃ i, 2 < h i ∧ dest h i = following j) ↔
      h (preceding j) ≠ 2 ∧ h (following j) ≠ 0 := by
  rw [longArrival h valid, and_iff_right (noOne j)]

theorem exchangeAt (h : Fin p → Nat) (valid : Bijective (dest h)) (noOne : ∀ i, h i ≠ 1)
    (j : Fin p) :
    (2 < h j ∧ ∃ i, 2 < h i ∧ dest h i = following j) ↔
      2 < h j ∧ h (preceding j) ≠ 2 ∧ h (following j) ≠ 0 := by
  rw [catchAt h valid noOne]

end Siteswap
