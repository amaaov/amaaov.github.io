import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Ring

/- Guided release. The scalar identities also apply componentwise in 3D.
   Time and angular speed must use reciprocal units. -/
namespace Gravilator.Launch
noncomputable section

def ramp (a b d t : ℝ) := a*t + (b-a)*t^2/(2*d)

-- Exact increments identify the linear coefficient and quadratic remainder.
theorem angularRate (a b d t h : ℝ) :
    ramp a b d (t+h) - ramp a b d t =
      h*(a + (b-a)*t/d) + (b-a)*h^2/(2*d) := by
  unfold ramp
  ring

theorem rampEnds (a b : ℝ) {d : ℝ} (pos : 0 < d) :
    ramp a b d 0 = 0 ∧ ramp a b d d = d*(a+b)/2 ∧ a+(b-a)*d/d = b := by
  unfold ramp
  refine ⟨by ring, ?_, ?_⟩ <;> field_simp
  ring

-- Three acceleration intervals with velocities a, 0.8m, 1.2m, b.
theorem holdBudget (a b delta : ℝ) {w : ℝ} (lo : 0 < w) (hi : w ≤ 1/4) :
    let m := (delta-w*(a+b)/2)/(1-w)
    ramp a (4*m/5) w w + ramp (4*m/5) (6*m/5) (1-2*w) (1-2*w) +
      ramp (6*m/5) b w w = delta := by
  have mid : 0 < 1-2*w := by linarith
  have den : 0 < 1-w := by linarith
  dsimp only
  rw [(rampEnds _ _ lo).2.1, (rampEnds _ _ mid).2.1, (rampEnds _ _ lo).2.1]
  field_simp
  ring

-- Each coordinate of grip velocity equals centre velocity minus the
-- rotational velocity of its lever. The other end has twice the lever.
theorem release (center leverRate : ℝ) :
    let grip := center - leverRate
    grip + leverRate = center ∧ grip + 2*leverRate = center + leverRate := by
  dsimp only
  constructor <;> ring

-- Acceleration relative to a translating grip in a fixed plane.
-- Positive radial direction points from the grip to the head.
theorem drivenCord (gR gT r omega alpha pull m : ℝ) :
    let handR := gR + r*omega^2 - pull
    let handT := gT - r*alpha
    (handR - r*omega^2 = gR - pull) ∧ (handT + r*alpha = gT) ∧
      m*r*(gT-handT) = m*r^2*alpha := by
  dsimp only
  refine ⟨?_, ?_, ?_⟩ <;> ring

-- Zero relative tangential acceleration need not mean zero inward acceleration.
theorem positivePull {m r omega : ℝ} (hm : 0 < m) (hr : 0 < r) (ho : omega ≠ 0) :
    0 < m*r*omega^2 := by positivity

-- The correction starts with velocity v and ends with zero velocity.
theorem hermite (p v h : ℝ) :
    let correction := fun x : ℝ => p*(1+2*x)*(1-x)^2 + v*x*(1-x)^2
    correction h = p + h*v + h^2*(p*(2*h-3) + v*(h-2)) ∧
    correction (1+h) = h^2*(p*(3+2*h) + v*(1+h)) := by
  dsimp only
  constructor <;> ring

end
end Gravilator.Launch

open Gravilator.Launch
#print axioms angularRate
#print axioms rampEnds
#print axioms holdBudget
#print axioms release
#print axioms drivenCord
#print axioms positivePull
#print axioms hermite
