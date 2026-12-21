import Juggling.Siteswap
import Juggling.Retention

namespace Realization

open Siteswap HoldingTopology

structure Action (n : Nat) (Lane : Type) where
  prop : Fin n
  toss : Throw Lane
  dwell : Nat
  hold : Bool
  deriving DecidableEq

variable {n : Nat} {Lane : Type} {period beat : Nat} {xs : List (Action n Lane)}

def route (xs : List (Action n Lane)) (i : Fin n) :=
  (xs.filter fun x => x.prop == i).map Action.toss

-- The period includes prop and hand identity. All durations use the same tick.
abbrev Fits (period beat : Nat) (xs : List (Action n Lane)) :=
  0 < beat ∧ Valid period (xs.map Action.toss) ∧
  (∀ i, Valid period (route xs i) ∧ objects period (route xs i) = 1) ∧
  (∀ x ∈ xs, 0 < x.toss.height ∧ x.dwell ≤ x.toss.height * beat ∧
    (x.hold = true → x.toss.source = x.toss.target))

-- Compare the height word up to rotation. A zero is an empty release slot.
def replays (period : Nat) (xs : List (Action n Lane)) (word : List Nat) : Bool :=
  period > 0 && (List.range word.length).any fun phase =>
    (List.range (Nat.lcm period word.length)).all fun t =>
      let heights := (xs.filter fun x => x.toss.beat == t % period).map (·.toss.height)
      let h := word[(t + phase) % word.length]?.getD 0
      heights == (if h == 0 then [] else [h])

def flight (beat : Nat) (x : Action n Lane) :=
  if x.hold then 0 else x.toss.height * beat - x.dwell

def elapsed (cycle start time : Nat) := (time % cycle + cycle - start) % cycle

def held (period beat : Nat) (xs : List (Action n Lane)) (time : Nat) : State n :=
  fun i => !(xs.any fun x => x.prop == i &&
    decide (elapsed (period * beat) (x.toss.beat * beat) time < flight beat x))

theorem returnPeriod (fit : Fits period beat xs) (i : Fin n) :
    ((route xs i).map Throw.height).sum = period := by
  obtain ⟨ok, one⟩ := fit.2.2.1 i
  rw [average ok, one, Nat.mul_one]

theorem periodic (period beat : Nat) (xs : List (Action n Lane)) (time : Nat) :
    held period beat xs (time + period * beat) = held period beat xs time := by
  funext i
  unfold held elapsed
  simp only [Nat.add_mod_right]

theorem continuousHold (all : ∀ x ∈ xs, x.hold = true) (period beat time : Nat) :
    weight (held period beat xs time) = n := by
  apply (allHeld _).mpr
  intro i
  simp [held, List.any_eq_true]
  intro x mem
  simp [flight, all x mem]

def cascade (d : Nat) : List (Action 3 Unit) :=
  [⟨0, single 0 3, d, false⟩, ⟨1, single 1 3, d, false⟩,
   ⟨2, single 2 3, d, false⟩]

theorem sameSchedule :
    (cascade 1).map Action.toss = (cascade 3).map Action.toss ∧
    Fits 3 2 (cascade 1) ∧ Fits 3 2 (cascade 3) ∧
    weight (held 3 2 (cascade 1) 0) = 0 ∧ Mixed (held 3 2 (cascade 3) 0) := by
  rw [mixedInterior]
  unfold Fits Valid Interior
  decide

theorem scheduleCannotPredict :
    ¬ ∃ predict : List (Throw Unit) → Nat,
      ∀ actions : List (Action 3 Unit), Fits 3 2 actions →
        predict (actions.map Action.toss) = weight (held 3 2 actions 0) := by
  rintro ⟨predict, correct⟩
  obtain ⟨same, a, b, empty, mix⟩ := sameSchedule
  have ha := correct _ a
  rw [same, correct _ b, empty] at ha
  have := ((mixedInterior _).mp mix).1
  omega

end Realization
