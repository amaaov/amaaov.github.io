import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.Basic

/- A reduced search in catch coordinates. A label is a single set bit.
The first r catches are fixed. Append them again to test the seam. -/
namespace Windows
def count (r n : Nat) (anchored : Bool) (start : List Nat)
    (tail : List Nat) (used budget names : Nat) : Nat → Nat
  | 0 => 1
  | t+1 =>
    let choices := if t < r then [start[r-1-t]!] else List.range (min n (names+1))
    choices.foldl (fun acc j =>
      let bit := 1 <<< j
      let large := tail.foldl Nat.lor 0
      if large &&& bit != 0 then acc else
      let mask := large ||| bit
      let small := mask ^^^ tail.head!
      let core := (1 <<< (r+1)) - 1
      let a := used.testBit mask
      let b := used.testBit small
      let cost := a.toNat + b.toNat
      if cost > budget || (anchored && ((a && mask != core) || (b && small > core)))
      then acc else
        acc + count r n anchored start (tail.tail ++ [bit])
          (used ||| (1 <<< mask) ||| (1 <<< small)) (budget-cost) (max names (j+1)) t) 0

def simple (r m : Nat) :=
  count r (2*r+1) false (List.range r) ((List.range r).map (fun i => 1 <<< i)) 0 0 r m

-- At excess four the repeated 4-set occurs five times. There are only eight
-- internal triple windows for ten endpoints, forcing two consecutive copies.
-- Name the first five catches 12341. Already used: 1234, 234 and 134.
def sevenExtra : Nat :=
  count 3 7 true [0,1,2] [4,8,1] ((1 <<< 15) ||| (1 <<< 14) ||| (1 <<< 13)) 7 4 37

set_option maxRecDepth 10000 in
set_option maxHeartbeats 4000000 in
theorem five : simple 2 10 = 0 := by decide +kernel

-- One repeated window needs r+1 distinct labels with positive surplus.
theorem gap {n r e : Nat} (f : Fin n → Nat) (extra : Finset (Fin n))
    (size : extra.card = r+1) (positive : ∀ i ∈ extra, 0 < f i)
    (total : ∑ i, f i = e) : r+1 ≤ e := by
  rw [← size, ← total]
  calc
    _ = ∑ _i ∈ extra, 1 := by simp
    _ ≤ ∑ i ∈ extra, f i := Finset.sum_le_sum positive
    _ ≤ _ := Finset.sum_le_univ_sum_of_nonneg (fun _ => Nat.zero_le _)

end Windows
#print axioms Windows.five
#print axioms Windows.gap

def main : IO Unit := do
  if Windows.count 2 5 false [0,1] [1,2] 0 6 2 13 != 13 then
    throw (IO.userError "five-label positive control failed")
  for (m,c) in [(10, fun _ : Unit => Windows.simple 2 10),
                (35, fun _ => Windows.simple 3 35),
                (39, fun _ => Windows.sevenExtra)] do
    let x := c ()
    IO.println s!"{m} catches: {x} completions"
    if x != 0 then throw (IO.userError "unexpected completion")
