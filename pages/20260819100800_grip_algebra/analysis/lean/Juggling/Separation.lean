import Juggling.Readings

namespace HoldingTopology

-- Consequences of excluding 2?0 on a cycle. The last two bounds apply
-- only when both kinds of repeated pair occur.
def Neighbours.room (s : Neighbours) (n : Nat) :=
  2*(s.twos+s.zeros) ≤ n+s.bothTwo+s.bothZero+2*s.twoZero ∧
  (0 < s.bothTwo ∧ 0 < s.bothZero →
    s.bothTwo+s.twoZero < s.twos ∧ s.bothZero+s.twoZero < s.zeros)

-- The zero- and two-held differences are u and v. The remaining one is -u-v.
def within (r u v : Int) :=
  -r ≤ u ∧ u ≤ r ∧ -r ≤ v ∧ v ≤ r ∧ -r ≤ u+v ∧ u+v ≤ r

def closeBins (p q u v r t z a b c : Int) :=
  within r (p*(a-2*t)+q*(z-b)) (p*a+q*(t-b)) ∧
  within r (u*c+v*(z-b)) (u*(c-2*z)+v*(t-b))

def Neighbours.closeTo (s w : Neighbours) (p q u v r : Int) :=
  closeBins p q u v r ((s.twos : Int)-w.twos) ((s.zeros : Int)-w.zeros)
    ((s.bothTwo : Int)-w.bothTwo) ((s.twoZero : Int)-w.twoZero)
    ((s.bothZero : Int)-w.bothZero)

private theorem small (t z a b c : Int)
    (h : closeBins 2 1 2 1 1 t z a b c ∨ closeBins 33 17 33 17 31 t z a b c) :
    t = 0 ∧ z = 0 ∧ a = c ∧
    ((a = 0 ∧ b = 0) ∨ (0 < a ∧ 3 ≤ a+b) ∨ (a < 0 ∧ a+b ≤ -3)) := by
  rcases h with h | h <;> unfold closeBins within at h
  · have ht : t = 0 := by omega
    have hz : z = 0 := by omega
    omega
  · have ht : t = 0 := by omega
    have hz : z = 0 := by omega
    by_cases ha : a = 0 <;> omega

-- With known length, distinct feasible profiles differ by at least 2/3
-- beat at ratios 1/6 and 5/6, or 32/50 at ratios 17/100 and 83/100.
theorem shortSeparation (n : Nat) (short : n ≤ 15) (s w : Neighbours)
    (hs : s.room n) (hw : w.room n)
    (h : s.closeTo w 2 1 2 1 1 ∨ s.closeTo w 33 17 33 17 31) : s = w := by
  unfold Neighbours.closeTo at h
  have step := small _ _ _ _ _ h
  unfold Neighbours.room at hs hw
  cases s
  cases w
  simp only [Neighbours.mk.injEq]
  simp only at hs hw step
  omega

private theorem wide (t z a b c : Int)
    (h : closeBins 10 5 12 3 9 t z a b c ∨ closeBins 34 16 42 8 31 t z a b c) :
    t = 0 ∧ z = 0 ∧
    ((a = 0 ∧ b = 0 ∧ c = 0) ∨ (2 ≤ a ∧ 4 ≤ b ∧ 1 ≤ c) ∨
      (a ≤ -2 ∧ b ≤ -4 ∧ c ≤ -1)) := by
  rcases h with h | h <;> unfold closeBins within at h <;>
    have ht : t = 0 := by omega
  · have hz : z = 0 := by omega
    by_cases hb : b = 0 <;> omega
  · have hz : z = 0 := by omega
    by_cases hc : c = 0 <;> by_cases ha : a = 0 <;> omega

-- At 1/6 and 9/10 both observations are in fifteenths of a beat.
-- At 16% and 92% both are in fiftieths.
theorem longSeparation (n : Nat) (short : n ≤ 25) (s w : Neighbours)
    (hs : s.room n) (hw : w.room n)
    (h : s.closeTo w 10 5 12 3 9 ∨ s.closeTo w 34 16 42 8 31) : s = w := by
  unfold Neighbours.closeTo at h
  have step := wide _ _ _ _ _ h
  unfold Neighbours.room at hs hw
  cases s
  cases w
  simp only [Neighbours.mk.injEq]
  simp only at hs hw step
  omega

private theorem longer (t z a b c : Int)
    (h : closeBins 14 7 18 3 11 t z a b c ∨ closeBins 33 17 43 7 27 t z a b c) :
    t = 0 ∧ z = 0 ∧
    ((a = 0 ∧ b = 0 ∧ c = 0) ∨ (3 ≤ a ∧ 6 ≤ b ∧ 1 ≤ c) ∨
      (a ≤ -3 ∧ b ≤ -6 ∧ c ≤ -1)) := by
  rcases h with h | h <;> unfold closeBins within at h <;>
    have ht : t = 0 := by omega
  · have hz : z = 0 := by omega
    by_cases hb : b = 0 <;> omega
  · have hz : z = 0 := by omega
    by_cases hc : c = 0 <;> by_cases ha : a = 0 <;> by_cases he : b = 5 ∨ b = -5 <;> omega

-- At 1/6 and 13/14 both observations are in twenty-firsts of a beat.
-- At 17% and 93% both are in fiftieths.
theorem thirdSeparation (n : Nat) (short : n ≤ 35) (s w : Neighbours)
    (hs : s.room n) (hw : w.room n)
    (h : s.closeTo w 14 7 18 3 11 ∨ s.closeTo w 33 17 43 7 27) : s = w := by
  unfold Neighbours.closeTo at h
  have step := longer _ _ _ _ _ h
  unfold Neighbours.room at hs hw
  cases s
  cases w
  simp only [Neighbours.mk.injEq]
  simp only at hs hw step
  omega

namespace Separation

-- Upper bounds for rational settings with a common denominator m. The
-- witnesses have equal counts of zeros and twos. Their bin difference is
-- (v,-2*v,v), with v = ((i+b)*x-b*m)/m for a change of i in 22 or 00.
def near (m x b i d k : Int) :=
  -k*m ≤ d*((i+b)*x-b*m) ∧ d*((i+b)*x-b*m) ≤ k*m

def one (m x : Int) :=
  near m x 1 0 7 2 ∨ near m x 1 1 7 2 ∨ near m x 1 2 7 2

def two (m x : Int) :=
  near m x 2 0 7 2 ∨ near m x 2 1 7 2 ∨ near m x 2 2 7 2 ∨
    near m x 2 3 7 2 ∨ near m x 2 4 7 2

def cover (m x y : Int) :=
  (near m x 2 1 7 2 ∧ two m y) ∨ (near m x 4 2 7 2 ∧ near m y 4 1 7 2)

private theorem side (m x y : Int) (lo : 2*m ≤ 7*x)
    (hi : 2*m ≤ 7*y) (endX : x ≤ m) (endY : y ≤ m) (outside : ¬one m x) :
    cover m x y := by
  unfold one near at outside
  have middle : 9*m ≤ 14*x ∧ 7*x ≤ 5*m := by omega
  unfold cover two near
  omega

theorem upper12 (m x y : Int) (endX : x ≤ m) (endY : y ≤ m) :
    3*x ≤ m ∨ 3*y ≤ m ∨
    ((near m x 1 0 3 1 ∨ near m x 1 1 3 1) ∧ (near m y 1 0 3 1 ∨ near m y 1 1 3 1)) := by
  unfold near
  omega

theorem upper26 (m x y : Int) (endX : x ≤ m) (endY : y ≤ m) :
    7*x ≤ 2*m ∨ 7*y ≤ 2*m ∨ (one m x ∧ one m y) ∨ cover m x y ∨ cover m y x := by
  by_cases lo : 7*x ≤ 2*m
  · exact Or.inl lo
  by_cases hi : 7*y ≤ 2*m
  · exact Or.inr (Or.inl hi)
  by_cases hx : one m x
  · by_cases hy : one m y
    · exact Or.inr (Or.inr (Or.inl ⟨hx,hy⟩))
    · exact Or.inr (Or.inr (Or.inr (Or.inr (side m y x (by omega) (by omega) endY endX hy))))
  · exact Or.inr (Or.inr (Or.inr (Or.inl (side m x y (by omega) (by omega) endX endY hx))))

end Separation
end HoldingTopology
