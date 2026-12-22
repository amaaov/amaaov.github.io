import Std
/- Lean 4.19.0, standard library only. Run lean MatchedRhythms.lean
   A is the loaded voice, B a rest on this channel. Indices start at 0.
   Equal four-grams are compared as lists up to permutation, including the seam.
   No physical law or fatigue parameter is assumed.
-/
namespace MatchedRhythms
set_option maxHeartbeats 5000000

def X : List Nat := [0,1,5,8,10]
def Y : List Nat := [0,1,4,9,11]
def start := List.range 16
def bit (w : List Nat) (i : Nat) : Nat := if i % 16 ∈ w then 1 else 0
def block (w : List Nat) (k i : Nat) := (List.range k).map fun j => bit w (i+j)
def factors (w : List Nat) (k : Nat) := start.map (block w k)
def ac (w : List Nat) := start.map fun d =>
  (start.map fun i => bit w i * bit w (i+d)).sum
def load (w : List Nat) := (factors w 5).map List.sum
def moment (w : List Nat) (k : Nat) := ((load w).map fun x => x^k).sum

theorem short : (factors X 4).Perm (factors Y 4) := by decide +kernel
theorem pairs : ac X = ac Y ∧ ac X = [5,1,1,1,1,2,1,2,2,2,1,2,1,1,1,1] := by decide +kernel
theorem peaks : (load X).max? = some 2 ∧ (load Y).max? = some 3 ∧
    (load X).count 3 = 0 ∧ (load Y).count 3 = 1 := by decide +kernel
theorem costs : moment X 1 = 25 ∧ moment Y 1 = 25 ∧ moment X 2 = 45 ∧
    moment Y 2 = 45 ∧ moment X 3 = 85 ∧ moment Y 3 = 91 ∧
    moment X 4 = 165 ∧ moment Y 4 = 201 := by decide +kernel
end MatchedRhythms
