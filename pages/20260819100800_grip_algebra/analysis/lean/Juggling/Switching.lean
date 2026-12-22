import Juggling.Realization

namespace Switching

-- The next release is strictly in the future, even on a release tick.
structure Booking where
  hand : Nat
  wait : Nat
  deriving DecidableEq

inductive Event where
  | release (hand remaining : Nat)
  | catchAt (hand remaining : Nat)
  deriving DecidableEq

def pending (d : Nat) (b : Booking) : Event :=
  if b.wait ≤ d then .release b.hand b.wait else .catchAt b.hand (b.wait - d)

def recover (d : Nat) : Event → Booking
  | .release hand remaining => ⟨hand, remaining⟩
  | .catchAt hand remaining => ⟨hand, remaining + d⟩

theorem recoverPending (d : Nat) (b : Booking) : recover d (pending d b) = b := by
  unfold pending
  split
  · rfl
  · simp [recover, Nat.sub_add_cancel (by omega : d ≤ b.wait)]

-- One common dwell on both sides, with the same assignment of prop names.
theorem fixedDwell {ι : Type} (x y : ι → Booking) (d : Nat) :
    (∀ i, pending d (x i) = pending d (y i)) ↔ x = y := by
  constructor
  · intro h
    funext i
    simpa [recoverPending] using congrArg (recover d) (h i)
  · rintro rfl i
    rfl

theorem invariant {ι : Type} (x y : ι → Booking) (d e : Nat) :
    (∀ i, pending d (x i) = pending d (y i)) ↔
    (∀ i, pending e (x i) = pending e (y i)) :=
  (fixedDwell x y d).trans (fixedDwell x y e).symm

-- One tick to the same catch can conceal different next releases.
example : pending 1 ⟨0, 2⟩ = pending 2 ⟨0, 3⟩ ∧
    pending 1 ⟨0, 2⟩ ≠ pending 1 ⟨0, 3⟩ := by decide

-- Cross-hand distances shorter than the common six-tick capacity bound.
def nearPairs (left right : List Nat) : List Nat :=
  (left.flatMap fun i => right.map fun j =>
    min ((i + 60 - j) % 60) ((j + 60 - i) % 60)).filter (· < 6)

def hands := nearPairs [0,10,20,30,40,50] [0,15,30,45]
def objects := nearPairs [0,6,12,26,36,46] [6,24,36,48]

-- Inclusion-exclusion for ten equal intervals, disjoint within each hand.
def emptyTime (pairs : List Nat) (scale d : Nat) :=
  60*scale - 10*d + (pairs.map fun gap => d - gap*scale).sum

theorem maximumGap (scale d : Nat) (valid : d ≤ 6*scale) :
    emptyTime hands scale d ≤ emptyTime objects scale d ∧
    emptyTime objects scale d ≤ emptyTime hands scale d + 6*scale ∧
    (emptyTime objects scale d = emptyTime hands scale d + 6*scale ↔ d = 5*scale) := by
  rw [show hands = [0,5,5,0,5,5] by decide, show objects = [0,2,0,2] by decide]
  simp only [emptyTime, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil]
  omega


end Switching

namespace Realization

variable {n period beat : Nat} {Lane : Type} {xs : List (Action n Lane)}

-- The additional per-action timing rules used by the recorded schedules.
abbrev Recorded (allowTwos : Bool) (period beat : Nat) (xs : List (Action n Lane)) :=
  Fits period beat xs ∧ ∀ x ∈ xs, if x.hold then allowTwos = true ∧ x.toss.height = 2
    else x.dwell < x.toss.height * beat

theorem recordedFlight {allow : Bool} (fit : Recorded allow period beat xs)
    {x : Action n Lane} (member : x ∈ xs) :
    0 < flight beat x ↔ x.hold = false := by
  have rule := fit.2 x member
  cases h : x.hold <;> simp [h, flight] at rule ⊢
  omega

private def instant : List (Action 1 Unit) := [⟨0, Siteswap.single 0 1, 1, false⟩]
private def shortHold : List (Action 1 Unit) := [⟨0, Siteswap.single 0 1, 1, true⟩]

example : Fits 1 1 instant ∧ ¬ Recorded true 1 1 instant := by
  unfold Recorded Fits Siteswap.Valid
  decide

example : Fits 1 1 shortHold ∧ ¬ Recorded true 1 1 shortHold := by
  unfold Recorded Fits Siteswap.Valid
  decide

end Realization
