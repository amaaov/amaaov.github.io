import Std

namespace HoldingTopology.TradeBound

-- Arithmetic steps of the 63-row argument. Failure counts are nonnegative.
theorem cutoffs (D F : Nat) (degree : 1038 ≤ D) (balance : F + 63 + 3*D = 63*63) :
    2*F < 63*26 ∧ 3*F < 63*38 ∧ F < 21*38 := by omega

theorem agree (u v w : Nat) (pair : u+v < 38) (popular : w ≤ 25) :
    u+v+w < 63 := by omega

-- With at most 45 in the largest class, the rest can contribute no
-- more than the square of their sum.
theorem large (x : Nat) (lo : 38 ≤ x) (hi : x ≤ 45) :
    x*x + (63-x)*(63-x) < 63*38 := by
  have : x = 38 ∨ x = 39 ∨ x = 40 ∨ x = 41 ∨ x = 42 ∨ x = 43 ∨ x = 44 ∨ x = 45 := by omega
  rcases this with h|h|h|h|h|h|h|h <;> rw [h] <;> decide

theorem intersection (x y common : Nat) (hx : 46 ≤ x) (hy : 43 ≤ y)
    (size : x+y ≤ 63+common) : 21 < common := by omega

theorem obstruction : ∀ a d : Fin 9,
    ((a.val*a.val+a.val+1)*d.val) % 9 = 0 → d.val % 3 = 0 := by decide

end HoldingTopology.TradeBound
