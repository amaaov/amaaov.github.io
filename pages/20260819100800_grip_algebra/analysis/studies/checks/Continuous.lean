import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/- 55500 versus 50505. Slice a five-beat circle at the same fractional
   offset before each beat. Each slice sees zero, one or two held slots
   per ball. A whole-beat shift rotates the five slots. -/
namespace FiveBeat
abbrev Mode := Fin 7 -- 0 compares mixed states, 1..6 name the second score
abbrev Phase := Fin 5

def right (m : Mode) : List Nat :=
  [[0,2,4], [0,2,4], [0,4,2], [2,0,4], [2,4,0], [4,0,2], [4,2,0]][m.val]!

def row (length shift i : Nat) (rs : List Nat) :=
  rs.map fun r => decide ((r + shift + 5 - i) % 5 < length)

def mixed (xs : List Bool) := xs.contains true && xs.contains false

def cost (m : Mode) (s : Phase) (a b : Nat) : Nat :=
  ((List.range 5).map fun i =>
    let x := row a 0 i [0,1,2]
    let y := row b s.val i (right m)
    if m = 0 then (mixed x != mixed y).toNat
    else (x.zipWith (· != ·) y).count true).sum

def floorCost (sign : Bool) (a : Nat) :=
  if a = 0 then 0 else if sign && a == 2 then 1 else 2

def bestMode (sign : Bool) : Mode := if sign then 0 else 5
def bestShift (sign : Bool) : Phase := if sign then 0 else 1

-- The bound depends only on the first strip's slice length.
set_option maxHeartbeats 6000000 in
theorem rows : ∀ (m : Mode) (s : Phase) (k i j : Bool),
    floorCost (m == 0) (k.toNat + i.toNat) ≤
      cost m s (k.toNat + i.toNat) (k.toNat + j.toNat) := by decide +kernel

theorem sharp : ∀ (sign k i : Bool),
    cost (bestMode sign) (bestShift sign) (k.toNat + i.toNat) (k.toNat + i.toNat) =
    floorCost sign (k.toNat + i.toNat) := by decide +kernel

noncomputable section

-- At time i-x, r whole beats then x remain to the next release.
theorem window (k : Bool) {r : ℕ} {x f : ℝ} (hx : 0 < x) (hx1 : x ≤ 1)
    (hf : 0 ≤ f) (hf1 : f ≤ 1) :
    (r : ℝ) + x ≤ k.toNat + f ↔ r < k.toNat + (decide (x ≤ f)).toNat := by
  by_cases h : x ≤ f
  · simp only [decide_eq_true h, Bool.toNat_true, Nat.lt_succ_iff]
    constructor
    · intro hr
      by_contra hn
      have : (k.toNat : ℝ) + 1 ≤ r := by exact_mod_cast Nat.lt_of_not_ge hn
      linarith
    · intro hr
      have : (r : ℝ) ≤ k.toNat := by exact_mod_cast hr
      linarith
  · simp only [decide_eq_false h, Bool.toNat_false, Nat.add_zero]
    constructor
    · intro hr
      by_contra hn
      have : (k.toNat : ℝ) ≤ r := by exact_mod_cast le_of_not_gt hn
      linarith
    · intro hr
      have : (r : ℝ) + 1 ≤ k.toNat := by exact_mod_cast hr
      linarith

theorem prefixes {x f u : ℝ} (hx : 0 < x) (hx1 : x ≤ 1) :
    (x ≤ 1-u → (x ≤ f ↔ x ≤ min f (1-u)) ∧ (x+u ≤ f ↔ x ≤ max (f-u) 0)) ∧
    (1-u < x → (x ≤ f ↔ x-(1-u) ≤ f - min f (1-u)) ∧
      (x+u-1 ≤ f ↔ x-(1-u) ≤ min f u)) := by
  constructor
  · intro h
    simp only [le_min_iff, le_max_iff]
    constructor
    · exact ⟨fun hf => ⟨hf,h⟩, And.left⟩
    · rw [or_iff_left (not_le.mpr hx)]
      exact le_sub_iff_add_le.symm
  · intro h
    rw [le_min_iff]
    rcases le_total f (1-u) with hf | hf
    · rw [min_eq_left hf]
      constructor <;> constructor <;> intro <;> first | constructor <;> linarith | linarith
    · rw [min_eq_right hf]
      constructor <;> constructor <;> intro <;> first | constructor <;> linarith | linarith

-- In a slab of width w the long prefixes have lengths a and b.
def slab (c : Bool → Bool → ℝ) (w a b : ℝ) : ℝ :=
  min a b * c true true + (a - min a b) * c true false +
  (b - min a b) * c false true + (w - max a b) * c false false

theorem slabBound (c : Bool → Bool → ℝ) (lo : Bool → ℝ)
    (h : ∀ i j, lo i ≤ c i j) {w a b : ℝ} (ha : 0 ≤ a) (hb : 0 ≤ b)
    (aw : a ≤ w) (bw : b ≤ w) :
    a * lo true + (w - a) * lo false ≤ slab c w a b := by
  have one := mul_le_mul_of_nonneg_left (h true true) (le_min ha hb)
  have two := mul_le_mul_of_nonneg_left (h true false) (sub_nonneg.mpr (min_le_left a b))
  have three := mul_le_mul_of_nonneg_left (h false true) (sub_nonneg.mpr (min_le_right a b))
  have four := mul_le_mul_of_nonneg_left (h false false) (sub_nonneg.mpr (max_le aw bw))
  unfold slab
  rcases le_total a b with h'|h'
  · rw [min_eq_left h', max_eq_right h'] at *
    linarith
  · rw [min_eq_right h', max_eq_left h'] at *
    linarith

def slice (m : Mode) (s : Phase) (k i j : Bool) : ℝ :=
  cost m s (k.toNat + i.toNat) (k.toNat + j.toNat)

def lower (sign k i : Bool) : ℝ := floorCost sign (k.toNat + i.toNat)

-- D = k + f and the shift is s + u. For x in (0,1] the shifted
-- offset x+u wraps exactly once when x > 1-u.
def duration (m : Mode) (s : Phase) (k : Bool) (f u : ℝ) :=
  slab (slice m s k) (1-u) (min f (1-u)) (max (f-u) 0) +
  slab (slice m (s+1) k) u (f - min f (1-u)) (min f u)

def optimum (sign : Bool) (d : ℝ) :=
  if sign then min (2*d) (3-d) else 2 * min d 1

theorem interpolate (sign k : Bool) {f : ℝ} (hf : 0 ≤ f) (h1 : f ≤ 1) :
    optimum sign (k.toNat + f) = f * lower sign k true + (1-f) * lower sign k false := by
  cases sign <;> cases k <;> simp [optimum, lower, floorCost, Bool.toNat] <;>
    (first | rw [min_eq_left (by linarith)] | rw [min_eq_right (by linarith)]) <;> ring

theorem bound (m : Mode) (s : Phase) (k : Bool) {f u : ℝ}
    (hf : 0 ≤ f) (h1 : f ≤ 1) (hu : 0 ≤ u) (hu1 : u ≤ 1) :
    optimum (m == 0) (k.toNat + f) ≤ duration m s k f u := by
  have h (r : Phase) (i j : Bool) : lower (m == 0) k i ≤ slice m r k i j :=
    Nat.cast_le.mpr (rows m r k i j)
  have a := slabBound _ _ (h s) (le_min hf (sub_nonneg.mpr hu1)) (le_max_right (f-u) 0)
    (min_le_right f (1-u)) (max_le (by linarith) (by linarith))
  have b := slabBound _ _ (h (s+1)) (sub_nonneg.mpr (min_le_left f (1-u))) (le_min hf hu)
    (show f - min f (1-u) ≤ u from sub_le_comm.mp (le_min (by linarith) (by linarith)))
    (min_le_right f u)
  rw [interpolate _ _ hf h1, duration]
  linarith only [a, b]

theorem attains (sign k : Bool) {f : ℝ} (hf : 0 ≤ f) (h1 : f ≤ 1) :
    duration (bestMode sign) (bestShift sign) k f 0 = optimum sign (k.toNat + f) := by
  rw [interpolate _ _ hf h1]
  have eq (i : Bool) : slice (bestMode sign) (bestShift sign) k i i = lower sign k i := by
    unfold slice lower
    rw [sharp]
  simp [duration, slab, eq, min_eq_left h1, max_eq_left hf, min_eq_right hf]

theorem minimum (sign : Bool) {d : ℝ} (hd : 0 ≤ d) (hd2 : d ≤ 2) :
    ∃ (k : Bool) (f : ℝ), d = k.toNat + f ∧ 0 ≤ f ∧ f ≤ 1 ∧
      duration (bestMode sign) (bestShift sign) k f 0 = optimum sign d ∧
      ∀ (m : Mode) (s : Phase) (u : ℝ), (m == 0) = sign → 0 ≤ u → u ≤ 1 →
        optimum sign d ≤ duration m s k f u := by
  obtain ⟨k, f, rfl, hf, h1⟩ : ∃ (k : Bool) (f : ℝ), d = k.toNat + f ∧ 0 ≤ f ∧ f ≤ 1 := by
    by_cases h : d ≤ 1
    · exact ⟨false, d, by simp, hd, h⟩
    · exact ⟨true, d-1, by simp [Bool.toNat], by linarith, by linarith⟩
  refine ⟨k, f, rfl, hf, h1, attains sign k hf h1, ?_⟩
  rintro m s u rfl hu hu1
  exact bound m s k hf h1 hu hu1

end
end FiveBeat
#print axioms FiveBeat.window
#print axioms FiveBeat.prefixes
#print axioms FiveBeat.minimum
