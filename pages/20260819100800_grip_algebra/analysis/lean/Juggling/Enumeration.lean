import Juggling.Periods

namespace Siteswap

theorem singleBeat (height : Nat) : Vanilla [height] := by
  rw [permutationTest]
  change 0 < 1 ∧ [(0+height)%1].Perm [0]
  rw [Nat.mod_one]
  decide

theorem twoBeats (a b : Nat) : Vanilla [a,b] ↔ a % 2 = b % 2 := by
  rw [permutationTest]
  change (0 < 2 ∧ [(0+a)%2, (1+b)%2].Perm [0,1]) ↔ _
  have ea : a % 2 = 0 ∨ a % 2 = 1 := by omega
  have eb : b % 2 = 0 ∨ b % 2 = 1 := by omega
  rw [Nat.zero_add, ← Nat.add_mod_mod 1 b 2]
  rcases ea with ha | ha <;> rcases eb with hb | hb <;> rw [ha, hb] <;> decide

-- Decrease the unused height budget at each position.
def candidates : Nat → Nat → List (List Nat)
  | 0, _ => [[]]
  | p+1, fuel => (List.range (fuel+1)).flatMap fun h =>
      (candidates p (fuel-h)).map (h :: ·)

theorem candidateIff (p fuel : Nat) (w : List Nat) :
    w ∈ candidates p fuel ↔ w.length = p ∧ w.sum ≤ fuel := by
  induction p generalizing fuel w with
  | zero => cases w <;> simp [candidates]
  | succ p ih =>
    cases w with
    | nil => simp [candidates]
    | cons h t =>
      simp only [candidates, List.mem_flatMap, List.mem_range, List.mem_map, ih,
        List.cons.injEq, List.length_cons, List.sum_cons]
      constructor
      · rintro ⟨x, xlt, xs, ⟨len, bound⟩, rfl, rfl⟩
        exact ⟨by omega, by omega⟩
      · rintro ⟨len, bound⟩
        exact ⟨h, by omega, t, ⟨by omega, by omega⟩, rfl, rfl⟩

def enumerate (p balls : Nat) :=
  (candidates p (p * balls)).filter fun word => decide (Vanilla word)

theorem enumerationIff (p balls : Nat) (w : List Nat) :
    w ∈ enumerate p balls ↔
      w.length = p ∧ Vanilla w ∧ objects p (encode w) ≤ balls := by
  simp only [enumerate, List.mem_filter, candidateIff, decide_eq_true_eq]
  constructor
  · rintro ⟨⟨len, bound⟩, ok⟩
    subst p
    rw [vanillaAverage ok] at bound
    exact ⟨rfl, ok, Nat.le_of_mul_le_mul_left bound ok.1⟩
  · rintro ⟨len, ok, count⟩
    subst p
    rw [vanillaAverage ok]
    exact ⟨⟨rfl, Nat.mul_le_mul_left _ count⟩, ok⟩

-- Counting is by written words, including rotations and repetitions.
def CountingLaw : Prop := ∀ p b : Nat, 0 < p → (enumerate p b).length = (b+1)^p


theorem noObjects (w : List Nat) (ok : Vanilla w)
    (empty : objects w.length (encode w) = 0) : ∀ h ∈ w, h = 0 := by
  have total := vanillaAverage ok
  rw [empty, Nat.mul_zero] at total
  clear ok empty
  induction w with
  | nil => simp
  | cons h t ih =>
    rw [List.sum_cons] at total
    exact List.forall_mem_cons.mpr ⟨by omega, ih (by omega)⟩

end Siteswap
