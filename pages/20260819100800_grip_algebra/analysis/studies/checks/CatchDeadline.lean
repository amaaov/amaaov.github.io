import Mathlib.Data.Real.Archimedean
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace Gravilator.CatchDeadline
noncomputable section

-- Seconds since release. Y is absolute. X and Z are shoulder-relative.
def X (s : ℝ) := 0.289 - 0.165*s
def Y (s : ℝ) := 1.18 + 3.781*s - 4.905*s^2
def Z (s : ℝ) := -0.45 + 0.07*s
def W (s : ℝ) := 3.781 - 9.81*s
def reach (x y z : ℝ) := x^2 + (y-1.465)^2 + z^2 ≤ 0.49
def area (a u w t f : ℝ) :=
  (u*f + w*(1-f))*t + a*(f^2+(1-f)^2)*t^2/2

-- The two premises are forward and backward displacement bounds at a split.
theorem splitBound {a u w t f d left : ℝ}
    (front : left ≤ u*(f*t) + a*(f*t)^2/2)
    (back : d-left ≤ w*((1-f)*t) + a*((1-f)*t)^2/2) :
    d ≤ area a u w t f := by
  unfold area
  linarith

theorem envelope {a u w t f : ℝ} (split : 2*a*t*f = a*t+w-u) :
    4*a*area a u w t f = (a*t)^2 + 2*a*(u+w)*t - (w-u)^2 := by
  unfold area
  linarith only [congrArg (fun x : ℝ => (x-(a*t+w-u))^2) split]

def matchBound (s delay u : ℝ) :=
  W s ≤ 0 ∧ ∀ f : ℝ, 0 ≤ f → f ≤ 1 →
    Y s - 1.02 ≤ area 16 u (W s) (s-delay) f

theorem latestReach {s : ℝ} (r : reach (X s) (Y s) (Z s)) : s < 0.837873 := by
  by_contra! h
  have p := sq_nonneg (X s - 0.150751)
  have q := sq_nonneg (Y s - 1.465 + 0.560465)
  have k := sq_nonneg (Z s + 0.391349)
  unfold reach at r
  unfold X Y Z at *
  linarith only [r, p, q, k, h, sq_nonneg (s-0.837873)]

theorem lateMeeting {s : ℝ} (r : reach (X s) (Y s) (Z s))
    (future : 0.61943 ≤ s) : 0.52 - 0.165*s > 8*(s-0.61943)^2 := by
  have late := latestReach r
  nlinarith only [future, late, mul_nonneg (sub_nonneg.mpr future) (sub_nonneg.mpr late.le)]

theorem lateMatch {s : ℝ} (r : reach (X s) (Y s) (Z s)) :
    ¬matchBound s 0.20685 0 := by
  rintro ⟨down, all⟩
  have hi := latestReach r
  have lo : 0.38 ≤ s := by unfold W at down; linarith
  have tooFar := all 0.28019 (by norm_num) (by norm_num)
  unfold area Y W at tooFar
  linarith only [tooFar, lo, hi, mul_nonneg (sub_nonneg.mpr lo) (sub_nonneg.mpr hi.le)]

-- A point reached after -w/16 seconds of braking has height at most Y-w²/32.
theorem latestBrake {s x y z : ℝ} (r : reach x y z) (depth : z ≤ -0.24)
    (brake : y ≤ Y s - (W s)^2/32) : s < 0.75848611 := by
  by_contra! h
  unfold reach at r
  have low : 0.80742870 < y := by
    linarith only [r, depth, sq_nonneg x, sq_nonneg (z+0.24), sq_nonneg (y-0.80742870)]
  unfold Y W at brake
  linarith only [low, h, brake, sq_nonneg (s-0.75848611)]

theorem lateStop {s : ℝ} (hi : s < 0.75848611) : ¬matchBound s 0.13462 0 := by
  rintro ⟨down, all⟩
  have lo : 0.38 ≤ s := by unfold W at down; linarith
  have tooFar := all 0.31668 (by norm_num) (by norm_num)
  unfold area Y W at tooFar
  linarith only [tooFar, lo, hi, mul_nonneg (sub_nonneg.mpr lo) (sub_nonneg.mpr hi.le)]

theorem slowPreparation {s u : ℝ} (hi : s < 0.75848611) (slow : u ≤ 0.0874) :
    ¬matchBound s 0.14 u := by
  rintro ⟨down, all⟩
  have lo : 0.38 ≤ s := by unfold W at down; linarith
  have tooFar := all 0.31067 (by norm_num) (by norm_num)
  have cap := mul_nonneg (sub_nonneg.mpr slow) (show 0 ≤ s - 0.14 by linarith)
  unfold area Y W at tooFar
  linarith only [tooFar, cap, lo, hi, mul_nonneg (sub_nonneg.mpr lo) (sub_nonneg.mpr hi.le)]

theorem straightStop {s : ℝ}
    (r : reach (X (s-W s/32)) (Y s - (W s)^2/32) (Z (s-W s/32))) :
    ¬matchBound s 0.12098 0 := by
  have hi : s < 0.7418765 := by
    by_contra! h
    have p := sq_nonneg (X (s-W s/32) - 0.14856)
    have q := sq_nonneg (Y s - (W s)^2/32 - 1.465 + 0.561697)
    have k := sq_nonneg (Z (s-W s/32) + 0.390419)
    unfold reach at r
    unfold X Y Z W at *
    linarith only [r, p, q, k, h, sq_nonneg (s-0.7418765)]
  rintro ⟨down, all⟩
  have lo : 0.38 ≤ s := by unfold W at down; linarith
  have tooFar := all 0.324 (by norm_num) (by norm_num)
  unfold area Y W at tooFar
  linarith only [tooFar, lo, hi, mul_nonneg (sub_nonneg.mpr lo) (sub_nonneg.mpr hi.le)]

-- Velocity is scaled by d. Two 20 ms pieces with accelerations -25d and 75d.
theorem preparation (d : ℝ) (size : |d| ≤ 0.1) :
    let v := -25*d*0.02
    let finish := v+75*d*0.02
    finish = d ∧ v*0.01+(v+finish)*0.01 = 0 ∧
      |-25*d| ≤ 16 ∧ |75*d| ≤ 16 := by
  dsimp
  rw [abs_le] at size
  rw [abs_le, abs_le]
  exact ⟨by ring, by ring, ⟨by linarith, by linarith⟩, ⟨by linarith, by linarith⟩⟩

-- On either semicircle, parameterize directions by vertical speed.
-- No continuity or monotonicity of the success indicator is assumed.
theorem boundary (can : ℝ → Prop) (yes : can 0.087405)
    (no : ∀ u, u ≤ 0.0874 → ¬can u) :
    ∃ c : ℝ, 0.0874 ≤ c ∧ c ≤ 0.087405 ∧
      ∀ ε : ℝ, 0 < ε → ∃ p q, c-ε < p ∧ p < c+ε ∧ can p ∧
        c-ε < q ∧ q < c+ε ∧ -0.1 ≤ p ∧ p ≤ 0.1 ∧ -0.1 ≤ q ∧ q ≤ 0.1 ∧ ¬can q := by
  let S := {x : ℝ | can x}
  have ne : S.Nonempty := ⟨_, yes⟩
  have lower : ∀ x ∈ S, (0.0874 : ℝ) ≤ x :=
    fun x hx => le_of_not_gt fun h => no x h.le hx
  have bound : BddBelow S := ⟨_, lower⟩
  have lo := le_csInf ne lower
  have hi : sInf S ≤ 0.087405 := csInf_le bound yes
  refine ⟨sInf S, lo, hi, ?_⟩
  intro ε pos
  let δ := min (ε/2) 0.001
  have small : δ ≤ ε/2 := min_le_left _ _
  have near : δ ≤ 0.001 := min_le_right _ _
  have positive : 0 < δ := lt_min (by linarith) (by norm_num)
  obtain ⟨p,hp,h⟩ := exists_lt_of_csInf_lt ne (show sInf S < sInf S + δ by linarith)
  have hp' := csInf_le bound hp
  refine ⟨p, sInf S-δ, by linarith, by linarith, hp, by linarith, by linarith,
    by linarith, by linarith, by linarith, by linarith, ?_⟩
  intro hq
  linarith [csInf_le bound hq]

-- Reflect the vertical coordinate. Returning to the starting point requires
-- zero displacement and zero terminal velocity despite initial speed -u.
theorem returnBound {u d : ℝ} (pos : 0 < d) (speed : |u| ≤ 16*d)
    (bounds : ∀ f : ℝ, 0 ≤ f → f ≤ 1 → 0 ≤ area 16 (-u) 0 d f) :
    u^2 + 32*d*u ≤ (16*d)^2 := by
  let f := (16*d+u)/(32*d)
  have dp : 0 < 32*d := by linarith
  rw [abs_le] at speed
  have nonneg : 0 ≤ f := (le_div_iff₀ dp).mpr (by linarith)
  have small : f ≤ 1 := (div_le_iff₀ dp).mpr (by linarith)
  have split : 2*16*d*f = 16*d+0-(-u) := by
    rw [show (2:ℝ)*16*d = 32*d by ring]
    unfold f
    rw [mul_div_cancel₀ _ dp.ne']
    ring
  linarith only [envelope split, bounds f nonneg small]

-- An arbitrary shared preparation cannot meet both requests at short notice.
theorem noCommonChoice {s u d : ℝ} (pos : 0 < d) (short : d ≤ 0.013187)
    (hi : s < 0.75848611) (catchable : matchBound s 0.14 u)
    (speed : |u| ≤ 16*d)
    (bounds : ∀ f : ℝ, 0 ≤ f → f ≤ 1 → 0 ≤ area 16 (-u) 0 d f) : False := by
  have fast : 0.0874 < u := lt_of_not_ge (fun slow => slowPreparation hi slow catchable)
  have park := returnBound pos speed bounds
  linarith only [park, fast, pos, short, sq_nonneg (u-0.0874),
    mul_nonneg pos.le (sub_nonneg.mpr short), mul_nonneg pos.le (sub_nonneg.mpr fast.le)]

-- Finite observation experiment. Units are micrometres per second and microseconds.
def cueSpeed (i : Fin 5) : Int := [-100000, 0, 87400, 87402, 100000][i.val]!
def replies (i : Fin 5) (d : Nat) : Bool × Bool :=
  let v := (cueSpeed i).natAbs
  (decide (cueSpeed i ≥ 87402), decide (v^2 + 32*d*v ≤ (16*d)^2))

-- Each budget alone merges at least two modes. Together they separate every pair.
theorem separateModes : ∀ i j : Fin 5,
    replies i 13187 = replies j 13187 →
    replies i 13188 = replies j 13188 →
    replies i 15089 = replies j 15089 → i = j := by decide

end
end Gravilator.CatchDeadline
#print axioms Gravilator.CatchDeadline.splitBound
#print axioms Gravilator.CatchDeadline.envelope
#print axioms Gravilator.CatchDeadline.latestReach
#print axioms Gravilator.CatchDeadline.lateMeeting
#print axioms Gravilator.CatchDeadline.lateMatch
#print axioms Gravilator.CatchDeadline.latestBrake
#print axioms Gravilator.CatchDeadline.lateStop
#print axioms Gravilator.CatchDeadline.slowPreparation
#print axioms Gravilator.CatchDeadline.straightStop
#print axioms Gravilator.CatchDeadline.preparation
#print axioms Gravilator.CatchDeadline.boundary
#print axioms Gravilator.CatchDeadline.returnBound
#print axioms Gravilator.CatchDeadline.noCommonChoice
#print axioms Gravilator.CatchDeadline.separateModes
