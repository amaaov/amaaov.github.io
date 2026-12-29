import Std

namespace Radio

-- The survey compares distinct rows. Identical vectors can still tie at zero.
def gap (x y : Nat) := (x - y) + (y - x)

theorem gap_zero (x y : Nat) : gap x y = 0 ↔ x = y := by
  unfold gap
  omega

def distance2 (pairs : List (Nat × Nat)) :=
  (pairs.map fun (x,y) => gap x y * gap x y).sum

theorem distance_zero (pairs : List (Nat × Nat)) :
    distance2 pairs = 0 ↔ ∀ p ∈ pairs, p.1 = p.2 := by
  induction pairs with
  | nil => simp [distance2]
  | cons p tail ih =>
    change gap p.1 p.2 * gap p.1 p.2 + distance2 tail = 0 ↔ _
    simp [Nat.add_eq_zero_iff, Nat.mul_eq_zero, gap_zero, ih]

-- A nearest neighbour witnesses the minimum among all other rows.
def nearest (d : Nat) (others : List Nat) :=
  d ∈ others ∧ ∀ x ∈ others, d ≤ x

theorem nearest_unique {a b : Nat} {xs : List Nat}
    (ha : nearest a xs) (hb : nearest b xs) : a = b :=
  Nat.le_antisymm (ha.2 b hb.1) (hb.2 a ha.1)

theorem distinct_threshold {a k : Nat} {xs : List Nat} (h : nearest a xs) :
    k ≤ a ↔ ∀ x ∈ xs, k ≤ x :=
  ⟨fun hk x hx => Nat.le_trans hk (h.2 x hx), fun hall => hall a h.1⟩

-- For a hundredths-of-a-pulse clock, the next bar begins 4*r ticks later.
def offset (start : Nat) := (100 - start % 100) % 100

theorem first_pulse (start : Nat) :
    offset start < 100 ∧ (start + offset start) % 100 = 0 := by
  unfold offset
  omega

theorem in_bar {start rate i : Nat} (lo : 100 ≤ rate) (hi : rate ≤ 150)
    (inside : offset start + 100*i < 4*rate) : i < 6 := by omega

theorem carry {start rate i : Nat}
    (last : offset start + 100*i < 4*rate)
    (next : 4*rate ≤ offset start + 100*(i+1)) :
    4*rate + offset (start + 4*rate) = offset start + 100*(i+1) := by
  unfold offset at *
  omega

-- A cyclic list can start at any selected position.
theorem tour_index {n : Nat} (positive : 0 < n) (start piece : Nat) :
    (start + piece) % n < n := Nat.mod_lt _ positive

theorem tour_wrap (n start : Nat) : (start + n) % n = start % n := by
  simp

theorem tour_injective {n start i j : Nat} (s : start < n) (a : i < n) (b : j < n)
    (same : (start + i) % n = (start + j) % n) : i = j := by
  have wrap (k : Nat) (h : k < n) : (start + k) % n =
      if start + k < n then start + k else start + k - n := by
    split
    · exact Nat.mod_eq_of_lt (by omega)
    · rw [Nat.mod_eq_sub_mod (by omega), Nat.mod_eq_of_lt (by omega)]
  rw [wrap i a, wrap j b] at same
  split at same <;> split at same <;> omega

end Radio

namespace Radio

-- For one label there are g greater counts and t tied counts (itself included).
-- Twice the count above its midrank is 2*g + (t-1).
def rankNumerator (g t : Nat) := 2*g + (t-1)

theorem midrank_bound {n g t : Nat} (present : 0 < t) (fit : g+t ≤ n) :
    rankNumerator g t ≤ 2*(n-1) := by
  unfold rankNumerator
  omega

theorem all_tied {n : Nat} (several : 1 < n) :
    2 * rankNumerator 0 n = 2*(n-1) ∧ 0 < 2*(n-1) := by
  unfold rankNumerator
  omega

theorem pair_bounds {a b shared : Nat} (ha : shared ≤ a) (hb : shared ≤ b)
    (present : 0 < a) : shared ≤ a+b-shared ∧ 0 < a+b-shared := by omega

-- Missing observations never cast a vote. A recorded zero still counts.
theorem zero_vote (xs : List (Option Nat)) :
    (List.filterMap id (some 0 :: xs)).length = (List.filterMap id (none :: xs)).length + 1 := by
  simp

end Radio
