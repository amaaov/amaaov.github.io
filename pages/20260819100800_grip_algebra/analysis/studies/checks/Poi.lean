import Juggling.Siteswap

namespace HoldingTopology.Poi

-- Vertices are prop labels and heights. Edges run from label to height.
variable {V : Type} (sample full : V → V → Prop)

inductive Joined : V → V → Prop where
  | refl (a) : Joined a a
  | edge {a b} : sample a b → Joined a b
  | symm {a b} : Joined a b → Joined b a
  | trans {a b c} : Joined a b → Joined b c → Joined a c

def Agrees (colour : V → Bool) := ∀ a b, sample a b → colour a = colour b

-- One colouring assigns both rules at once. Failure of connectivity
-- produces a witness by colouring just one component true.
theorem across :
    (∀ colour, Agrees sample colour → Agrees full colour) ↔
    (∀ a b, full a b → Joined sample a b) := by
  constructor
  · intro test a b edge
    classical
    let colour := fun v => decide (Joined sample a v)
    have ok : Agrees sample colour := by
      intro x y xy
      have eq : Joined sample a x ↔ Joined sample a y :=
        ⟨fun h => h.trans (.edge xy), fun h => h.trans (.symm (.edge xy))⟩
      simp only [colour, eq]
    have same := test colour ok a b edge
    simpa [colour, Joined.refl] using same.symm
  · intro paths colour ok a b edge
    have path := paths a b edge
    clear edge
    induction path with
    | refl => rfl
    | edge h => exact ok _ _ h
    | symm _ ih => exact ih.symm
    | trans _ _ ih jh => exact ih.trans jh

-- At one instant, remove all returning intervals before ageing the
-- survivors. Newly released intervals start at zero even at a tie.
inductive Run : List Nat → List Nat → Nat → List Nat → Prop
  | done (a) : Run a [] 0 a
  | step {a taken kept releases waits credit z}
      (partition : a.Perm (taken ++ kept))
      (tail : Run (List.replicate releases 0 ++ kept.map (· + taken.length)) waits credit z) :
      Run a (taken ++ waits) (taken.length * kept.length + credit) z

private theorem appendSum (a b : List Nat) : (a ++ b).sum = a.sum + b.sum := by
  induction a with
  | nil => simp
  | cons _ _ ih => simp [ih, Nat.add_assoc]

theorem balance {a waits credit z} (run : Run a waits credit z) :
    waits.sum + z.sum = a.sum + credit := by
  induction run with
  | done => simp
  | @step a taken kept releases waits credit z partition tail ih =>
    have inc : (kept.map (· + taken.length)).sum = kept.sum + taken.length * kept.length := by
      clear ih partition tail
      induction kept with
      | nil => simp
      | cons x xs h =>
        simp only [List.map_cons, List.sum_cons, List.length_cons, Nat.mul_succ]
        rw [h]
        omega
    have zero : (List.replicate releases (0 : Nat)).sum = 0 := by
      clear ih tail
      induction releases with
      | zero => rfl
      | succ n h => simp [List.replicate_succ, h]
    rw [appendSum, zero, inc] at ih
    rw [appendSum, Siteswap.permSum partition, appendSum]
    omega

theorem closed {a waits credit z} (run : Run a waits credit z) (seam : z.Perm a) : waits.sum = credit := by
  have equal := Siteswap.permSum seam
  have := balance run
  omega

def errors (a b : Nat → Bool) (n : Nat) :=
  ((List.range n).filter fun i => a i != b i).length

theorem unique {x y seen : Nat → Bool} {n : Nat}
    (apart : x ≠ y → 2 < errors x y n)
    (hx : errors x seen n ≤ 1) (hy : errors y seen n ≤ 1) : x = y := by
  have triangle : errors x y n ≤ errors x seen n + errors y seen n := by
    unfold errors
    generalize List.range n = indices
    induction indices with
    | nil => simp
    | cons i _ ih =>
      cases ex : x i <;> cases ey : y i <;> cases es : seen i <;>
        simp [List.filter_cons, ex, ey, es] <;> omega
  exact Classical.byContradiction fun ne => by have := apart ne; omega

end HoldingTopology.Poi
#print axioms HoldingTopology.Poi.across
#print axioms HoldingTopology.Poi.balance
#print axioms HoldingTopology.Poi.closed
#print axioms HoldingTopology.Poi.unique
