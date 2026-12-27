import Std

namespace HoldingTopology.RestCost

-- Feasible schedules assign times satisfying target >= source + weight.
abbrev Edge := Nat × Nat × Int

inductive Walk (edges : List Edge) : Nat → Nat → Int → Prop
  | start (x : Nat) : Walk edges x x 0
  | step {x y z : Nat} {w c : Int} (prefixPath : Walk edges x y w)
      (edge : (y,z,c) ∈ edges) : Walk edges x z (w+c)

def Fits (edges : List Edge) (t : Nat → Int) :=
  ∀ i j c, (i,j,c) ∈ edges → t i + c ≤ t j

theorem pathBound {edges : List Edge} {t : Nat → Int} (fits : Fits edges t)
    {i j : Nat} {w : Int} (p : Walk edges i j w) : t i + w ≤ t j := by
  induction p with
  | start => simp
  | step _ edge ih =>
    have := fits _ _ _ edge
    omega

theorem cycleBound {edges : List Edge} {t : Nat → Int} (fits : Fits edges t)
    {i : Nat} {w : Int} (p : Walk edges i i w) : w ≤ 0 := by
  have := pathBound fits p
  omega

-- When the edge weights are integral, floor rounding preserves every
-- constraint on a finer clock, including edges with negative weights.
theorem roundDown {edges : List Edge} (x : Nat → Int) (u : Int) (scale : 0 < u)
    (fine : ∀ i j c, (i,j,c) ∈ edges → x i + c*u ≤ x j) :
    Fits edges (fun i => x i / u) := by
  intro i j c edge
  have h := Int.ediv_le_ediv scale (fine i j c edge)
  rwa [Int.add_mul_ediv_right _ _ (by omega)] at h

-- In a period of 16 units with phase 5, put the rest at [0,3).
-- Each left onset and its right copy must avoid that rest.
def allowed (u x : Nat) := (3*u ≤ x ∧ x ≤ 10*u) ∨ (14*u ≤ x ∧ x ≤ 15*u)

-- Use only the wraparound two-gap span and two cross-hand exclusions.
theorem phaseFive {u a c d w : Nat} (_unit : 0 < u)
    (first : allowed u a) (third : allowed u c) (last : allowed u d)
    (ordered : a < c) (gap : c+2*u ≤ d)
    (wrap : a+16*u ≤ c+w)
    (cd : c+6*u ≤ d ∨ d ≤ c+4*u)
    (da : d+6*u ≤ a+16*u ∨ a+17*u ≤ d+5*u) : 10*u ≤ w := by
  unfold allowed at *
  omega

-- For an odd cycle 2m+1, put t on m positions and b-t on m+1.
-- This capacity is sufficient when both odd-cycle bounds are met.
theorem oddCapacity (m b r total : Nat)
    (peak : r ≤ b) (mean : 2*total ≤ (2*m+1)*b)
    (adjacent : total+r ≤ (m+1)*b) :
    ∃ t, r ≤ t ∧ t ≤ b ∧ b-t ≤ t ∧ total ≤ m*t + (m+1)*(b-t) := by
  refine ⟨max r ((b+1)/2), ?_⟩
  rw [Nat.add_mul, Nat.one_mul, Nat.mul_sub]
  rw [Nat.add_mul, Nat.one_mul, Nat.mul_assoc] at mean
  rw [Nat.add_mul, Nat.one_mul] at adjacent
  omega

end HoldingTopology.RestCost
