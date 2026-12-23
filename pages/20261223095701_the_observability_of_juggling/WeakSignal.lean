import Std

-- Integrals scaled to common integer units. The pulse shape and the two
-- support inequalities are justified in the written argument.
namespace WeakSignal

def combined (zero one two : Int) := 3 * (zero - two) - 5 * (zero - one)

theorem separation (r s : Int)
    (overlap : 0 ≤ s) (support : 2*s ≤ r) :
    r ≤ combined (3*r+4*s) (2*r+4*s) (r+3*s) ∧
    combined (3*r+2*s) (r+5*s) (2*r+3*s) ≤ -r := by
  unfold combined
  omega

-- For 3 V₂ − k V₁, measure k in units of 1/m. The test pulses
-- (R,S) = (2,0) and (2,1) suffice to bound the worst signed margin.
theorem bestWeight (k m : Int) :
    min (12*m - 2*k) (k - 3*m) ≤ 2*m ∧
    (2*m ≤ min (12*m - 2*k) (k - 3*m) ↔ k = 5*m) := by
  omega

-- Within one fixed sub-beat position, five background samples rotate.
-- The sum is unchanged when the comparison advances one or two beats.
theorem background (a b c d e : Int) :
    a+b+c+d+e = b+c+d+e+a ∧ a+b+c+d+e = c+d+e+a+b := by
  omega

#print axioms separation
#print axioms bestWeight
#print axioms background
end WeakSignal
