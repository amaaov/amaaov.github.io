import Juggling.Realization

namespace Realization

open Siteswap HoldingTopology

variable {n : Nat} {Lane : Type} {p b d r : Nat}

def withDwell (ticks : Nat) (xs : List (Action n Lane)) :=
  xs.map fun x => { x with dwell := ticks }

private theorem scaleMod (hp : 0 < p) (hr : r < b) (m : Nat) :
    (m * b + r) % (p * b) = m % p * b + r := by
  have bound : m % p * b + r < p * b := by
    have h := Nat.mul_le_mul_right b (Nat.mod_lt m hp)
    rw [Nat.succ_mul] at h
    omega
  calc
    _ = (m * b % (p*b) + r) % (p*b) := (Nat.mod_add_mod _ _ _).symm
    _ = _ := by rw [Nat.mul_mod_mul_right, Nat.mod_eq_of_lt bound]

private theorem scaleElapsed {start : Nat} (hs : start < p) (hr : r < b) (q : Nat) :
    elapsed (p*b) (start*b) (q*b + r) = elapsed p start q * b + r := by
  have hp : 0 < p := by omega
  unfold elapsed
  rw [scaleMod hp hr]
  have h := Nat.mul_le_mul_right b (Nat.le_of_lt hs)
  have he : q % p * b + r + p*b - start*b = (q % p + p - start)*b + r := by
    rw [Nat.sub_mul, Nat.add_mul]
    omega
  rw [he, scaleMod hp hr]

private theorem threshold (hr : r < b) (hd : d < b) (age height k : Nat) :
    age*b + r < height*b - (k*b + d) ↔
      age < height - (k + if r + d < b then 0 else 1) := by
  have lower (m : Nat) (h : m ≤ height) := Nat.mul_le_mul_right b h
  have upper (m : Nat) (h : height ≤ m) := Nat.mul_le_mul_right b h
  have low := lower (age + k + 1)
  have high := lower (age + k + 2)
  have first := upper (age + k)
  have second := upper (age + k + 1)
  simp only [Nat.add_mul, Nat.one_mul, Nat.two_mul] at low high first second
  split <;> omega

private theorem sameAny {α : Type} (xs : List α) (f g : α → Bool)
    (h : ∀ x ∈ xs, f x = g x) : xs.any f = xs.any g := by
  induction xs with
  | nil => rfl
  | cons x xs ih =>
    rw [List.any_cons, List.any_cons, h x (by simp), ih (fun y hy => h y (by simp [hy]))]

-- At any offset in a beat the state is one of two integer-dwell states.
theorem phaseReduction (xs : List (Action n Lane)) (valid : Valid p (xs.map Action.toss))
    (hr : r < b) (hd : d < b) (q k : Nat) :
    held p b (withDwell (k*b+d) xs) (q*b+r) =
      held p 1 (withDwell (k + if r+d < b then 0 else 1) xs) q := by
  funext i
  simp only [held, withDwell, List.any_map, Function.comp_apply, Nat.mul_one]
  congr 1
  apply sameAny
  intro x hx
  have hs := inPeriod valid (List.mem_map_of_mem (f := Action.toss) hx)
  simp only [Function.comp_apply, flight, Nat.mul_one, scaleElapsed hs hr]
  split
  · simp
  · simp only [threshold hr hd]

-- Keep simultaneous changes together. An integral dwell has no second phase.
def contactOrder (p b k d : Nat) (xs : List (Action n Lane)) : List (State n) :=
  let state := held p b (withDwell (k*b+d) xs)
  ((List.range p).map fun q =>
    [state (q*b)] ++ if d = 0 then [] else [state (q*b + (b-d))]).flatten

theorem sameContactOrder {b' d' : Nat} (xs : List (Action n Lane))
    (valid : Valid p (xs.map Action.toss)) (hd : d < b) (hd' : d' < b')
    (boundary : d = 0 ↔ d' = 0) (k : Nat) :
    contactOrder p b k d xs = contactOrder p b' k d' xs := by
  unfold contactOrder
  apply congrArg List.flatten
  apply List.map_congr_left
  intro q _
  have start := phaseReduction xs valid (r := 0) (by omega) hd q k
  have start' := phaseReduction xs valid (r := 0) (by omega) hd' q k
  simp only [Nat.add_zero, Nat.zero_add, hd, hd', if_true] at start start'
  rw [start, start']
  by_cases zero : d = 0
  · simp [zero, boundary.mp zero]
  have pos : d' ≠ 0 := mt boundary.mpr zero
  have late := phaseReduction xs valid (r := b-d) (by omega) hd q k
  have late' := phaseReduction xs valid (r := b'-d') (by omega) hd' q k
  simp only [Nat.sub_add_cancel (Nat.le_of_lt hd), Nat.sub_add_cancel (Nat.le_of_lt hd'),
    Nat.lt_irrefl, if_false] at late late'
  simp only [zero, pos, if_false, late, late']

end Realization

namespace HoldingTopology

variable {n : Nat}

-- Between two adjacent states, doing all releases first gives their intersection.
theorem splitReleaseFirst (a b : State n) :
    ((fun i => a i && b i) ≠ a ∧ (fun i => a i && b i) ≠ b) ↔
      (∃ i, a i = true ∧ b i = false) ∧ (∃ j, a j = false ∧ b j = true) := by
  simp only [Ne, funext_iff, Classical.not_forall]
  apply and_congr <;> apply exists_congr <;> intro i <;>
    cases a i <;> cases b i <;> decide

theorem splitCaptureFirst (a b : State n) :
    ((fun i => a i || b i) ≠ a ∧ (fun i => a i || b i) ≠ b) ↔
      (∃ i, a i = true ∧ b i = false) ∧ (∃ j, a j = false ∧ b j = true) := by
  rw [and_comm]
  simp only [Ne, funext_iff, Classical.not_forall]
  apply and_congr <;> apply exists_congr <;> intro i <;>
    cases a i <;> cases b i <;> decide

end HoldingTopology

namespace Questions

open Realization HoldingTopology

-- Count changes across the seam too. A constant cycle has zero transitions.
def changes {n : Nat} (states : List (State n)) : Nat :=
  match states with
  | [] => 0
  | a :: rest => ((a :: rest).zip (rest ++ [a])).countP fun (s, t) =>
      (List.ofFn s) != (List.ofFn t)

-- Open for arbitrary labelled periods. p covers all props and hands.
def contactBoundary : Prop :=
  ∀ (n p : Nat) (xs : List (Action n Nat)), Fits p 2 (withDwell 3 xs) →
    let clash := ∃ x ∈ xs, ∃ y ∈ xs, x.hold = false ∧ y.hold = false ∧
      x.prop ≠ y.prop ∧ (x.toss.beat + x.toss.height - 1) % p = y.toss.beat
    let before := changes (contactOrder p 2 0 1 xs)
    let atBeat := changes (contactOrder p 2 1 0 xs)
    let after := changes (contactOrder p 2 1 1 xs)
    before = after ∧ (atBeat < before ↔ clash)

end Questions
