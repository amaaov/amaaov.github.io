import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Ring

/- Guided release. The scalar identities also apply componentwise in 3D.
   Time and angular speed must use reciprocal units. -/
namespace Gravilator.Launch
noncomputable section

def area (x : ℝ) := x^3*(1-x/2)
def ramp (a b d t : ℝ) := a*t + (b-a)*d*area (t/d)
def rate (a b x : ℝ) := a + (b-a)*x^2*(3-2*x)

-- In the normalized interval, the linear and quadratic coefficients
-- give the speed and half its derivative. Both joins have zero acceleration.
theorem angularRate (a b x h : ℝ) :
    ramp a b 1 (x+h) - ramp a b 1 x =
      h*rate a b x + h^2*(b-a)*3*x*(1-x) +
        h^3*(b-a)*(1-2*x-h/2) := by
  unfold ramp rate area
  ring

theorem rampEnds (a b : ℝ) {d : ℝ} (pos : 0 < d) :
    ramp a b d 0 = 0 ∧ ramp a b d d = d*(a+b)/2 ∧ rate a b 0 = a ∧ rate a b 1 = b := by
  unfold ramp rate area
  rw [div_self pos.ne']
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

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

-- One end of the quintic correction. In normalized time its position,
-- speed and acceleration start at p,v,a and all vanish at the far end.
def blend (x : ℝ) := x^3*(10 - 15*x + 6*x^2)
def correction (p v a x : ℝ) :=
  p*blend (1-x) + v*x*(1-x)^3*(1+3*x) + a*x^2*(1-x)^3/2

theorem hermite (p v a h : ℝ) :
    correction p v a h = p + h*v + h^2*a/2 +
      h^3*(p*(-10+15*h-6*h^2) + v*(-6+8*h-3*h^2) + a*(-3+3*h-h^2)/2) ∧
    correction p v a (1+h) =
      -h^3*(p*(10+15*h+6*h^2) + v*(1+h)*(4+3*h) + a*(1+h)^2/2) := by
  unfold correction blend
  constructor <;> ring

theorem partition (x : ℝ) : blend x + blend (1-x) = 1 := by
  unfold blend
  ring

-- Relative height is -r cos(angle). Its initial velocity is
-- r omega sin(angle). The two half turns have opposite launch rates.
open Real in
theorem wallHeights {r speed : ℝ} (hr : 0 < r) (hs : 0 < speed) :
    let up := π / 4
    let down := π - π / 4
    (-r) * cos up < 0 ∧ 0 < r * speed * sin up ∧ 0 < -r * cos (up + π) ∧
    0 < -r * cos down ∧ r * (-speed) * sin down < 0 ∧ -r * cos (down - π) < 0 := by
  dsimp only
  rw [cos_add_pi, cos_sub_pi, cos_pi_sub, sin_pi_sub, cos_pi_div_four, sin_pi_div_four]
  simp only [neg_mul, mul_neg, neg_neg, neg_lt_zero]
  exact ⟨by positivity, by positivity, by positivity, by positivity, by positivity, by positivity⟩

-- Depth in micrometres. In a front plane the offsets of material
-- points along Z stay within the half-width. The depth coordinate
-- interpolates between equal endpoints during flight and carry.
-- u and v can be independent linear or eased parameters at any time.
def lane (z pitch i u : ℝ) :=
  (1-u)*(z+pitch*i) + u*(z+pitch*i)

def wallGap (pitch radius gap : ℝ) : Prop :=
  0 < gap ∧ ∀ z i j u v x y : ℝ, i+1 ≤ j → x ≤ radius → -radius ≤ y →
    gap ≤ (lane z pitch j v + y) - (lane z pitch i u + x)

theorem wallClearance : wallGap 110000 42000 26000 ∧
    wallGap 110000 44625 20750 ∧ wallGap 35000 8000 19000 := by
  have fixed (z p i u : ℝ) : lane z p i u = z+p*i := by unfold lane; ring
  unfold wallGap
  refine ⟨⟨by norm_num, ?_⟩, ⟨by norm_num, ?_⟩, ⟨by norm_num, ?_⟩⟩
  all_goals
    intro z i j u v x y hij hx hy
    rw [fixed, fixed]
    linarith

-- A mirror reverses the angular sign and preserves vertical speed.
theorem mirrorRate (r speed angle : ℝ) :
    r * (-speed) * Real.sin (-angle) = r * speed * Real.sin angle := by
  rw [Real.sin_neg]
  ring

-- Only the angular velocity is required to vanish. The handle can move.
theorem turnZero {a b : ℝ} {w : ℝ → ℝ} (order : a ≤ b)
    (smooth : ContinuousOn w (Set.Icc a b)) (change : w a * w b < 0) :
    ∃ t ∈ Set.Ioo a b, w t = 0 := by
  have hit : (0 : ℝ) ∈ w '' Set.Icc a b := by
    rcases mul_neg_iff.mp change with h | h
    · exact intermediate_value_Icc' order smooth ⟨h.2.le,h.1.le⟩
    · exact intermediate_value_Icc order smooth ⟨h.1.le,h.2.le⟩
  obtain ⟨t, ⟨lo, hi⟩, zero⟩ := hit
  refine ⟨t, ⟨lo.lt_of_ne ?_, hi.lt_of_ne ?_⟩, zero⟩
  · intro eq
    simp [eq, zero] at change
  · intro eq
    simp [← eq, zero] at change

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
#print axioms partition
#print axioms wallHeights
#print axioms wallClearance
#print axioms mirrorRate
#print axioms turnZero
