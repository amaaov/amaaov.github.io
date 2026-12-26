import Juggling.FlightInverse

namespace HoldingTopology.FlightInverse

/- Remove one edge of the release permutation. Start at its target bit and
   traverse the remaining edges. The seed itself is included in the sum. -/
def mass : List Int → Bool → Int
  | [], a => bit a
  | d :: ds, a => bit a + mass ds (nextBit d a)

-- Number of bits that can still differ before the first reset.
def span : List Int → Nat
  | [] => 1
  | d :: ds => if d = 1 then span ds + 1 else 1

theorem difference (ds : List Int) :
    mass ds true - mass ds false = if span ds % 2 = 1 then 1 else 0 := by
  induction ds with
  | nil => rfl
  | cons d ds ih =>
    by_cases h : d = 1
    · subst d
      simp only [mass, nextBit, if_true, Bool.not_true, Bool.not_false, span]
      change 1 + mass ds false - (0 + mass ds true) = _
      split <;> split at ih <;> omega
    · simp [mass, nextBit, span, h, bit]

-- A single erased edge has to cancel the sum of all other displacements.
-- The contribution from intact cycles is seed-independent by commonShifts.
def missingResidual (ds : List Int) (outside : Int) (a : Bool) :=
  bit a + bit (walk ds a) - (shifts ds a).sum - outside

theorem accounting (ds : List Int) (outside : Int) (a : Bool) :
    missingResidual ds outside a + ds.sum + outside = 2 * mass ds a := by
  unfold missingResidual
  induction ds generalizing a with
  | nil => simp [walk, shifts, mass]; omega
  | cons d ds ih =>
    specialize ih (nextBit d a)
    simp only [shifts, walk, List.sum_cons, mass, bit] at *
    omega

def flight (height : Int) (ds : List Int) (outside : Int) (a : Bool) :=
  2*height - 1 - missingResidual ds outside a

theorem twoDistances (height : Int) (ds : List Int) (outside : Int) :
    flight height ds outside false - flight height ds outside true =
      if span ds % 2 = 1 then 2 else 0 := by
  have x := accounting ds outside false
  have y := accounting ds outside true
  have delta := difference ds
  unfold flight
  split <;> split at delta <;> omega

-- Equal missing flights from opposite feasible seeds force the entire
-- restored cycle to be neutral and even. Feasibility includes the last edge.
theorem equalFillings (ds : List Int) (outside height : Int)
    (close : ∀ a, nextBit (missingResidual ds outside a) (walk ds a) = a)
    (same : flight height ds outside false = flight height ds outside true) :
    (∀ d ∈ ds, d = 1) ∧ ds.length % 2 = 1 ∧ missingResidual ds outside false = 1 := by
  unfold flight at same
  have eq : missingResidual ds outside false = missingResidual ds outside true := by omega
  have closed (a : Bool) : Closed (ds ++ [missingResidual ds outside false]) a := by
    have app (xs : List Int) (d : Int) (b : Bool) :
        walk (xs ++ [d]) b = nextBit d (walk xs b) := by
      induction xs generalizing b with
      | nil => rfl
      | cons x xs ih => exact ih (nextBit x b)
    unfold Closed
    rw [app]
    cases a with
    | false => exact close false
    | true => rw [eq]; exact close true
  obtain ⟨ones, even⟩ := (ambiguity _).mp ⟨closed false, closed true⟩
  simp only [List.length_append, List.length_cons, List.length_nil] at even
  exact ⟨fun d hd => ones d (by simp [hd]), by omega, ones _ (by simp)⟩

end HoldingTopology.FlightInverse
