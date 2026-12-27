import Std

namespace HoldingTopology.RestartClock

-- s is the minimum spacing. r is the number of ticks until ready.
def next (s r : Nat) (available : Bool) :=
  if r = 0 ∧ available = true then s-1 else r-1

def hit (r : Nat) (available : Bool) :=
  if r = 0 ∧ available = true then 1 else 0

def run (s : Nat) : List Bool → Nat → Nat → Nat × Nat
  | [], r, n => (r,n)
  | a :: xs, r, n => run s xs (next s r a) (n + hit r a)

def ordered (x y m n : Nat) : Prop :=
  (m = n ∧ x ≤ y) ∨ (m = n+1 ∧ y ≤ x)

theorem advance {s x y m n : Nat} (hx : x < s) (hy : y < s)
    (h : ordered x y m n) (a : Bool) :
    next s x a < s ∧ next s y a < s ∧
    ordered (next s x a) (next s y a) (m + hit x a) (n + hit y a) := by
  unfold ordered at *
  cases a <;> by_cases ex : x = 0 <;> by_cases ey : y = 0 <;> simp [next, hit, ex, ey] <;> omega

theorem prefixBound {s x y m n : Nat} (xs : List Bool)
    (hx : x < s) (hy : y < s) (h : ordered x y m n) :
    (run s xs y n).2 ≤ (run s xs x m).2 ∧
    (run s xs x m).2 ≤ (run s xs y n).2 + 1 := by
  induction xs generalizing x y m n with
  | nil => simp [run]; unfold ordered at h; omega
  | cons a xs ih =>
    obtain ⟨l,r,agree⟩ := advance hx hy h a
    exact ih l r agree

theorem oneCatch {s x y : Nat} (xs : List Bool) (start : x ≤ y) (bound : y < s) :
    (run s xs y 0).2 ≤ (run s xs x 0).2 ∧
    (run s xs x 0).2 ≤ (run s xs y 0).2 + 1 :=
  prefixBound xs (by omega) bound (.inl ⟨rfl,start⟩)

def clock (s : Nat) : List Bool → Nat → Nat
  | [], r => r
  | a :: xs, r => clock s xs (next s r a)

theorem projection (s : Nat) (xs : List Bool) (r m : Nat) :
    (run s xs r m).1 = clock s xs r := by
  induction xs generalizing r m with
  | nil => rfl
  | cons _ xs ih => exact ih _ _

theorem append (s : Nat) (xs ys : List Bool) (r : Nat) :
    clock s (xs ++ ys) r = clock s ys (clock s xs r) := by
  induction xs generalizing r with
  | nil => rfl
  | cons _ xs ih => exact ih _

-- The hand recovers during either kind of gap.
theorem pause (s d r : Nat) :
    clock s (List.replicate d false) r = r-d := by
  induction d generalizing r with
  | zero => rfl
  | succ d ih =>
    rw [List.replicate_succ, clock, ih]
    simp [next]; omega

theorem initial (s d r : Nat) (h : d ≤ r) :
    clock s (List.replicate d true) r = r-d := by
  induction d generalizing r with
  | zero => rfl
  | succ d ih =>
    rw [List.replicate_succ, clock]
    have hn : r ≠ 0 := by omega
    simp only [next, hn, false_and, if_false]
    rw [ih _ (by omega)]
    omega

-- s available ticks preserve every recovery state.
theorem turn {s r : Nat} (h : r < s) :
    clock s (List.replicate s true) r = r := by
  have eq : List.replicate s true =
      List.replicate r true ++ (true :: List.replicate (s-1-r) true) := by
    rw [← List.replicate_succ, List.replicate_append_replicate]
    congr 1
    omega
  rw [eq, append, initial _ _ _ (by omega), Nat.sub_self, clock]
  simp only [next, and_self, if_true]
  rw [initial _ _ _ (by omega)]
  omega

def blocks (s : Nat) : Nat → List Bool
  | 0 => []
  | k+1 => (List.replicate s true ++ [false]) ++ blocks s k

theorem slow {s r : Nat} (k : Nat) (h : r < s) :
    clock s (blocks s k) r = r-k := by
  induction k generalizing r with
  | zero => rfl
  | succ k ih =>
    rw [blocks, append, append, turn h, clock, clock]
    simp only [next, Bool.false_eq_true, and_false, if_false]
    rw [ih (by omega)]
    omega

end HoldingTopology.RestartClock
