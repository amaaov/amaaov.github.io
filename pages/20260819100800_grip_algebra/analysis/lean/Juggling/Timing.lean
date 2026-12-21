import Juggling.Realization
import Juggling.Returns

namespace Timing

-- Integer ticks. Fractions below are durations with a common denominator.
def overlap (period dwell phase : Nat) :=
  (dwell - phase) + (dwell + phase - period)

structure Shares where
  empty : Nat
  mixed : Nat
  full : Nat
  deriving DecidableEq, Repr

def pair (period dwell phase : Nat) : Shares :=
  let both := overlap period dwell phase
  ⟨period + both - 2*dwell, 2*(dwell - both), both⟩

theorem pairMass {p d φ : Nat} (valid : d ≤ p) (phase : φ ≤ p) :
    let a := pair p d φ
    a.empty + a.mixed + a.full = p ∧ a.mixed + 2*a.full = 2*d := by
  simp only [pair, overlap]
  omega

theorem plateau {p d φ : Nat} (apart : d ≤ φ) (nowrap : d+φ ≤ p) :
    pair p d φ = ⟨p-2*d, 2*d, 0⟩ := by
  have zero : overlap p d φ = 0 := by unfold overlap; omega
  simp [pair, zero]

def cascade (beat dwell : Nat) : Shares :=
  let hands := pair (2*beat) dwell beat
  ⟨hands.empty, hands.mixed + hands.full, 0⟩

theorem cascadeShares {b d : Nat} (valid : d ≤ 2*b) :
    cascade b d = ⟨2*b-2*d, min (2*b) (2*d), 0⟩ := by
  simp only [cascade, pair, overlap, Shares.mk.injEq]
  exact ⟨by omega, by omega, trivial⟩

theorem continuousMixed {b d : Nat} (valid : d ≤ 2*b) :
    (cascade b d).empty = 0 ↔ b ≤ d := by
  rw [cascadeShares valid]
  simp
  omega

theorem shannon {balls hands throws time flight dwell vacant : Nat}
    (positive : 0 < time)
    (propBudget : throws * (flight + dwell) = balls * time)
    (handBudget : throws * (vacant + dwell) = hands * time) :
    hands * (flight + dwell) = balls * (vacant + dwell) := by
  apply Nat.eq_of_mul_eq_mul_right positive
  calc
    _ = hands * time * (flight + dwell) := Nat.mul_right_comm _ _ _
    _ = throws * (vacant + dwell) * (flight + dwell) := by rw [handBudget]
    _ = throws * (flight + dwell) * (vacant + dwell) := Nat.mul_right_comm _ _ _
    _ = balls * (vacant + dwell) * time := by rw [propBudget, Nat.mul_right_comm balls]

def exposure (air : List Nat) := (air.map fun a => a * (a-1)).sum

theorem pairMoment (air : List Nat) :
    exposure air + air.sum = (air.map fun a => a*a).sum := by
  unfold exposure
  induction air with
  | nil => rfl
  | cons a rest ih =>
    have h : a * (a-1) + a = a*a := by
      cases a with
      | zero => rfl
      | succ k => simp only [Nat.succ_sub_one]; exact (Nat.mul_succ _ _).symm
    simp only [List.map_cons, List.sum_cons]
    omega

theorem peakLoad {impulses : List Nat} {peak massGravity duration : Nat}
    (balance : impulses.sum = massGravity * duration)
    (bound : ∀ f ∈ impulses, f ≤ peak) :
    massGravity * duration ≤ impulses.length * peak := by
  rw [← balance]
  exact HoldingTopology.sumCap impulses peak bound

end Timing
