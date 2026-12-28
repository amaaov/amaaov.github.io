import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace Gravilator.Rethrow
noncomputable section

-- Any descending catch followed by a launch must pass the vertical
-- braking test backwards in time. x,y,z are the point 3.924/16 s before launch.
theorem lowCap {x y z : ℝ} (depth : z ≤ -0.24)
    (backward : y ≤ 1.18 - 3.924^2/(2*16 : ℝ)) :
    ¬ x^2 + (y-1.465)^2 + z^2 ≤ 0.49 := by
  intro reach
  linarith only [depth, backward, reach, sq_nonneg x, sq_nonneg (z+0.24),
    sq_nonneg (y-0.7)]

-- Integrated inequalities for one vertical velocity, with initial
-- acceleration b and final acceleration zero. They apply on every subinterval.
def Capacity (j r b : ℝ) (v : ℝ → ℝ) :=
  ∀ t : ℝ, 0 ≤ t → 2*t ≤ r →
    |v t - v 0 - b*t| ≤ j*t^2/2 ∧
    |v (r-t) - v t| ≤ 36*(r-2*t) ∧
    |v r - v (r-t)| ≤ j*t^2/2

-- The unknown acceleration at the cue cancels only because it is shared.
theorem gap {j r b : ℝ} {v w : ℝ → ℝ}
    (launch : Capacity j r b v) (stop : Capacity j r b w)
    (same : v 0 = w 0) (t : ℝ) (pos : 0 ≤ t) (fits : 2*t ≤ r) :
    v r - w r ≤ 2*j*t^2 + 72*(r-2*t) := by
  obtain ⟨p,q,s⟩ := launch t pos fits
  obtain ⟨f,g,h⟩ := stop t pos fits
  linarith only [same, (abs_le.mp p).2, (abs_le.mp q).2, (abs_le.mp s).2,
    (abs_le.mp f).1, (abs_le.mp g).1, (abs_le.mp h).1]

theorem latestCue {j r b h : ℝ} {v w : ℝ → ℝ} (time : 0 ≤ r)
    (jerk : 0 < j) (ramp : j*h = 36) (short : h ≤ 0.03)
    (launch : Capacity j r b v) (stop : Capacity j r b w)
    (same : v 0 = w 0) (target : v r = 3.924) (rest : w r = 0) :
    0.0545 + h ≤ r := by
  have pos : 0 ≤ h := by
    by_contra! neg
    linarith [mul_neg_of_pos_of_neg jerk neg]
  have area : j*h^2 = 36*h := by rw [sq, ← mul_assoc, ramp]
  have fits : 2*h ≤ r := by
    by_contra! small
    have bound := gap launch stop same (r/2) (by linarith) (by linarith)
    have square : (r/2)^2 ≤ h^2 := by
      nlinarith [mul_nonneg (show 0 ≤ h-r/2 by linarith) (show 0 ≤ h+r/2 by linarith)]
    linarith only [bound, target, rest, mul_le_mul_of_nonneg_left square jerk.le, short, area]
  linarith only [gap launch stop same h pos fits, area, target, rest]

-- A symmetric trapezoid has velocity increment peak*(r-h).
theorem pulse {r h : ℝ} (time : r = 0.0545 + h) :
    let gain := 36*h/2 + 36*(r-2*h) + 36*h/2
    1.962 + gain = 3.924 ∧ 1.962 - gain = 0 := by
  dsimp
  constructor <;> linarith

end
end Gravilator.Rethrow
#print axioms Gravilator.Rethrow.lowCap
#print axioms Gravilator.Rethrow.gap
#print axioms Gravilator.Rethrow.latestCue
#print axioms Gravilator.Rethrow.pulse
