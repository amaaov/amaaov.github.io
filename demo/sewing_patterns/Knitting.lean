import Std

namespace Knitting

-- The chart is indexed on the right side, the actions in working order.
def column (width pos : Nat) (back : Bool) :=
  if back then pos else width - 1 - pos

theorem row_reversal (width pos : Nat) (back : Bool) (inside : pos < width) :
    column width pos back < width ∧ column width (column width pos back) back = pos := by
  cases back <;> simp [column] <;> omega

def purlAction (bump back : Bool) := bump != back

theorem face_preserved (bump back : Bool) :
    purlAction (purlAction bump back) back = bump := by
  cases bump <;> cases back <;> decide

-- Cut a positive skipped span at each multiple of limit strictly inside it.
def spans (limit n : Nat) : List Nat :=
  if 0 < limit ∧ limit < n then limit :: spans limit (n - limit) else [n]
termination_by n
decreasing_by omega

theorem catches (limit n : Nat) (positive : 0 < limit) (gap : 0 < n) :
    (spans limit n).sum = n ∧ ∀ s ∈ spans limit n, 0 < s ∧ s ≤ limit := by
  induction n using Nat.strongRecOn with
  | ind n ih =>
    rw [spans]
    split
    · obtain ⟨total, bound⟩ := ih (n - limit) (by omega) (by omega)
      constructor
      · rw [List.sum_cons, total]; omega
      intro s hs
      rcases List.mem_cons.mp hs with eq | tail
      · omega
      exact bound s tail
    · simp [gap]; omega

-- An intarsia panel starts at the first stitch or at a change of shade.
-- A knit/purl switch within a block never creates another yarn supply.
def bobbins (prior : Option Nat) : List Nat → Nat
  | [] => 0
  | x :: xs => (if prior = some x then 0 else 1) + bobbins (some x) xs

def joins (prior : Nat) : List Nat → Nat
  | [] => 0
  | x :: xs => (if prior = x then 0 else 1) + joins x xs

theorem panel_count (x : Nat) (xs : List Nat) :
    bobbins none (x :: xs) = 1 + joins x xs := by
  have rest : ∀ y, bobbins (some y) xs = joins y xs := by
    induction xs with
    | nil => intro y; rfl
    | cons h t ih => intro y; simp [bobbins, joins, ih]
  simp [bobbins, rest]

-- One bit per yarn. 'wanted' is the color comparison for the pair.
def slip (active prior edge wanted : Bool) (run : Nat) :=
  !edge && wanted && prior != active && decide (run < 2)

def visible (active prior edge wanted : Bool) (run : Nat) :=
  if slip active prior edge wanted run then prior else active

theorem slip_conditions (a p edge wanted : Bool) (n : Nat)
    (held : slip a p edge wanted n = true) :
    edge = false ∧ p = !a ∧ n+1 ≤ 2 ∧ visible a p edge wanted n = p := by
  simp [visible, held]
  simp [slip] at held
  cases a <;> cases p <;> simp_all <;> omega

theorem work_after_slip (a p e w nextEdge nextWant : Bool) (n m : Nat)
    (held : slip a p e w n = true) :
    slip (!a) (visible a p e w n) nextEdge nextWant m = false := by
  obtain ⟨_, eq, _, prev⟩ := slip_conditions a p e w n held
  rw [prev, eq]
  simp [slip]

-- Both passes of a pair use the same mask. Time counts both passes.
theorem pair_actions (xs : List Bool) :
    2 * (xs.filter id).length + 2 * (xs.filter (!·)).length = 2 * xs.length := by
  induction xs with
  | nil => rfl
  | cons h t ih => cases h <;> simp <;> omega

end Knitting
