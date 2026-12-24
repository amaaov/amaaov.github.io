namespace HoldingTopology.Sampling

-- f marks the ticks of one chosen sign. Compare columns of the same length.
def total (f : Nat → Nat) : Nat → Nat
  | 0 => 0
  | n+1 => total f n + f n

def column (f : Nat → Bool) (h n p : Nat) :=
  total (fun i => (f (i*h+p)).toNat) n

def entries (f : Nat → Bool) (h n p : Nat) :=
  total (fun i => (!f (i*h+p) && f (i*h+p+1)).toNat) n

def exits (f : Nat → Bool) (h n p : Nat) :=
  total (fun i => (f (i*h+p) && !f (i*h+p+1)).toNat) n

theorem flow (f : Nat → Bool) (h n p : Nat) :
    column f h n (p+1) + exits f h n p =
      column f h n p + entries f h n p := by
  unfold column entries exits
  induction n with
  | zero => rfl
  | succ n ih =>
    simp only [total, ← Nat.add_assoc] at ih ⊢
    cases f (n*h+p) <;> cases f (n*h+p+1) <;> simp <;> omega

private theorem addTotals (a b : Nat → Nat) (k : Nat) :
    total (fun i => a i + b i) k = total a k + total b k := by
  induction k with
  | zero => rfl
  | succ k ih => simp only [total, ih]; omega

private theorem split (a : Nat → Nat) (k j : Nat) :
    total a (k+j) = total a k + total (fun i => a (k+i)) j := by
  induction j with
  | zero => rfl
  | succ j ih => rw [Nat.add_succ, total, ih, total, Nat.add_assoc]

theorem partition (f : Nat → Bool) (h n : Nat) :
    total (column f h n) h = total (fun i => (f i).toNat) (n*h) := by
  induction n with
  | zero =>
    simp only [Nat.zero_mul, total]
    suffices ∀ k, total (column f h 0) k = 0 from this h
    intro k
    induction k with
    | zero => rfl
    | succ k ih => rw [total, ih]; rfl
  | succ n ih =>
    rw [Nat.succ_mul, split, ← ih, ← addTotals]
    rfl

private theorem seam (f : Nat → Bool) (h n : Nat) :
    column f h n h + (f 0).toNat = column f h n 0 + (f (n*h)).toNat := by
  unfold column
  induction n with
  | zero => simp [total]
  | succ n ih => simp only [total, Nat.succ_mul, Nat.add_zero] at *; omega

private theorem constantTotal (f : Nat → Nat) (h : Nat)
    (same : ∀ p, p < h → f p = f 0) : total f h = h * f 0 := by
  induction h with
  | zero => simp [total]
  | succ h ih =>
    rw [total, ih (by intros; apply same; omega), same h (by omega), Nat.succ_mul]

-- The seam is the only periodicity hypothesis needed for a single loop.
theorem exactIffBalanced (f : Nat → Bool) (h n : Nat) (pos : 0 < h)
    (closed : f (n*h) = f 0) :
    (∀ p, p < h → h * column f h n p = total (fun i => (f i).toNat) (n*h)) ↔
    (∀ p, p < h → entries f h n p = exits f h n p) := by
  rw [← partition]
  constructor
  · intro exactAt p hp
    have wrap := seam f h n
    rw [closed] at wrap
    have eq : column f h n (p+1) = column f h n p := by
      by_cases last : p+1 = h
      · rw [last, show column f h n h = column f h n 0 by omega]
        exact Nat.eq_of_mul_eq_mul_left pos ((exactAt 0 pos).trans (exactAt p hp).symm)
      exact Nat.eq_of_mul_eq_mul_left pos ((exactAt _ (by omega : p+1 < h)).trans (exactAt p hp).symm)
    have := flow f h n p
    omega
  · intro balance
    have same : ∀ p, p < h → column f h n p = column f h n 0 := by
      intro p hp
      induction p with
      | zero => rfl
      | succ p ih =>
        have := flow f h n p
        have := balance p (by omega)
        have := ih (by omega)
        omega
    intro p hp
    rw [same p hp, constantTotal _ _ same]

end HoldingTopology.Sampling
