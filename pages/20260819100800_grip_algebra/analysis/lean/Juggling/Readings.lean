namespace HoldingTopology

-- For one histogram bin the two exact observations, in units of 1/(w+1)
-- beat, are left + w*middle and right + w*middle. Each outer bin is < w.
def decodeBins (w low high : Nat) := (low % w, low / w, high % w)

theorem decodeReadings (w left middle right : Nat)
    (lo : left < w) (hi : right < w) :
    decodeBins w (left + w*middle) (right + w*middle) = (left, middle, right) := by
  unfold decodeBins
  rw [Nat.add_mul_mod_self_left, Nat.add_mul_mod_self_left,
    Nat.add_mul_div_left _ _ (by omega), Nat.div_eq_of_lt lo,
    Nat.mod_eq_of_lt lo, Nat.mod_eq_of_lt hi, Nat.zero_add]

end HoldingTopology

namespace HoldingTopology

-- Counts in one written circuit. Feasibility is supplied by the word.
structure Neighbours where
  twos : Nat
  zeros : Nat
  bothTwo : Nat
  twoZero : Nat
  bothZero : Nat

-- Zero- and two-held bins at the three integral dwell times.
def Neighbours.bins (s : Neighbours) (n : Nat) :=
  ((n + s.bothTwo - 2*s.twos, s.zeros - s.twoZero, s.bothZero),
   (s.bothTwo, s.twos - s.twoZero, n + s.bothZero - 2*s.zeros))

def readings (w : Nat) (bins : Nat × Nat × Nat) :=
  (bins.1 + w*bins.2.1, bins.2.2 + w*bins.2.1)

private theorem unpack (w : Nat) (x y : Nat × Nat × Nat)
    (bounds : x.1 < w ∧ x.2.2 < w) (other : y.1 < w ∧ y.2.2 < w)
    (same : readings w x = readings w y) : x = y := by
  have eq := congrArg (fun r => decodeBins w r.1 r.2) same
  simpa only [readings, decodeReadings _ _ _ _ bounds.1 bounds.2,
    decodeReadings _ _ _ _ other.1 other.2] using eq

-- Every two starting here or at the previous beat occupies one slot.
-- The corresponding inclusion-exclusion bound also holds for zeros.
def Neighbours.bounds (s : Neighbours) (n : Nat) :=
  s.twos ≤ n ∧ s.zeros ≤ n ∧ s.bothTwo ≤ s.twos ∧ s.bothZero ≤ s.zeros ∧
  s.twoZero ≤ s.twos ∧ 2*s.twos ≤ n + s.bothTwo ∧ 2*s.zeros ≤ n + s.bothZero

theorem neighboursFromReadings (n w : Nat) (wide : n < w) (a b : Neighbours)
    (ha : a.bounds n) (hb : b.bounds n)
    (empty : readings w (a.bins n).1 = readings w (b.bins n).1)
    (two : readings w (a.bins n).2 = readings w (b.bins n).2) : a = b := by
  unfold Neighbours.bounds at ha hb
  have lo := unpack w _ _ (by simp only [Neighbours.bins]; constructor <;> omega)
    (by simp only [Neighbours.bins]; constructor <;> omega) empty
  have hi := unpack w _ _ (by simp only [Neighbours.bins]; constructor <;> omega)
    (by simp only [Neighbours.bins]; constructor <;> omega) two
  cases a
  cases b
  simp only [Neighbours.bins, Prod.mk.injEq] at lo hi
  simp only [Neighbours.mk.injEq]
  simp only at ha hb
  omega

end HoldingTopology
