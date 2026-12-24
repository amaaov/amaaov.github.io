import Juggling.Switching

namespace HoldingTopology.DwellWindows
open Realization

-- Integer multiplicities at beat i. The adjacent pair counts retained
-- two-beat actions. The jump at a release counts the live throws.
def window (b : Nat → Int) (i : Nat) := b i + b (i+1)

theorem readRelease (before after b u : Nat)
    (pre : before = b + u) (post : after = b) : before - after = u := by
  omega

theorem sameWindows (b c : Nat → Int) :
    (∀ i, window b i = window c i) ↔
    (∀ i, b (i+1) - c (i+1) = -(b i - c i)) := by
  unfold window
  constructor <;> intro eq i <;> specialize eq i <;> omega

variable {b c : Nat → Int}

theorem evenDifference (eq : ∀ i, window b i = window c i) (j : Nat) :
    b (2*j) - c (2*j) = b 0 - c 0 := by
  induction j with
  | zero => rfl
  | succ j ih =>
    rw [Nat.mul_succ]
    have a := (sameWindows b c).mp eq (2*j)
    have d := (sameWindows b c).mp eq (2*j+1)
    change b (2*j+2) - c (2*j+2) = -(b (2*j+1) - c (2*j+1)) at d
    omega

theorem anchored (eq : ∀ i, window b i = window c i) (anchor : b 0 = c 0) : b = c := by
  funext i
  induction i with
  | zero => exact anchor
  | succ i ih =>
    have step := (sameWindows b c).mp eq i
    omega

theorem oddPeriod (eq : ∀ i, window b i = window c i) (j : Nat)
    (pb : b (2*j+1) = b 0) (pc : c (2*j+1) = c 0) : b = c := by
  apply anchored eq
  have even := evenDifference eq j
  have odd := (sameWindows b c).mp eq (2*j)
  omega

-- Explicit lane and object assignments. Two ticks per beat. The first
-- pair assigns the permanently held ball index 1 in both schedules.
private abbrev Score := List (Action 3 Nat)
private def split : Score :=
  [⟨0,⟨0,4,1,1⟩,1,false⟩, ⟨1,⟨1,2,0,0⟩,1,true⟩,
   ⟨2,⟨2,4,1,1⟩,1,false⟩, ⟨1,⟨3,2,0,0⟩,1,true⟩]
private def packed : Score :=
  [⟨0,⟨0,4,1,1⟩,1,false⟩, ⟨1,⟨0,2,1,1⟩,1,true⟩,
   ⟨2,⟨2,4,1,1⟩,1,false⟩, ⟨1,⟨2,2,1,1⟩,1,true⟩]
private def title : Score :=
  [⟨1,⟨0,4,0,0⟩,1,false⟩, ⟨0,⟨1,2,1,1⟩,1,true⟩,
   ⟨2,⟨2,3,0,1⟩,1,false⟩, ⟨0,⟨3,4,1,1⟩,1,false⟩,
   ⟨1,⟨4,2,0,0⟩,1,true⟩, ⟨2,⟨5,3,1,0⟩,1,false⟩]
private def goal : Score :=
  [⟨0,⟨0,4,0,0⟩,1,false⟩, ⟨1,⟨0,2,1,1⟩,1,true⟩,
   ⟨2,⟨2,4,0,1⟩,1,false⟩, ⟨1,⟨2,2,1,1⟩,1,true⟩,
   ⟨0,⟨4,2,0,0⟩,1,true⟩, ⟨1,⟨4,4,1,1⟩,1,false⟩,
   ⟨0,⟨6,2,0,0⟩,1,true⟩, ⟨2,⟨6,4,1,0⟩,1,false⟩]

private def alwaysHeld (p : Nat) (s : Score) :=
  (List.finRange 3).any fun i => (List.range (2*p)).all fun t => held p 2 s t i

set_option maxHeartbeats 2000000 in
theorem hiddenHand :
    Recorded true 4 2 split ∧ Recorded true 4 2 packed ∧
    replays 4 split [4,2] = true ∧
    (List.range 8).all (fun t => List.ofFn (held 4 2 split t) == List.ofFn (held 4 2 packed t)) = true ∧
    (route split 1).map (·.source) = [0,0] ∧ (route packed 1).map (·.source) = [1,1] := by
  unfold Recorded Fits Siteswap.Valid
  decide +kernel

set_option maxHeartbeats 3000000 in
theorem lesson :
    Recorded true 6 2 title ∧ Recorded true 8 2 goal ∧
    replays 6 title [4,2,3] = true ∧
    ((List.range 12).map fun t => weight (held 6 2 title t)).count 0 = 2 ∧
    (List.range 16).all (fun t => weight (held 8 2 goal t) == weight (held 4 2 split t)) = true ∧
    alwaysHeld 4 split = true ∧ alwaysHeld 8 goal = false := by
  unfold Recorded Fits Siteswap.Valid
  decide +kernel

-- Lesson 43, step 1. Six packets restore all three labels and both hands.
private def double : Score :=
  [⟨1,⟨0,4,0,0⟩,1,false⟩, ⟨2,⟨0,3,0,1⟩,1,false⟩, ⟨0,⟨1,2,1,1⟩,1,true⟩,
   ⟨2,⟨3,4,1,1⟩,1,false⟩, ⟨0,⟨3,3,1,0⟩,1,false⟩, ⟨1,⟨4,2,0,0⟩,1,true⟩,
   ⟨0,⟨6,4,0,0⟩,1,false⟩, ⟨1,⟨6,3,0,1⟩,1,false⟩, ⟨2,⟨7,2,1,1⟩,1,true⟩,
   ⟨1,⟨9,4,1,1⟩,1,false⟩, ⟨2,⟨9,3,1,0⟩,1,false⟩, ⟨0,⟨10,2,0,0⟩,1,true⟩,
   ⟨2,⟨12,4,0,0⟩,1,false⟩, ⟨0,⟨12,3,0,1⟩,1,false⟩, ⟨1,⟨13,2,1,1⟩,1,true⟩,
   ⟨0,⟨15,4,1,1⟩,1,false⟩, ⟨1,⟨15,3,1,0⟩,1,false⟩, ⟨2,⟨16,2,0,0⟩,1,true⟩]

private def longer (s : Score) := s.map fun a => { a with dwell := 3 }

private def repeats (period : Nat) (s : Score) (row : List Nat) :=
  (List.range (2*period)).all fun t =>
    weight (held period 2 s t) == row[t%6]?.getD 4

set_option maxHeartbeats 6000000 in
theorem packetSplit :
    Recorded true 18 2 double ∧ Recorded true 18 2 (longer double) ∧
    Recorded true 6 2 (longer title) ∧
    repeats 6 title [0,1,1,2,1,1] = true ∧
    repeats 18 double [0,1,1,1,1,2] = true ∧
    repeats 6 (longer title) [1,2,2,2,1,2] = true ∧
    repeats 18 (longer double) [1,1,1,2,2,3] = true := by
  unfold Recorded Fits Siteswap.Valid
  decide +kernel

-- From one beat to the next, catches add c and live releases subtract u.
-- Extending dwell across r deadlines adds exactly the next r catches.
def ahead (a : Nat → Int) (i : Nat) : Nat → Int
  | 0 => 0
  | r+1 => ahead a i r + a (i+r+1)

theorem longerWindow (h u c : Nat → Int)
    (balance : ∀ i, h i + c (i+1) = h (i+1) + u (i+1)) (i r : Nat) :
    h i + ahead c i r = h (i+r) + ahead u i r := by
  induction r with
  | zero => rfl
  | succ r ih =>
    rw [ahead, ahead, ← Nat.add_assoc]
    have step := balance (i+r)
    omega

-- One three-beat block. Scale by s ticks per beat. p is the previous
-- four's catch advance, f the current four's, and g the relevant three's.
-- The old four is retained until the block ends. The other windows
-- either overlap at the end (packet) or meet at most at the release.
theorem packetInterval (s p f g t : Int) (hp : 0 ≤ p) (hf : f ≤ 2*s)
    (hend : t < 3*s) :
    (s-p ≤ t ∧ 4*s-f ≤ t ∧ 3*s-g ≤ t) ↔
      3*s - max 0 (min (f-s) g) ≤ t := by
  omega

theorem separateIntervals (s f t : Int) (hf : f ≤ 2*s) :
    ¬ (t < 2*s ∧ 4*s-f ≤ t) := by
  omega

end HoldingTopology.DwellWindows
