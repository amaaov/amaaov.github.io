import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace Gravilator
noncomputable section

-- Right to left from a to -b. The next throw mirrors this one after lag d.
def x (a v t : ℝ) := a - v*t
def y (g T t : ℝ) := g*t*(T-t)/2

theorem crossing (a b v g T d t : ℝ) (flight : v*T = a+b)
    (gravity : 0 < g) (later : 0 < d) (overlap : d < T) :
    (d ≤ t ∧ t ≤ T ∧ x a v t = -x a v (t-d) ∧ y g T t = y g T (t-d)) ↔
    (2*t = T+d ∧ a=b) := by
  unfold x y
  have height : g*d*(T+d-2*t) = 2*(g*t*(T-t)/2-g*(t-d)*(T-(t-d))/2) := by ring
  constructor
  · rintro ⟨_,_,hx,hy⟩
    have zero : T+d-2*t = 0 := (mul_eq_zero.mp
      (show g*d*(T+d-2*t) = 0 by linarith)).resolve_left (mul_pos gravity later).ne'
    exact ⟨by linarith, by linarith [congrArg (v * ·) zero]⟩
  · rintro ⟨ht,hab⟩
    refine ⟨by linarith, by linarith, ?_, ?_⟩
    · linarith [congrArg (v * ·) ht]
    · rw [show T+d-2*t = 0 by linarith, mul_zero] at height
      linarith

-- Squared distance for adjacent airborne centres of the default score.
theorem clearance (t : ℝ) :
    let dx := x 0.22 0.7 t + x 0.22 0.7 (t-0.4)
    let dy := y 9.81 1 t - y 9.81 1 (t-0.4)
    0.24^2 < dx^2 + dy^2 := by
  intro dx dy
  have cert : (1.4^2 + 3.924^2) * (dx^2 + dy^2) =
      (3.924*0.26)^2 + (1.4*dx + 3.924*dy)^2 := by
    unfold dx dy x y
    ring
  linarith only [cert, sq_nonneg (1.4*dx+3.924*dy)]

-- At full length, dotRA is r·a before applying the cord force.
-- The radial acceleration constraint is r·r'' = -|v|².
theorem tension (length dotRA speedSq q : ℝ) (hl : 0 < length) :
    (0 ≤ q ∧ dotRA - length*q = -speedSq) ↔
    (0 ≤ dotRA + speedSq ∧ q = (dotRA + speedSq)/length) := by
  rw [eq_div_iff hl.ne']
  constructor
  · rintro ⟨hq,he⟩
    exact ⟨by linarith [mul_nonneg hl.le hq], by linarith⟩
  · rintro ⟨h,he⟩
    exact ⟨nonneg_of_mul_nonneg_left (by linarith : 0 ≤ q*length) hl, by linarith⟩

-- For a unit direction n, the impulse v' = v - (v·n)n removes
-- the radial component and exactly its squared speed in the grip frame.
theorem recapture (x y z i j k : ℝ) (unit : i^2 + j^2 + k^2 = 1) :
    let w := x*i+y*j+z*k
    let a := x-w*i
    let b := y-w*j
    let c := z-w*k
    a*i+b*j+c*k = 0 ∧ a^2+b^2+c^2+w^2 = x^2+y^2+z^2 := by
  intro w a b c
  constructor
  · calc
      _ = w*(1-(i^2+j^2+k^2)) := by unfold a b c w; ring
      _ = 0 := by rw [unit]; ring
  · calc
      _ = x^2+y^2+z^2 + w^2*(i^2+j^2+k^2-1) := by unfold a b c w; ring
      _ = _ := by rw [unit]; ring

-- Alternating long and short clock gaps. The forecast is in mean beats.
def forecast (p gap : ℝ) := 0.6*p + 0.4*gap

theorem swingPair (s e : ℝ) :
    forecast (1-s/4+e) (1+s) = 1+s/4+0.6*e ∧
    forecast (forecast (1-s/4+e) (1+s)) (1-s) = 1-s/4+0.36*e := by
  unfold forecast
  constructor <;> ring

-- Odd height just before a short gap, on the limiting two-cycle.
theorem lateCatch (h d s : ℝ) :
    h-s < (h-d)*(1+s/4) ↔ 4*d < (h+4-d)*s := by
  constructor <;> intro hyp <;> linarith

theorem cascadeThreshold (s : ℝ) :
    3-s < (3-0.6)*(1+s/4) ↔ 3/8 < s := by
  rw [lateCatch]
  constructor <;> intro hyp <;> linarith

-- Free length per pair of beats for equal final holds of duration d.
theorem freeLength (s d : ℝ) (swing : 0 ≤ s) (dwell : d ≤ 1) :
    max 0 (1+s-d) + max 0 (1-s-d) = 2-2*d+max 0 (d+s-1) := by
  rw [max_eq_right (show 0 ≤ 1+s-d by linarith)]
  rcases le_total d (1-s) with h|h
  · rw [max_eq_right (show 0 ≤ 1-s-d by linarith), max_eq_left (show d+s-1 ≤ 0 by linarith)]
    ring
  · rw [max_eq_left (show 1-s-d ≤ 0 by linarith), max_eq_right (show 0 ≤ d+s-1 by linarith)]
    ring

-- With occupancy at most two, the mean and the free share determine
-- the double-hold share even though the sign merges one and two.
theorem doubleShare (free one two mean : ℝ)
    (total : free+one+two=1) (moment : mean=one+2*two) :
    two = mean+free-1 := by linarith

-- In a gap before all pending releases, the first catch controls freedom.
theorem freePrefix {ι : Type} (catchAt releaseAt : ι → ℝ) (t : ℝ) (first : ι)
    (pending : ∀ i, t < releaseAt i) (earliest : ∀ i, catchAt first ≤ catchAt i) :
    (¬ ∃ i, catchAt i ≤ t ∧ t < releaseAt i) ↔ t < catchAt first := by
  constructor
  · intro empty
    exact lt_of_not_ge (fun h => empty ⟨first, h, pending first⟩)
  · rintro before ⟨i, held, _⟩
    exact (not_le_of_gt (lt_of_lt_of_le before (earliest i))) held

#print axioms freePrefix
#print axioms swingPair
#print axioms lateCatch
#print axioms cascadeThreshold
#print axioms freeLength
#print axioms doubleShare
#print axioms tension
#print axioms recapture
#print axioms crossing
#print axioms clearance

end
end Gravilator
