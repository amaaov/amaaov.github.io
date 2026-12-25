import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/- Ideal signed rotation and prescribed poi geometry, in scene coordinates. -/
namespace Gravilator.Spin
noncomputable section
open Real

inductive Plane | front | side | horizontal
abbrev Point := ℝ × ℝ × ℝ

def radius (p : Plane) (r a : ℝ) : Point :=
  match p with
  | .front => (r*sin a, -r*cos a, 0)
  | .side => (0, -r*cos a, -r*sin a)
  | .horizontal => (r*sin a, 0, r*cos a)

def normSq (v : Point) := v.1^2 + v.2.1^2 + v.2.2^2

-- Apply the inverse body yaw to a room vector. The angular phase a
-- does not change sign when the performer turns around.
def relative (θ : ℝ) (v : Point) : Point :=
  (v.1*cos θ - v.2.2*sin θ, v.2.1, v.1*sin θ + v.2.2*cos θ)

theorem quarterTurns (r a : ℝ) :
    let v := radius .side r a
    relative 0 v = v ∧
    relative (π/2) v = radius .front r a ∧
    relative π v = radius .side r (-a) ∧
    relative (π + π/2) v = radius .front r (-a) ∧
    relative (2*π) v = v := by
  simp [relative, radius, cos_add, sin_add]

theorem flats (r a : ℝ) :
    (radius .horizontal r a).2.1 = 0 ∧ (radius .front r a).2.2 = 0 := by
  exact ⟨rfl,rfl⟩

theorem reach (p : Plane) (r a : ℝ) : normSq (radius p r a) = r^2 := by
  cases p <;> simp only [normSq, radius] <;> nlinarith [congrArg (r^2 * ·) (sin_sq_add_cos_sq a)]

theorem flower (p : Plane) (h r a b : ℝ) :
    normSq (radius p h a + radius p r b) =
      h^2 + r^2 + 2*h*r*cos (a-b) := by
  have x := reach p h a
  have y := reach p r b
  rw [cos_sub]
  cases p <;> simp [normSq, radius] at * <;> linarith

-- Count outer contacts by relative phase. On [0,1) the integer k
-- ranges exactly from 0 to n-1 for n positive relative revolutions.
theorem petals (p : Plane) {h r : ℝ} (hh : 0 < h) (hr : 0 < r)
    (a t : ℝ) (n : ℕ) (ht : 0 ≤ t) (hu : t < 1) (hn : 0 < n) :
    normSq (radius p h a + radius p r (a - (n*t)*(2*π))) = (h+r)^2 ↔
      ∃ k : ℤ, 0 ≤ k ∧ k < (n : ℤ) ∧ (k : ℝ) = n*t := by
  rw [flower, sub_sub_cancel]
  have hp : (0 : ℝ) < 2 * h * r := by positivity
  have pn : (0 : ℝ) < n := by exact_mod_cast hn
  constructor
  · intro eq
    have hc : cos (n*t*(2*π)) = 1 := by
      apply mul_left_cancel₀ hp.ne'
      linarith
    obtain ⟨k, hk⟩ := (cos_eq_one_iff _).mp hc
    have he := mul_right_cancel₀ (show (2 : ℝ)*π ≠ 0 by positivity) hk
    have lo : (0 : ℝ) ≤ k := he.symm ▸ mul_nonneg pn.le ht
    have hi : (k : ℝ) < n := by rw [he]; simpa using mul_lt_mul_of_pos_left hu pn
    exact ⟨k, by exact_mod_cast lo, by exact_mod_cast hi, he⟩
  · rintro ⟨k, _, _, hk⟩
    rw [← hk, (cos_eq_one_iff _).mpr ⟨k, rfl⟩]
    ring

theorem butterfly (r a : ℝ) :
    (radius .front r (-a)).1 = -(radius .front r a).1 ∧
    (radius .front r (-a)).2 = (radius .front r a).2 := by
  simp [radius]

theorem half (p : Plane) (r a : ℝ) :
    radius p r (a + π) = -radius p r a := by
  cases p <;> simp [radius, sin_add_pi, cos_add_pi]

theorem isolation (p : Plane) (r a : ℝ) (center : Point) :
    let hand := center + radius p r a
    let head := hand + radius p (2*r) (a+π)
    hand + head = center + center := by
  rw [half]
  cases p <;> ext <;> simp [radius] <;> ring

-- The two ends follow opposite displacements around the flight reference.
theorem flyingLength (p : Plane) (r a : ℝ) (center : Point) :
    let handle := center - radius p (r/2) a
    let head := center + radius p (r/2) a
    normSq (head - handle) = r^2 := by
  have eq : center + radius p (r/2) a - (center - radius p (r/2) a) = radius p r a := by
    cases p <;> ext <;> simp [radius] <;> ring
  dsimp only
  rw [eq, reach]

def ease (u : ℝ) := u^2 * (3 - 2*u)

def pause (first after stop resume duration t : ℝ) :=
  if t < stop then first * ease (t/stop)
  else if t ≤ resume then first else first + after * ease ((t-resume)/(duration-resume))

theorem paused {first after stop resume duration t : ℝ} (a : stop ≤ t) (b : t ≤ resume) :
    pause first after stop resume duration t = first := by simp [pause,not_lt.mpr a,b]

theorem restart {first after stop resume duration : ℝ} (a : stop ≤ resume) (b : resume < duration) :
    pause first after stop resume duration duration = first + after := by
  simp [pause, not_lt.mpr (a.trans b.le), not_le.mpr b, div_self (sub_ne_zero.mpr b.ne'), ease]
  ring

-- A linear flight followed by the other half of a no-beat.
def phase (a turns u : ℝ) := a + turns*u

theorem noBeat (a sign : ℝ) :
    phase a (sign/2) 1 = phase (a+sign/2) (sign/2) 0 ∧
    phase (a+sign/2) (sign/2) 1 = a+sign := by
  unfold phase
  constructor <;> ring

theorem reversal (a n u : ℝ) : phase (a+n) (-n) u = phase a n (1-u) := by
  unfold phase
  ring

-- The integer number of half-turns is the exact double of the turn budget.
theorem closes (xs : List ℤ) :
    xs.sum % 2 = 0 ↔ ∃ k : ℤ, xs.sum = 2*k := by
  exact (Int.dvd_iff_emod_eq_zero).symm

def damped (k u : ℝ) := if k = 0 then u else (exp (-k*u)-1)/(exp (-k)-1)

theorem endpoints (k : ℝ) : damped k 0 = 0 ∧ damped k 1 = 1 := by
  by_cases h : k = 0
  · simp [damped,h]
  have ne : exp (-k) - 1 ≠ 0 := sub_ne_zero.mpr (by simpa using h)
  simp [damped,h,div_self ne]

theorem increasing {k u v : ℝ} (bound : 0 ≤ k) (lt : u < v) :
    damped k u < damped k v := by
  rcases bound.eq_or_lt with h|h
  · simp [damped, h.symm, lt]
  have neg : exp (-k) - 1 < 0 := by simpa using h
  simp only [damped, if_neg h.ne']
  exact div_lt_div_of_neg_of_lt neg
    (sub_lt_sub_right (exp_lt_exp.mpr (mul_lt_mul_of_neg_left lt (neg_neg_of_pos h))) _)

end
end Gravilator.Spin
open Gravilator.Spin
#print axioms quarterTurns
#print axioms flats
#print axioms reach
#print axioms flower
#print axioms petals
#print axioms butterfly
#print axioms half
#print axioms isolation
#print axioms flyingLength
#print axioms paused
#print axioms restart
#print axioms noBeat
#print axioms reversal
#print axioms closes
#print axioms endpoints
#print axioms increasing
