import Std

-- Each Boolean answers "is the state mixed in this half-beat?"
namespace Observation
abbrev Trace := Nat → Bool

def distance (x y : Trace) : Nat → Nat
  | 0 => 0
  | n+1 => distance x y n + if x n = y n then 0 else 1

theorem triangle (x y z : Trace) (n : Nat) :
    distance x z n ≤ distance x y n + distance y z n := by
  induction n with
  | zero => simp [distance]
  | succ n ih =>
    simp only [distance]
    split <;> split <;> split <;> first | omega | simp_all

-- Three consecutive empty slots versus slots zero and four.
def clustered : Trace := fun i => decide (i < 4 ∨ 6 < i)
def spaced (shift : Fin 10) : Trace := fun i =>
  let j := (i + shift.val) % 10
  decide (j ≠ 0 ∧ j ≠ 4)

theorem atLeastThree : ∀ k : Fin 10, 3 ≤ distance clustered (spaced k) 10 := by
  decide +kernel

-- A common completion would have to differ from each original in at
-- most the single slot touched by that recording's missing observation.
theorem distinct (k : Fin 10) (candidate : Trace)
    (left : distance clustered candidate 10 ≤ 1)
    (right : distance candidate (spaced k) 10 ≤ 1) : False := by
  have bound := triangle clustered candidate (spaced k) 10
  have gap := atLeastThree k
  omega

#print axioms distinct
end Observation
