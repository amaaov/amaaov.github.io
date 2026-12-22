import Juggling.Cube

namespace HoldingTopology

variable {n : Nat}

def together (a b : State n) : State n := fun i => a i || b i
def shared (a b : State n) : State n := fun i => a i && b i

theorem pairCount (a b : State n) :
    weight (together a b) + weight (shared a b) = weight a + weight b := by
  induction n with
  | zero => simp [weight]
  | succ n ih =>
    rw [weightSucc, weightSucc (shared a b), weightSucc a, weightSucc b]
    have tail := ih (fun i => a i.succ) (fun i => b i.succ)
    have head (x y : Bool) :
        (if x || y then 1 else 0) + (if x && y then 1 else 0) =
        (if x then 1 else 0) + (if y then 1 else 0) := by
      cases x <;> cases y <;> decide
    rw [Nat.add_add_add_comm, show
      (if together a b 0 then 1 else 0) + (if shared a b 0 then 1 else 0) = _ from head (a 0) (b 0)]
    rw [Nat.add_add_add_comm (weight (fun i : Fin n => a i.succ)) (if a 0 then 1 else 0)]
    exact congrArg (· + _) tail

theorem pairRange (a b : State n) :
    max (weight a) (weight b) ≤ weight (together a b) ∧
    weight (together a b) ≤ min n (weight a + weight b) := by
  have count := pairCount a b
  have size := weightBound (together a b)
  have left := (weightStrict a (together a b) (by intro i h; simp [together,h])).1
  have right := (weightStrict b (together a b) (by intro i h; simp [together,h])).1
  omega

-- x remaining labels held by A, y outside A, b remaining holds by B.
def possibleShared (x y b s : Nat) : Prop :=
  s ≤ x ∧ s ≤ b ∧ b - s ≤ y

theorem unseenOverlap (x y b : Nat) (size : b ≤ x + y) :
    (∃ i j, possibleShared x y b i ∧ possibleShared x y b j ∧ i < j) ↔
      0 < x ∧ 0 < y ∧ 0 < b ∧ b < x + y := by
  unfold possibleShared
  constructor
  · rintro ⟨i,j,hi,hj,lt⟩
    omega
  · intro nontrivial
    exact ⟨b-y,min x b,by omega⟩

-- Check one named label on either side of A. Both answers must be solvable.
def resolved (x y b : Nat) :=
  ¬ ∃ i j, possibleShared x y b i ∧ possibleShared x y b j ∧ i < j

def solves : Nat → Nat → Nat → Nat → Prop
  | 0, x, y, b => resolved x y b
  | k+1, x, y, b => resolved x y b ∨
      (0 < x ∧ solves k (x-1) y b ∧ solves k (x-1) y (b-1)) ∨
      (0 < y ∧ solves k x (y-1) b ∧ solves k x (y-1) (b-1))

theorem checkBudget (k x y b : Nat) :
    solves k x y b ↔ resolved x y b ∨ min x y ≤ k := by
  have stop (u v w : Nat) :
      resolved u v w ↔ u = 0 ∨ v = 0 ∨ w = 0 ∨ u + v ≤ w := by
    unfold resolved
    by_cases size : w ≤ u + v
    · rw [unseenOverlap u v w size]
      omega
    · unfold possibleShared
      constructor
      · intro; omega
      · rintro _ ⟨i,j,hi,hj,lt⟩
        omega
  induction k generalizing x y b with
  | zero => rw [solves, stop]; omega
  | succ k ih =>
    simp only [solves, ih, stop]
    omega

theorem threePoi (a b c : State 3) (same : weight b = weight c)
    (one : weight a = 1 ∨ weight a = 2)
    (check : ∀ i, a i = decide (weight a = 1) → b i = c i) :
    weight (together a b) = weight (together a c) := by
  have expand (f : State 3) :
      weight f = (f 0).toNat + (f 1).toNat + (f 2).toNat := by
    have eq : List.ofFn f = [f 0, f 1, f 2] := by
      simp only [List.ofFn_succ, List.ofFn_zero]
      rfl
    rw [weight, eq]
    cases f 0 <;> cases f 1 <;> cases f 2 <;> decide
  have h0 := check 0
  have h1 := check 1
  have h2 := check 2
  simp only [expand, together] at one same h0 h1 h2 ⊢
  clear check expand
  cases x : a 0 <;> cases y : a 1 <;> cases z : a 2 <;> simp_all <;> omega

end HoldingTopology
